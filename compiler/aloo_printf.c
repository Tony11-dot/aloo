// aloo: the printf core (vfprintf) for the xcc/wcc wasm libc, linked ahead of libc so it overrides the library one.
// printf, fprintf, sprintf and snprintf all end up here.
// Derived from xcc's libsrc/stdio/vfprintf.c (MIT, (c) tyfkda, see LICENSE.xcc.txt) and rewritten to follow C99 /
// glibc: exact float conversions (see below) and the flags - + space # 0, width and precision (also from '*') on every conversion, h hh l ll z j t length
// modifiers, %.Ns, %5c, and integer precision (%.3d, %8.3d, %.0d of 0).
#include <stdio.h>
#include <stdarg.h>
#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>
#include <math.h>

static void putpadding(FILE *fp, int m, char padding) {
  for (; m > 0; --m) fputc(padding, fp);
}
static int putnstr(FILE *fp, int n, const char *s) {
  int i;
  for (i = 0; i < n && s[i] != '\0'; ++i) fputc(s[i], fp);
  return i;
}


// Float conversions (%f %e %g, and upper case) are exact: the digits of the double are expanded with a small
// base-1e9 bignum and rounded half-to-even on the exact value, so they match glibc to the last digit.
// (A double is mant * 2^e2: with e2 >= 0 that is an integer, with e2 < 0 it is mant * 5^k / 10^k.)
#define DIGITS_MAX 1100   // exact digits of any double (at most ~770) and zero padding up to the precision cap
#define PREC_MAX 400

static void limbs_mul(unsigned int *limb, int *n, unsigned int f) {
  unsigned long long carry = 0;
  for (int i = 0; i < *n; ++i) {
    unsigned long long v = (unsigned long long)limb[i] * f + carry;
    limb[i] = (unsigned int)(v % 1000000000ULL);
    carry = v / 1000000000ULL;
  }
  while (carry) { limb[(*n)++] = (unsigned int)(carry % 1000000000ULL); carry /= 1000000000ULL; }
}

// Exact decimal digits of finite x > 0 into D (no leading zeros); *e10 = exponent of the first digit.
static int exact_digits(double x, char *D, int *e10) {
  int e2;
  double m = frexp(x, &e2);                       // x = m * 2^e2, 0.5 <= m < 1
  unsigned long long mant = (unsigned long long)ldexp(m, 53);
  e2 -= 53;
  while ((mant & 1) == 0 && e2 < 0) { mant >>= 1; ++e2; }
  unsigned int limb[100];
  int n = 0;
  while (mant) { limb[n++] = (unsigned int)(mant % 1000000000ULL); mant /= 1000000000ULL; }
  int frac = 0;                                    // digits after the decimal point in the integer being built
  if (e2 >= 0) {
    for (; e2 >= 29; e2 -= 29) limbs_mul(limb, &n, 1U << 29);
    if (e2 > 0) limbs_mul(limb, &n, 1U << e2);
  } else {
    frac = -e2;
    for (; e2 <= -12; e2 += 12) limbs_mul(limb, &n, 244140625U);   // 5^12
    for (; e2 < 0; ++e2) limbs_mul(limb, &n, 5U);
  }
  int len = 0;
  char tmp[10];
  int k = 0;
  for (unsigned int v = limb[n - 1]; ; v /= 10) { tmp[k++] = '0' + (char)(v % 10); if (v < 10) break; }
  while (k > 0) D[len++] = tmp[--k];
  for (int i = n - 2; i >= 0; --i) {
    unsigned int v = limb[i];
    for (int j = 8; j >= 0; --j) { D[len + j] = '0' + (char)(v % 10); v /= 10; }
    len += 9;
  }
  *e10 = len - 1 - frac;
  return len;
}

// Rounds the n digits D to `keep` digits, half to even on the exact value. Returns the new digit count
// (0 = the value rounded to zero); a carry out of the first digit raises *e10.
static int round_digits(char *D, int n, int keep, int *e10) {
  if (keep >= n) { for (int i = n; i < keep; ++i) D[i] = '0'; return keep; }
  bool up;
  if (D[keep] != '5') up = D[keep] > '5';
  else {
    up = false;
    for (int i = keep + 1; i < n; ++i) if (D[i] != '0') { up = true; break; }
    if (!up) up = keep > 0 && ((D[keep - 1] - '0') & 1);   // exact tie: to even
  }
  if (!up) return keep;
  int i = keep - 1;
  while (i >= 0 && D[i] == '9') D[i--] = '0';
  if (i >= 0) { ++D[i]; return keep; }
  D[0] = '1';
  for (int j = 1; j < keep; ++j) D[j] = '0';
  ++*e10;
  return keep > 0 ? keep : 1;
}

static char *put_fixed(char *p, const char *D, int n, int e10, int prec, bool alt) {
  if (e10 >= 0) { for (int i = 0; i <= e10; ++i) *p++ = i < n ? D[i] : '0'; }
  else *p++ = '0';
  if (prec > 0 || alt) *p++ = '.';
  for (int j = 0; j < prec; ++j) { int idx = e10 + 1 + j; *p++ = (idx >= 0 && idx < n) ? D[idx] : '0'; }
  return p;
}

static char *put_mantissa(char *p, const char *D, int n, int prec, bool alt) {
  *p++ = D[0];
  if (prec > 0 || alt) *p++ = '.';
  for (int j = 1; j <= prec; ++j) *p++ = j < n ? D[j] : '0';
  return p;
}

static char *put_exponent(char *p, int e, bool upper) {
  *p++ = upper ? 'E' : 'e';
  *p++ = e < 0 ? '-' : '+';
  int ae = e < 0 ? -e : e;
  if (ae >= 100) *p++ = '0' + (char)(ae / 100);
  *p++ = '0' + (char)((ae / 10) % 10);
  *p++ = '0' + (char)(ae % 10);
  return p;
}

// Drops trailing zeros (and a bare '.') of the number in [start, p).
static char *strip_zeros(char *start, char *p) {
  char *dot = NULL;
  for (char *q = start; q < p; ++q) if (*q == '.') dot = q;
  if (dot == NULL) return p;
  while (p > dot + 1 && p[-1] == '0') --p;
  if (p == dot + 1) --p;
  return p;
}

static int printflonum(FILE *fp, long double xl, int conv, int width, int prec, char sign,
                       bool leftalign, char padding, bool alt) {
  char body[800];   // sign + at most 710 digits + '.' + exponent
  char D[DIGITS_MAX];
  char *p = body;
  double x = (double)xl;
  bool upper = conv == 'F' || conv == 'E' || conv == 'G';
  bool neg = signbit(x);
  if (neg) x = -x;
  if (neg) *p++ = '-';
  else if (sign) *p++ = sign;
  char *digits = p;
  if (!isfinite(x)) {
    const char *s = isnan(x) ? (upper ? "NAN" : "nan") : (upper ? "INF" : "inf");
    while (*s != '\0') *p++ = *s++;
    padding = ' ';
  } else {
    int e10 = 0, n = 1;
    D[0] = '0';
    if (x != 0) n = exact_digits(x, D, &e10);
    int P = prec < 0 ? 6 : prec > PREC_MAX ? PREC_MAX : prec;
    char kind = (conv == 'f' || conv == 'F') ? 'f' : (conv == 'e' || conv == 'E') ? 'e' : 'g';
    if (kind == 'g' && P == 0) P = 1;
    int keep = kind == 'f' ? e10 + 1 + P : kind == 'e' ? P + 1 : P;
    if (x != 0) {
      n = keep < 0 ? 0 : round_digits(D, n, keep, &e10);
      if (n == 0) { D[0] = '0'; n = 1; e10 = 0; }
    } else if (kind != 'f') {
      n = round_digits(D, n, keep, &e10);
    }
    if (kind == 'g') {
      if (e10 < -4 || e10 >= P) kind = 'e'; else { kind = 'f'; P = P - 1 - e10; }
      if (kind == 'e') P -= 1;
    }
    if (kind == 'f') {
      p = put_fixed(p, D, n, e10, P, alt);
      if (conv == 'g' || conv == 'G') { if (!alt) p = strip_zeros(digits, p); }
    } else {
      p = put_mantissa(p, D, n, P, alt);
      if ((conv == 'g' || conv == 'G') && !alt) p = strip_zeros(digits, p);
      p = put_exponent(p, e10, upper);
    }
  }

  int len = (int)(p - body);
  int pad = width > len ? width - len : 0;
  if (leftalign) {
    putnstr(fp, len, body);
    putpadding(fp, pad, ' ');
  } else if (padding == '0') {
    putnstr(fp, (int)(digits - body), body);   // the sign goes before the zeros
    putpadding(fp, pad, '0');
    putnstr(fp, (int)(p - digits), digits);
  } else {
    putpadding(fp, pad, ' ');
    putnstr(fp, len, body);
  }
  return len + pad;
}

typedef struct { bool left, plus, space, alt, zero; int width, prec; } Spec;

// One integer conversion: sign/prefix, precision (minimum digits), width, '-' and '0' flags.
static int put_int(FILE *fp, const Spec *s, bool neg, unsigned long long v, int base, bool upper, bool is_signed) {
  static const char lo[] = "0123456789abcdef", up[] = "0123456789ABCDEF";
  const char *dg = upper ? up : lo;
  char digits[24];
  int n = 0;
  unsigned long long orig = v;
  if (!(v == 0 && s->prec == 0)) { do { digits[n++] = dg[v % base]; v /= base; } while (v != 0); }
  int zeros = s->prec > n ? s->prec - n : 0;
  char prefix[3];
  int pl = 0;
  if (is_signed) {
    if (neg) prefix[pl++] = '-';
    else if (s->plus) prefix[pl++] = '+';
    else if (s->space) prefix[pl++] = ' ';
  }
  if (s->alt) {
    if (base == 16 && orig != 0) { prefix[pl++] = '0'; prefix[pl++] = upper ? 'X' : 'x'; }
    if (base == 8 && zeros == 0 && (n == 0 || digits[n - 1] != '0')) zeros = 1;
  }
  int total = pl + zeros + n;
  int pad = s->width > total ? s->width - total : 0;
  bool zero_pad = s->zero && !s->left && s->prec < 0;
  if (!s->left && !zero_pad) putpadding(fp, pad, ' ');
  for (int i = 0; i < pl; ++i) fputc(prefix[i], fp);
  if (zero_pad) putpadding(fp, pad, '0');
  putpadding(fp, zeros, '0');
  while (n > 0) fputc(digits[--n], fp);
  if (s->left) putpadding(fp, pad, ' ');
  return total + pad;
}

static int put_text(FILE *fp, const Spec *s, const char *str, int len) {
  int pad = s->width > len ? s->width - len : 0;
  if (!s->left) putpadding(fp, pad, ' ');
  putnstr(fp, len, str);
  if (s->left) putpadding(fp, pad, ' ');
  return len + pad;
}

enum { PF_NONE, PF_HH, PF_H, PF_L, PF_LL, PF_Z, PF_J, PF_T, PF_BIG_L };

int vfprintf(FILE *fp, const char *fmt_, va_list ap) {
  const unsigned char *fmt = (const unsigned char *)fmt_;
  int o = 0;

  for (int i = 0; fmt[i] != '\0'; i++) {
    int c = fmt[i];
    if (c != '%') { fputc(c, fp); ++o; continue; }

    Spec s = { false, false, false, false, false, 0, -1 };
    c = fmt[++i];
    for (;; c = fmt[++i]) {
      if (c == '-') s.left = true;
      else if (c == '+') s.plus = true;
      else if (c == ' ') s.space = true;
      else if (c == '#') s.alt = true;
      else if (c == '0') s.zero = true;
      else break;
    }
    if (c == '*') {
      s.width = va_arg(ap, int);
      if (s.width < 0) { s.left = true; s.width = -s.width; }
      c = fmt[++i];
    } else {
      while (c >= '0' && c <= '9') { s.width = s.width * 10 + (c - '0'); c = fmt[++i]; }
    }
    if (c == '.') {
      s.prec = 0;
      c = fmt[++i];
      if (c == '*') { s.prec = va_arg(ap, int); c = fmt[++i]; }
      else while (c >= '0' && c <= '9') { s.prec = s.prec * 10 + (c - '0'); c = fmt[++i]; }
    }
    int len = PF_NONE;
    if (c == 'h') { len = PF_H; c = fmt[++i]; if (c == 'h') { len = PF_HH; c = fmt[++i]; } }
    else if (c == 'l') { len = PF_L; c = fmt[++i]; if (c == 'l') { len = PF_LL; c = fmt[++i]; } }
    else if (c == 'z') { len = PF_Z; c = fmt[++i]; }
    else if (c == 'j') { len = PF_J; c = fmt[++i]; }
    else if (c == 't') { len = PF_T; c = fmt[++i]; }
    else if (c == 'L') { len = PF_BIG_L; c = fmt[++i]; }

    switch (c) {
    case 'd': case 'i': {
      long long x;
      switch (len) {
      case PF_HH: x = (signed char)va_arg(ap, int); break;
      case PF_H: x = (short)va_arg(ap, int); break;
      case PF_L: x = va_arg(ap, long); break;
      case PF_LL: case PF_J: x = va_arg(ap, long long); break;
      case PF_Z: x = va_arg(ap, ssize_t); break;
      case PF_T: x = va_arg(ap, ptrdiff_t); break;
      default: x = va_arg(ap, int); break;
      }
      o += put_int(fp, &s, x < 0, x < 0 ? 0ULL - (unsigned long long)x : (unsigned long long)x, 10, false, true);
      break;
    }
    case 'u': case 'x': case 'X': case 'o': {
      unsigned long long x;
      switch (len) {
      case PF_HH: x = (unsigned char)va_arg(ap, unsigned int); break;
      case PF_H: x = (unsigned short)va_arg(ap, unsigned int); break;
      case PF_L: x = va_arg(ap, unsigned long); break;
      case PF_LL: case PF_J: x = va_arg(ap, unsigned long long); break;
      case PF_Z: x = va_arg(ap, size_t); break;
      case PF_T: x = (unsigned long)va_arg(ap, ptrdiff_t); break;
      default: x = va_arg(ap, unsigned int); break;
      }
      o += put_int(fp, &s, false, x, c == 'u' ? 10 : c == 'o' ? 8 : 16, c == 'X', false);
      break;
    }
    case 'p': {
      void *ptr = va_arg(ap, void *);
      if (ptr == NULL) { o += put_text(fp, &s, "(nil)", 5); break; }
      s.alt = true;
      o += put_int(fp, &s, false, (unsigned long long)(uintptr_t)ptr, 16, false, false);
      break;
    }
    case 's': {
      const char *str = va_arg(ap, const char *);
      if (str == NULL) str = "(null)";
      int n = 0;
      while (str[n] != '\0' && (s.prec < 0 || n < s.prec)) ++n;
      o += put_text(fp, &s, str, n);
      break;
    }
    case 'c': {
      char ch = (char)va_arg(ap, int);
      o += put_text(fp, &s, &ch, 1);
      break;
    }
    case '%':
      fputc('%', fp);
      ++o;
      break;
    case 'f': case 'F': case 'e': case 'E': case 'g': case 'G': {
      long double x = len == PF_BIG_L ? va_arg(ap, long double) : (long double)va_arg(ap, double);
      char sign = s.plus ? '+' : s.space ? ' ' : 0;
      o += printflonum(fp, x, c, s.width, s.prec, sign, s.left, s.zero ? '0' : ' ', s.alt);
      break;
    }
    default:
      // Unknown % sequence: print it as written, like xcc does.
      fputc('%', fp);
      ++o;
      if (c != '\0') { fputc(c, fp); ++o; }
      else --i;
      break;
    }
  }
  return o;
}
