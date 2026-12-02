// aloo: a C99-conforming vfscanf for the xcc/wcc wasm libc (whose own version lacks %c and %[).
// Linked before wlibc.a so it overrides the library definition.
#include <stdio.h>
#include <stdarg.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct { FILE *fp; long consumed; } In;

static int in_get(In *in) {
  int c = fgetc(in->fp);
  if (c != EOF) in->consumed++;
  return c;
}
static void in_unget(In *in, int c) {
  if (c == EOF) return;
  ungetc(c, in->fp);
  in->consumed--;
}
static int is_ws(int c) { return c == ' ' || c == '\t' || c == '\n' || c == '\r' || c == '\v' || c == '\f'; }
static int skip_ws(In *in) {
  int c;
  while ((c = in_get(in)) != EOF && is_ws(c)) {}
  in_unget(in, c);
  return c;
}
static int digit_val(int c) {
  if (c >= '0' && c <= '9') return c - '0';
  if (c >= 'a' && c <= 'z') return c - 'a' + 10;
  if (c >= 'A' && c <= 'Z') return c - 'A' + 10;
  return 99;
}

enum { LEN_NONE, LEN_HH, LEN_H, LEN_L, LEN_LL, LEN_BIG_L };

int vfscanf(FILE *restrict fp, const char *restrict format, va_list ap) {
  In in = { fp, 0 };
  int count = 0;
  bool any_conv_attempted = false;
  const unsigned char *p = (const unsigned char *)format;

  while (*p) {
    if (is_ws(*p)) {
      while (is_ws(*p)) p++;
      skip_ws(&in);
      continue;
    }
    if (*p != '%') {
      int c = in_get(&in);
      if (c != (int)*p) {
        in_unget(&in, c);
        if (c == EOF && !any_conv_attempted && count == 0) return EOF;
        return count;
      }
      p++;
      continue;
    }
    p++;  // skip '%'
    if (*p == '%') {
      skip_ws(&in);
      int c = in_get(&in);
      if (c != '%') { in_unget(&in, c); return (c == EOF && count == 0) ? EOF : count; }
      p++;
      continue;
    }
    bool suppress = false;
    if (*p == '*') { suppress = true; p++; }
    long width = 0;
    while (*p >= '0' && *p <= '9') width = width * 10 + (*p++ - '0');
    int len = LEN_NONE;
    if (*p == 'h') { p++; len = LEN_H; if (*p == 'h') { p++; len = LEN_HH; } }
    else if (*p == 'l') { p++; len = LEN_L; if (*p == 'l') { p++; len = LEN_LL; } }
    else if (*p == 'L') { p++; len = LEN_BIG_L; }
    else if (*p == 'z' || *p == 'j' || *p == 't') { p++; len = LEN_LL; }
    int conv = *p;
    if (!conv) break;
    p++;
    any_conv_attempted = true;

    if (conv == 'n') {
      if (!suppress) {
        if (len == LEN_HH) *va_arg(ap, signed char *) = (signed char)in.consumed;
        else if (len == LEN_H) *va_arg(ap, short *) = (short)in.consumed;
        else if (len == LEN_L) *va_arg(ap, long *) = (long)in.consumed;
        else if (len == LEN_LL) *va_arg(ap, long long *) = (long long)in.consumed;
        else *va_arg(ap, int *) = (int)in.consumed;
      }
      continue;
    }

    if (conv == 'c') {
      if (width == 0) width = 1;
      char *dst = suppress ? NULL : va_arg(ap, char *);
      long i;
      for (i = 0; i < width; i++) {
        int c = in_get(&in);
        if (c == EOF) break;
        if (dst) dst[i] = (char)c;
      }
      if (i == 0) return count == 0 ? EOF : count;
      if (i < width) return count;
      if (!suppress) count++;
      continue;
    }

    if (conv == 's' || conv == '[') {
      bool set[256];
      if (conv == '[') {
        bool negate = false;
        for (int k = 0; k < 256; k++) set[k] = false;
        if (*p == '^') { negate = true; p++; }
        if (*p == ']') { set[']'] = true; p++; }
        while (*p && *p != ']') {
          if (p[1] == '-' && p[2] && p[2] != ']') {
            for (int k = p[0]; k <= p[2]; k++) set[k] = true;
            p += 3;
          } else {
            set[*p] = true;
            p++;
          }
        }
        if (*p == ']') p++;
        if (negate) for (int k = 0; k < 256; k++) set[k] = !set[k];
      } else {
        if (skip_ws(&in) == EOF) return count == 0 ? EOF : count;
        for (int k = 0; k < 256; k++) set[k] = !is_ws(k);
      }
      char *dst = suppress ? NULL : va_arg(ap, char *);
      long i = 0;
      int c;
      while ((width == 0 || i < width) && (c = in_get(&in)) != EOF) {
        if (!set[(unsigned char)c]) { in_unget(&in, c); break; }
        if (dst) dst[i] = (char)c;
        i++;
      }
      if (i == 0) {
        if (conv == '[' && c == EOF && count == 0) return EOF;
        return count;
      }
      if (dst) dst[i] = '\0';
      if (!suppress) count++;
      continue;
    }

    // Numeric conversions skip leading whitespace.
    if (skip_ws(&in) == EOF) return count == 0 ? EOF : count;
    if (width == 0) width = 1L << 30;

    if (conv == 'f' || conv == 'e' || conv == 'g' || conv == 'E' || conv == 'G' || conv == 'a' || conv == 'F') {
      char buf[512];
      int n = 0;
      int c = in_get(&in);
      if ((c == '+' || c == '-') && n < width) { buf[n++] = (char)c; c = in_get(&in); }
      int digits = 0;
      while (c >= '0' && c <= '9' && n < width && n < 500) { buf[n++] = (char)c; digits++; c = in_get(&in); }
      if (c == '.' && n < width && n < 500) {
        buf[n++] = (char)c; c = in_get(&in);
        while (c >= '0' && c <= '9' && n < width && n < 500) { buf[n++] = (char)c; digits++; c = in_get(&in); }
      }
      if (digits > 0 && (c == 'e' || c == 'E') && n < width && n < 500) {
        int save = n;
        buf[n++] = (char)c; c = in_get(&in);
        if ((c == '+' || c == '-') && n < width) { buf[n++] = (char)c; c = in_get(&in); }
        int ed = 0;
        while (c >= '0' && c <= '9' && n < width && n < 500) { buf[n++] = (char)c; ed++; c = in_get(&in); }
        if (ed == 0) n = save;  // malformed exponent; ignore it (glibc would fail here)
      }
      in_unget(&in, c);
      if (digits == 0) return count;
      buf[n] = '\0';
      double v = strtod(buf, NULL);
      if (!suppress) {
        if (len == LEN_L) *va_arg(ap, double *) = v;
        else if (len == LEN_BIG_L) *va_arg(ap, long double *) = (long double)v;
        else *va_arg(ap, float *) = (float)v;
        count++;
      }
      continue;
    }

    int base;
    bool is_signed = false;
    switch (conv) {
    case 'd': base = 10; is_signed = true; break;
    case 'i': base = 0; is_signed = true; break;
    case 'u': base = 10; break;
    case 'o': base = 8; break;
    case 'x': case 'X': case 'p': base = 16; break;
    default: return count;  // unsupported conversion
    }
    long used = 0;
    int c = in_get(&in);
    bool neg = false;
    if ((c == '+' || c == '-') && used < width) { neg = c == '-'; used++; c = in_get(&in); }
    unsigned long long acc = 0;
    bool overflow = false;
    int digits = 0;
    if ((base == 0 || base == 16) && c == '0' && used < width) {
      used++; digits++;
      c = in_get(&in);
      if ((c == 'x' || c == 'X') && used < width) { base = 16; used++; c = in_get(&in); digits = 0; }
      else if (base == 0) base = 8;
    }
    if (base == 0) base = 10;
    while (used < width && digit_val(c) < base) {
      unsigned long long dv = (unsigned long long)digit_val(c);
      if (acc > (~0ULL - dv) / (unsigned long long)base) overflow = true;
      acc = acc * (unsigned long long)base + dv;
      digits++; used++;
      c = in_get(&in);
    }
    in_unget(&in, c);
    if (digits == 0) return count;
    if (!suppress) {
      // Out-of-range values saturate at 64 bits like glibc's strtol/strtoul, then narrow to the target type.
      unsigned long long v;
      if (is_signed) {
        if (neg) v = (overflow || acc > (1ULL << 63)) ? (1ULL << 63) : 0ULL - acc;
        else v = (overflow || acc > (1ULL << 63) - 1) ? (1ULL << 63) - 1 : acc;
      } else {
        v = overflow ? ~0ULL : neg ? 0ULL - acc : acc;
      }
      if (conv == 'p') *va_arg(ap, void **) = (void *)(unsigned long)v;
      else if (len == LEN_HH) *va_arg(ap, char *) = (char)v;
      else if (len == LEN_H) *va_arg(ap, short *) = (short)v;
      else if (len == LEN_L) *va_arg(ap, long *) = (long)v;
      else if (len == LEN_LL) *va_arg(ap, long long *) = (long long)v;
      else *va_arg(ap, int *) = (int)v;
      count++;
    }
  }
  return count;
}
