# The in-browser C compiler

- `wccfiles.zip` — the browser build of **xcc/wcc** by tyfkda (MIT, see `LICENSE.xcc.txt`, https://github.com/tyfkda/xcc):
  `usr/bin/cc` is a C compiler compiled to WebAssembly that itself emits WebAssembly, plus its headers (`usr/include`) and libc (`usr/lib/wlibc.a`, `wcrt0.a`).
  Taken from the official demo build at https://tyfkda.github.io/xcc/wccfiles.zip.
- `aloo_scanf.c` — a C99-conforming `vfscanf`. xcc's own version has no `%c` (and no `%[`), but every course skeleton
  reads characters with `scanf(" %c", ...)`. `tools/build_toolchain.js` compiles it with the sandboxed compiler into
  `/usr/lib/aloo_io.o`, and every student program is linked with it ahead of libc, so it overrides the library version.

Both the compiler and the compiled programs run on the WASI shim in `src/wasi.js` (in-memory filesystem, stdin/stdout,
per-run output limit). In wasm32 `long` is 32-bit; use `long long` for 64-bit values.
