# The in-browser C compiler

- `wccfiles.zip` — the browser build of **xcc/wcc** by tyfkda (MIT, see `LICENSE.xcc.txt`, https://github.com/tyfkda/xcc):
  `usr/bin/cc` is a C compiler compiled to WebAssembly that itself emits WebAssembly, plus its headers (`usr/include`) and libc (`usr/lib/wlibc.a`, `wcrt0.a`).
  Taken from the official demo build at https://tyfkda.github.io/xcc/wccfiles.zip.
  Provenance: `sha256 41b81c06333fdcae6b9e281cc1fcbc85ffff6addbd02fe0cfebebbee03ad1d20` (identical to the file served
  upstream on 2 Dec 2026). `vendor/codemirror-5.65.16.min.css` is byte-identical to the cdnjs copy (sha256 `11077112ab69...c85fc4`).
- `aloo_scanf.c` — a C99-conforming `vfscanf`. xcc's own version has no `%c` (and no `%[`), but every course skeleton
  reads characters with `scanf(" %c", ...)`. `tools/build_toolchain.js` compiles it with the sandboxed compiler into
  `/usr/lib/aloo_io.o`, and every student program is linked with it ahead of libc, so it overrides the library version.

Both the compiler and the compiled programs run on the WASI shim in `src/wasi.js` (in-memory filesystem, stdin/stdout,
per-run output limit). In wasm32 `long` is 32-bit; use `long long` for 64-bit values.

## `aloo_printf.c` and the differential test

- `aloo_printf.c` replaces xcc's `vfprintf` (all of printf/fprintf/sprintf/snprintf go through it). xcc's version ignored
  the space and `#` flags, integer precision (`%.3d`, `%8.3d`), `%hd`/`%hhd`, `%.3s`-style widths on `%c`, and printed
  `%f` of values above 1e18 in exponent form. The new one follows C99/glibc for every flag, width, precision and length
  modifier, and formats `%f %e %g` with exact arithmetic (a small base-1e9 bignum, round-half-even on the exact value),
  so the digits match glibc even for `%.20f`. The float code started from xcc's `vfprintf.c` (MIT) and was rewritten.
- `aloo_scanf.c`: integer conversions now saturate at 64 bits like glibc's `strtol`/`strtoul` before narrowing, so
  `scanf("%d")` of `12345678901234567890` gives -1 (as on Linux) instead of a wrapped value.
- `tests/compiler_diff.cjs` (`npm run test:compiler`) compiles ~45 generated programs with gcc and with this compiler
  and compares stdout/exit code on ~2,100 (program, input) pairs: scanf conversions and EOF behaviour, printf with
  every flag/width/precision, integer edge cases, arrays, malloc, getchar.

Accepted differences (not fixed, outside what the course uses):
- Float literals at the extremes of the range (`1e100`, `5e-324`, `1.79e308`) are parsed slightly wrong by xcc's own
  `strtod` at compile time. Ordinary literals (`0.1`, `3.14159265358979`, `1e10`) are exact.
- `scanf` does not parse `nan`, `inf` or hexadecimal floats (`0x1f` for `%lf`), and `%x` of `0x` alone differs.
- `scanf("%d")` on a lone `-` before EOF returns -1 rather than 0; glibc and macOS libc also disagree with each other here.
- `%5%` prints `%` (glibc does too; macOS pads it). `long` is 32-bit, so `%ld` and `scanf("%ld")` are 32-bit.
