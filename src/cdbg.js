/* aloo — the C debugger.
 *
 * The debugger runs the student's real program, compiled by the same compiler as the grader, and asks that program
 * to report what it does. Nothing is simulated: every value it shows was read from the program's own memory.
 *
 *   instrument(pp, orig, file) -> {code, dbg}  rewrites the preprocessed program (cc -E) so it calls the wasm imports
 *                                               "aloo".* before every statement, after every declaration, on every
 *                                               call, return, malloc and free; dbg describes statements, variables
 *                                               and types (sizes and layouts as wasm32 lays them out).
 *   record(module, dbg, stdin, opts) -> trace  runs it on the WASI shim and logs each step and the memory bytes that
 *                                               changed since the step before (worker).
 *   new Machine(dbg, trace)                    replays the log to any step, forwards or backwards, and decodes
 *                                               variables, arrays, structs, pointers and heap blocks (page, tests).
 * Loaded by the worker (after wasi.js), by the page, and by Node (tests/debugger.cjs). */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ lexer
  var P3 = { '...': 1, '<<=': 1, '>>=': 1 };
  var P2 = { '->': 1, '++': 1, '--': 1, '<<': 1, '>>': 1, '<=': 1, '>=': 1, '==': 1, '!=': 1, '&&': 1, '||': 1, '*=': 1, '/=': 1, '%=': 1, '+=': 1, '-=': 1, '&=': 1, '^=': 1, '|=': 1, '##': 1 };
  function idStart(c) { return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_' || c === '$' || c > '\x7f'; }
  function idChar(c) { return idStart(c) || (c >= '0' && c <= '9'); }
  function digit(c) { return c >= '0' && c <= '9'; }

  // pp: the text is cc -E output, whose line markers (# 12 "file") set the file and line of what follows.
  // Otherwise it is the original source: preprocessor lines are skipped.
  function lex(src, pp) {
    var toks = [], i = 0, n = src.length, line = 1, ls = 0, file = '', bol = true;
    function quoted(q) { i++; while (i < n && src[i] !== q && src[i] !== '\n') { if (src[i] === '\\') i++; i++; } if (src[i] === q) i++; }
    while (i < n) {
      var c = src[i];
      if (c === '\n') { i++; line++; ls = i; bol = true; continue; }
      if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
      if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; ls = i; continue; }
      if (c === '\\' && src[i + 1] === '\r' && src[i + 2] === '\n') { i += 3; line++; ls = i; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') {
        var j = src.indexOf('*/', i + 2); j = j < 0 ? n : j + 2;
        for (var k = i; k < j; k++) if (src[k] === '\n') { line++; ls = k + 1; }
        i = j; continue;
      }
      if (c === '#' && bol) {
        var e = i;
        while (e < n && src[e] !== '\n') { if (src[e] === '\\' && src[e + 1] === '\n') { e += 2; line++; ls = e; continue; } e++; }
        var m = pp && /^#\s*(?:line\s+)?(\d+)(?:\s+"((?:[^"\\]|\\.)*)")?/.exec(src.slice(i, e));
        if (m) { line = +m[1] - 1; if (m[2] !== undefined) file = m[2]; }
        i = e; continue;
      }
      bol = false;
      var s = i, t;
      if (idStart(c)) {
        while (i < n && idChar(src[i])) i++;
        var w = src.slice(s, i);
        if ((src[i] === '"' || src[i] === "'") && (w === 'L' || w === 'u' || w === 'U' || w === 'u8')) { t = src[i] === '"' ? 'str' : 'chr'; quoted(src[i]); }
        else t = 'id';
      } else if (digit(c) || (c === '.' && digit(src[i + 1]))) {
        i++;
        while (i < n) {
          var ch = src[i];
          if ((ch === '+' || ch === '-') && /[eEpP]/.test(src[i - 1])) { i++; continue; }
          if (idChar(ch) || ch === '.') { i++; continue; }
          break;
        }
        t = 'num';
      } else if (c === '"' || c === "'") { t = c === '"' ? 'str' : 'chr'; quoted(c); }
      else {
        t = 'p';
        if (P3[src.substr(i, 3)]) i += 3; else if (P2[src.substr(i, 2)]) i += 2; else i++;
      }
      toks.push({ t: t, v: src.slice(s, i), s: s, e: i, ln: line, col: s - ls, f: file });
    }
    toks.push({ t: 'eof', v: '', s: n, e: n, ln: line, col: 0, f: file });
    return toks;
  }

  // ------------------------------------------------------------------ types (wasm32, as xcc lays them out)
  function T(o) { return o; }
  var VOID = T({ k: 'void' });
  function intT(nm, sz, u, ch) { return T({ k: 'int', nm: nm, sz: sz, u: !!u, ch: !!ch }); }
  var INT = intT('int', 4, false), BOOL = T({ k: 'bool' }), UNK = T({ k: 'unk' });
  function ptrT(to) { return T({ k: 'ptr', to: to }); }
  function arrT(of, n, dyn) { return T({ k: 'arr', of: of, n: n, dyn: !!dyn }); }
  function fnT(ret, ps) { return T({ k: 'fn', ret: ret, ps: ps.list, va: !!ps.va }); }
  function qual(t, q) { if (!q) return t; var c = {}; for (var k in t) c[k] = t[k]; c.q = (t.q || '') + q; return c; }
  function named(t, name) { var c = {}; for (var k in t) c[k] = t[k]; c.td = name; return c; }
  function sizeOf(t) {
    switch (t.k) {
      case 'int': case 'flt': return t.sz;
      case 'bool': return 1;
      case 'ptr': return 4;
      case 'enum': return 4;
      case 'arr': { var e = sizeOf(t.of); return t.n == null || e == null ? null : t.n * e; }
      case 'su': return t.d.done ? t.d.sz : null;
      case 'void': case 'fn': return 1;
      default: return null;
    }
  }
  function alignOf(t) {
    switch (t.k) {
      case 'int': case 'flt': return t.sz;
      case 'arr': return alignOf(t.of);
      case 'su': return t.d.done ? t.d.al : 1;
      case 'ptr': case 'enum': return 4;
      default: return 1;
    }
  }
  function up(x, a) { return Math.ceil(x / a) * a; }
  function layout(d, fields, union) {
    var off = 0, al = 1, sz = 0, unit = null;
    fields.forEach(function (f) {
      var fs = sizeOf(f.type), fa = alignOf(f.type);
      if (fs == null) fs = 0;
      al = Math.max(al, fa);
      if (f.bits != null) {
        if (f.bits === 0) { unit = null; off = up(off, fa); return; }
        if (!union && unit && unit.size === fs && unit.used + f.bits <= fs * 8) { f.off = unit.off; f.bit = unit.used; unit.used += f.bits; }
        else { var o = union ? 0 : up(off, fa); f.off = o; f.bit = 0; unit = { off: o, size: fs, used: f.bits }; if (!union) off = o + fs; }
        sz = Math.max(sz, f.off + fs);
        return;
      }
      unit = null;
      var p = union ? 0 : up(off, fa);
      f.off = p; if (!union) off = p + fs;
      sz = Math.max(sz, p + fs);
    });
    d.fields = fields; d.union = union; d.al = al; d.sz = up(union ? sz : off, al); d.done = true;
  }
  // C spelling of a type, for display ("int *", "char [6]", "Node *") and for declaring a temporary of it.
  function ctype(t, inner) {
    inner = inner || '';
    var q = t.q ? t.q : '';
    if (t.td) return q + t.td + (inner ? ' ' + inner : '');
    switch (t.k) {
      case 'ptr': {
        var pq = t.q ? ' ' + t.q.trim() : '';
        var nx = '*' + pq + (pq && inner ? ' ' : '') + inner;
        if (t.to.k === 'arr' || t.to.k === 'fn') nx = '(' + nx + ')';
        return ctype(t.to, nx).replace(/ \*/, ' *');
      }
      case 'arr': return ctype(t.of, inner + '[' + (t.n == null ? '' : t.n) + ']');
      case 'fn': return ctype(t.ret, inner + '(' + (t.ps.length ? t.ps.map(function (p) { return ctype(p.type); }).join(', ') + (t.va ? ', ...' : '') : 'void') + ')');
      default: {
        var b = t.k === 'int' ? t.nm : t.k === 'flt' ? t.nm : t.k === 'bool' ? '_Bool' : t.k === 'void' ? 'void' :
          t.k === 'su' ? (t.d.union ? 'union ' : 'struct ') + (t.d.tag || '{…}') : t.k === 'enum' ? 'enum ' + (t.d.tag || '{…}') : '?';
        return q + b + (inner ? ' ' + inner : '');
      }
    }
  }
  function nameable(t) {
    if (t.td) return true;
    if (t.k === 'su' || t.k === 'enum') return !!t.d.tag;
    if (t.k === 'ptr') return nameable(t.to);
    if (t.k === 'arr') return nameable(t.of);
    if (t.k === 'fn') return nameable(t.ret) && t.ps.every(function (p) { return nameable(p.type); });
    return t.k !== 'unk';
  }

  // ------------------------------------------------------------------ parser + instrumenter
  var STORAGE = { 'typedef': 1, 'extern': 1, 'static': 1, 'auto': 1, 'register': 1, '_Thread_local': 1, '__thread': 1 };
  var FNSPEC = { 'inline': 1, '__inline': 1, '__inline__': 1, '_Noreturn': 1 };
  var QUALS = { 'const': 'const ', '__const': 'const ', 'volatile': '', '__volatile__': '', 'restrict': '', '__restrict': '', '__restrict__': '', '_Atomic': '' };
  var BASIC = { 'void': 1, 'char': 1, 'short': 1, 'int': 1, 'long': 1, 'float': 1, 'double': 1, 'signed': 1, 'unsigned': 1, '_Bool': 1, '_Complex': 1, '__signed__': 1 };
  var TYPEKW = { 'struct': 1, 'union': 1, 'enum': 1, 'typeof': 1, '__typeof__': 1, '__typeof': 1, '_Alignas': 1 };
  var KEYWORDS = {};
  ('auto break case char const continue default do double else enum extern float for goto if inline int long register restrict ' +
   'return short signed sizeof static struct switch typedef union unsigned void volatile while _Bool _Complex _Alignas _Alignof _Atomic ' +
   '_Generic _Noreturn _Static_assert _Thread_local __attribute__ asm __asm__ typeof __typeof__').split(' ').forEach(function (w) { KEYWORDS[w] = 1; });
  var BIN = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
  var ASSIGN = { '=': 1, '*=': 1, '/=': 1, '%=': 1, '+=': 1, '-=': 1, '<<=': 1, '>>=': 1, '&=': 1, '^=': 1, '|=': 1 };
  var HEAPFN = { malloc: 1, calloc: 1, realloc: 1, free: 1 };

  function DbgError(msg, tok) { this.message = msg; this.line = tok && tok.ln; this.user = tok && tok.user; }

  function instrument(pp, orig, userFile) {
    var toks = lex(pp, true), pos = 0;
    toks.forEach(function (t) { t.user = t.f === userFile; });
    var edits = [], seq = 0;
    // only the student's own functions are rewritten (force: the prelude, the epilogue, a stray "register")
    function edit(s, e, text, prio, force) { if (force || (curFn && curFn.user)) edits.push({ s: s, e: e, text: text, prio: prio, seq: seq++ }); }
    function ins(off, text, prio, force) { edit(off, off, text, prio, force); }

    // debug info
    var vars = [], stmts = [], scopes = [-1], fns = [], typeList = [], typeIdx = new Map();
    var scope = { id: 0, names: new Map(), tags: new Map(), up: null };
    var fileScope = scope;
    var curFn = null, sinks = [];

    function peek(o) { return toks[Math.min(pos + (o || 0), toks.length - 1)]; }
    function next() { var t = toks[pos]; if (pos < toks.length - 1) pos++; return t; }
    function accept(v) { if (toks[pos].v === v && toks[pos].t !== 'str' && toks[pos].t !== 'chr') { next(); return true; } return false; }
    function fail(msg, t) { throw new DbgError(msg, t || peek()); }
    function expect(v) { if (!accept(v)) fail('expected ' + v + ' before ' + (peek().v || 'end of file')); return toks[pos - 1]; }

    function pushScope() { scope = { id: scopes.length, names: new Map(), tags: new Map(), up: scope }; scopes.push(scope.up.id); return scope; }
    function popScope() { scope = scope.up; }
    function lookup(name) { for (var s = scope; s; s = s.up) { var x = s.names.get(name); if (x) return x; } return null; }
    function lookupTag(tag) { for (var s = scope; s; s = s.up) { var x = s.tags.get(tag); if (x) return x; } return null; }
    function isTypedef(name) { var x = lookup(name); return !!x && x.k === 'td'; }
    function isTypeStart(t) {
      if (t.t !== 'id') return false;
      return !!(BASIC[t.v] || QUALS[t.v] !== undefined || TYPEKW[t.v] || isTypedef(t.v));
    }
    fileScope.names.set('__builtin_va_list', { k: 'td', type: named(ptrT(VOID), '__builtin_va_list') });

    function skipParens() {
      if (peek().v !== '(') return;
      var depth = 0;
      do { var t = next(); if (t.v === '(') depth++; else if (t.v === ')') depth--; if (t.t === 'eof') fail('unbalanced ('); } while (depth > 0);
    }
    function attrs() {
      for (;;) {
        var v = peek().v;
        if (v === '__attribute__' || v === '__attribute' || v === '__declspec' || v === '_Alignas' || v === 'asm' || v === '__asm__' || v === '__asm') { next(); skipParens(); continue; }
        if (v === '__extension__') { next(); continue; }
        return;
      }
    }

    // ---- declaration specifiers
    function specs() {
      var st = null, q = '', cnt = {}, base = null, any = false, s0 = pos;
      for (;;) {
        var tk = peek(), v = tk.v;
        if (tk.t !== 'id') break;
        if (STORAGE[v]) { st = v; if (v === 'register' && tk.user) edit(tk.s, tk.e, ' ', 2, true); next(); any = true; continue; }
        if (FNSPEC[v]) { next(); any = true; continue; }
        if (QUALS[v] !== undefined) { q += QUALS[v]; next(); any = true; continue; }
        if (v === '__attribute__' || v === '__attribute' || v === '_Alignas' || v === '__declspec' || v === '__extension__') { attrs(); continue; }
        if (BASIC[v]) { cnt[v] = (cnt[v] || 0) + 1; next(); any = true; continue; }
        if (v === 'struct' || v === 'union') { base = structSpec(); any = true; continue; }
        if (v === 'enum') { base = enumSpec(); any = true; continue; }
        if (v === 'typeof' || v === '__typeof__' || v === '__typeof') { next(); skipParens(); base = UNK; any = true; continue; }
        if (!base && !Object.keys(cnt).length && isTypedef(v)) { base = lookup(v).type; next(); any = true; continue; }
        break;
      }
      if (!any) return null;
      var t = base || basic(cnt, toks[s0]);
      return { type: qual(t, q.indexOf('const') >= 0 ? 'const ' : ''), st: st, s: s0 };
    }
    function basic(c, tk) {
      var u = !!c.unsigned, longs = c.long || 0;
      if (c.void) return VOID;
      if (c._Bool) return BOOL;
      if (c.char) return c.unsigned ? intT('unsigned char', 1, true, true) : c.signed ? intT('signed char', 1, false, true) : intT('char', 1, false, true);
      if (c.float) return T({ k: 'flt', nm: 'float', sz: 4 });
      if (c.double) return T({ k: 'flt', nm: longs ? 'long double' : 'double', sz: 8 });
      if (c.short) return intT(u ? 'unsigned short' : 'short', 2, u);
      if (longs >= 2) return intT(u ? 'unsigned long long' : 'long long', 8, u);
      if (longs === 1) return intT(u ? 'unsigned long' : 'long', 4, u);
      if (c._Complex) fail('complex numbers are not supported by the debugger', tk);
      return intT(u ? 'unsigned int' : 'int', 4, u);
    }
    function structSpec() {
      var union = next().v === 'union', tag = null;
      attrs();
      if (peek().t === 'id' && peek().v !== '{') tag = next().v;
      attrs();
      var d;
      if (peek().v === '{') {
        d = tag ? scope.tags.get(tag) : null;
        if (!d || d.done) { d = { tag: tag, union: union, done: false }; if (tag) scope.tags.set(tag, d); }
        next();
        var fields = [];
        while (peek().v !== '}') {
          if (peek().v === '_Static_assert') { next(); skipParens(); expect(';'); continue; }
          if (peek().t === 'eof') fail('unfinished struct');
          var sp = specs();
          if (!sp) fail('expected a member of the struct');
          if (peek().v === ';') { next(); if (sp.type.k === 'su') fields.push({ name: null, type: sp.type }); continue; }
          for (;;) {
            var dc = peek().v === ':' ? { name: null, type: sp.type } : declarator(sp.type, 'named');
            var bits = null;
            if (accept(':')) bits = evalConst(condExpr());
            attrs();
            fields.push({ name: dc.name, type: dc.type, bits: bits });
            if (!accept(',')) break;
          }
          expect(';');
        }
        next();
        attrs();
        layout(d, fields, union);
      } else {
        if (!tag) fail('expected a struct name');
        d = lookupTag(tag);
        if (!d) { d = { tag: tag, union: union, done: false }; (curFn ? scope : fileScope).tags.set(tag, d); }
      }
      return T({ k: 'su', d: d });
    }
    function enumSpec() {
      next(); attrs();
      var tag = peek().t === 'id' && peek().v !== '{' ? next().v : null, d;
      attrs();
      if (peek().v === '{') {
        next();
        d = { tag: tag, consts: [] };
        if (tag) scope.tags.set(tag, d);
        var v = 0;
        while (peek().v !== '}') {
          var nt = next();
          if (nt.t !== 'id') fail('expected an enum constant', nt);
          attrs();
          if (accept('=')) { var x = evalConst(condExpr()); v = x == null ? v : x; }
          d.consts.push([nt.v, v]);
          scope.names.set(nt.v, { k: 'ec', val: v });
          v++;
          if (!accept(',')) break;
        }
        expect('}');
      } else d = lookupTag(tag) || { tag: tag, consts: [] };
      return T({ k: 'enum', d: d });
    }

    // ---- declarators
    function nestedDecl(mode) {
      var a = peek(1);
      if (a.v === '*' || a.v === '^') return true;
      if (a.v === '(') return mode !== 'abstract';
      if (a.v === '[') return mode === 'abstract';
      if (a.t === 'id' && mode !== 'abstract' && !isTypeStart(a) && a.v !== '__attribute__') return true;
      if (a.v === '__attribute__') return true;
      return false;
    }
    function fill(t, hole, x) {
      if (t === hole) return x;
      if (t.k === 'ptr') return qual(ptrT(fill(t.to, hole, x)), t.q);
      if (t.k === 'arr') return arrT(fill(t.of, hole, x), t.n, t.dyn);
      if (t.k === 'fn') return T({ k: 'fn', ret: fill(t.ret, hole, x), ps: t.ps, va: t.va });
      return t;
    }
    // mode: 'named' (a name is required), 'abstract' (no name), 'either' (parameters)
    function declarator(base, mode) {
      attrs();
      while (peek().v === '*') {
        next();
        var q = '';
        while (peek().t === 'id' && (QUALS[peek().v] !== undefined || peek().v === '__attribute__')) { if (peek().v === '__attribute__') attrs(); else q += QUALS[next().v]; }
        base = qual(ptrT(base), q.indexOf('const') >= 0 ? 'const ' : '');
      }
      if (peek().v === '(' && nestedDecl(mode)) {
        next();
        var hole = { k: 'hole' };
        var inner = declarator(hole, mode);
        expect(')');
        var outer = suffixes(base);
        inner.type = fill(inner.type, hole, outer.type);
        if (!inner.params) inner.params = outer.params;
        return inner;
      }
      var nameTok = null;
      if (peek().t === 'id' && !KEYWORDS[peek().v] && mode !== 'abstract') nameTok = next();
      if (!nameTok && mode === 'named') fail('expected a name in this declaration');
      attrs();
      var r = suffixes(base);
      return { name: nameTok && nameTok.v, nameTok: nameTok, type: r.type, params: r.params, sufStart: r.s };
    }
    function suffixes(base) {
      var parts = [], s0 = pos;
      for (;;) {
        if (peek().v === '[') {
          next();
          while (peek().t === 'id' && (QUALS[peek().v] !== undefined || peek().v === 'static')) next();
          var n = null, dyn = false;
          if (peek().v !== ']') {
            if (peek().v === '*' && peek(1).v === ']') { next(); dyn = true; }
            else { var ex = assignExpr(); n = evalConst(ex); dyn = n == null; }
          }
          expect(']');
          parts.push({ arr: true, n: n, dyn: dyn });
        } else if (peek().v === '(') { next(); parts.push({ fn: paramList() }); }
        else break;
        attrs();
      }
      var t = base;
      for (var i = parts.length - 1; i >= 0; i--) t = parts[i].arr ? arrT(t, parts[i].n, parts[i].dyn) : fnT(t, parts[i].fn);
      return { type: t, params: parts.length && parts[0].fn ? parts[0].fn.list : null, s: s0 };
    }
    function adjustParam(t) {
      if (t.k === 'arr') return qual(ptrT(t.of), t.q);
      if (t.k === 'fn') return ptrT(t);
      return t;
    }
    function paramList() {
      var list = [], va = false;
      if (peek().v === ')') { next(); return { list: list, va: false, unspec: true }; }
      if (peek().v === 'void' && peek(1).v === ')') { next(); next(); return { list: list, va: false }; }
      for (;;) {
        if (accept('...')) { va = true; break; }
        var sp = specs();
        if (!sp) {
          if (peek().t === 'id') { var kr = next(); list.push({ name: kr.v, nameTok: kr, type: INT }); if (!accept(',')) break; continue; }
          fail('expected a parameter');
        }
        var d = declarator(sp.type, 'either');
        list.push({ name: d.name, nameTok: d.nameTok, type: adjustParam(d.type) });
        if (!accept(',')) break;
      }
      expect(')');
      return { list: list, va: va };
    }
    function typeName() { var sp = specs(); if (!sp) fail('expected a type'); return declarator(sp.type, 'abstract').type; }

    // ---- constant expressions (array sizes, enum values, bit-field widths)
    function numVal(tk) {
      var s = tk.v.toLowerCase();
      if (/^0x/.test(s)) return /[.p]/.test(s) ? null : parseInt(s.replace(/[ul]+$/, '').slice(2), 16);
      if (/^0b/.test(s)) return parseInt(s.replace(/[ul]+$/, '').slice(2), 2);
      if (/[.e]/.test(s)) return parseFloat(s.replace(/[fl]+$/, ''));
      s = s.replace(/[ul]+$/, '');
      return /^0[0-7]+$/.test(s) ? parseInt(s, 8) : parseInt(s, 10);
    }
    var ESC = { n: 10, t: 9, r: 13, '0': 0, '\\': 92, "'": 39, '"': 34, a: 7, b: 8, f: 12, v: 11, '?': 63, e: 27 };
    function chrVal(tk) {
      var s = tk.v.replace(/^[LuU8]*'/, '').replace(/'$/, '');
      if (s[0] !== '\\') return s.charCodeAt(0) > 127 ? ((s.charCodeAt(0) << 24) >> 24) : s.charCodeAt(0);
      if (/^\\x/.test(s)) return (parseInt(s.slice(2), 16) << 24) >> 24;
      if (/^\\[0-7]{1,3}$/.test(s)) return (parseInt(s.slice(1), 8) << 24) >> 24;
      return ESC[s[1]] !== undefined ? ESC[s[1]] : s.charCodeAt(1);
    }
    function evalConst(n) {
      if (!n) return null;
      switch (n.k) {
        case 'lit': return n.tok.t === 'chr' ? chrVal(n.tok) : numVal(n.tok);
        case 'paren': return evalConst(n.e);
        case 'id': return n.ref && n.ref.k === 'ec' ? n.ref.val : null;
        case 'un': {
          var x = evalConst(n.e); if (x == null) return null;
          return n.op === '-' ? -x : n.op === '+' ? x : n.op === '~' ? ~x : n.op === '!' ? (x ? 0 : 1) : null;
        }
        case 'cast': { var y = evalConst(n.e); if (y == null) return null; return n.type.k === 'int' && n.type.sz <= 4 ? (n.type.u ? (y >>> 0) : (y | 0)) : n.type.k === 'int' ? Math.trunc(y) : y; }
        case 'sizeof': { if (n.type) { var z = n.op === 'sizeof' ? sizeOf(n.type) : alignOf(n.type); return z; } return null; }
        case 'cond': { var c = evalConst(n.c); if (c == null) return null; return c ? evalConst(n.a) : evalConst(n.b); }
        case 'bin': {
          var a = evalConst(n.l), b = evalConst(n.r);
          if (a == null || b == null) return null;
          switch (n.op) {
            case '+': return a + b; case '-': return a - b; case '*': return a * b;
            case '/': return b === 0 ? null : (Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b);
            case '%': return b === 0 ? null : a % b;
            case '<<': return a << b; case '>>': return a >> b;
            case '<': return +(a < b); case '>': return +(a > b); case '<=': return +(a <= b); case '>=': return +(a >= b);
            case '==': return +(a === b); case '!=': return +(a !== b);
            case '&': return a & b; case '|': return a | b; case '^': return a ^ b;
            case '&&': return +(a && b); case '||': return +(a || b);
          }
        }
      }
      return null;
    }

    // ---- expressions: a light tree, enough to find what a statement assigns, whose address it takes,
    // and which calls go to malloc / calloc / realloc / free
    function node(k, s, o) { o = o || {}; o.k = k; o.s = s; o.e = pos; return o; }
    function baseVar(n) {
      while (n) {
        if (n.k === 'paren') n = n.e;
        else if (n.k === 'mem' && !n.arrow) n = n.e;
        else if (n.k === 'idx' && n.a.k === 'id' && n.a.ref && n.a.ref.v && n.a.ref.v.type.k === 'arr') n = n.a;
        else if (n.k === 'idx' && n.a.k !== 'id') n = n.a.k === 'mem' && !n.a.arrow ? n.a : null;
        else break;
      }
      return n && n.k === 'id' && n.ref && n.ref.k === 'var' ? n.ref.v : null;
    }
    function assigned(n) { var v = baseVar(n); if (v && sinks.length) sinks[sinks.length - 1].push(v.id); }
    function expr() {
      var s = pos, e = assignExpr();
      if (peek().v !== ',') return e;
      var list = [e];
      while (accept(',')) list.push(assignExpr());
      return node('comma', s, { list: list });
    }
    function assignExpr() {
      var s = pos, l = condExpr();
      if (peek().t === 'p' && ASSIGN[peek().v]) { var op = next().v; var r = assignExpr(); assigned(l); return node('assign', s, { op: op, l: l, r: r }); }
      return l;
    }
    function condExpr() {
      var s = pos, c = binExpr(1);
      if (accept('?')) { var a = peek().v === ':' ? null : expr(); expect(':'); var b = condExpr(); return node('cond', s, { c: c, a: a, b: b }); }
      return c;
    }
    function binExpr(minP) {
      var s = pos, l = castExpr();
      for (;;) {
        var tk = peek(), p = tk.t === 'p' && BIN[tk.v];
        if (!p || p < minP) return l;
        next();
        var r = binExpr(p + 1);
        l = node('bin', s, { op: tk.v, l: l, r: r });
      }
    }
    function castExpr() {
      if (peek().v === '(' && isTypeStart(peek(1))) {
        var s = pos; next();
        var tn = typeName(); expect(')');
        if (peek().v === '{') { initializer(); return postfix(node('clit', s, { type: tn })); }
        var e = castExpr();
        return node('cast', s, { type: tn, e: e });
      }
      return unaryExpr();
    }
    function unaryExpr() {
      var s = pos, tk = peek();
      if (tk.t === 'p') {
        if (tk.v === '++' || tk.v === '--') { next(); var e = unaryExpr(); assigned(e); return node('pre', s, { op: tk.v, e: e }); }
        if (tk.v === '&' || tk.v === '*' || tk.v === '+' || tk.v === '-' || tk.v === '~' || tk.v === '!') {
          next(); var o = castExpr();
          if (tk.v === '&') { var bv = baseVar(o); if (bv) { bv.esc = true; assigned(o); } }
          return node('un', s, { op: tk.v, e: o });
        }
      }
      if (tk.t === 'id' && (tk.v === 'sizeof' || tk.v === '_Alignof' || tk.v === '__alignof__' || tk.v === 'alignof')) {
        next();
        if (peek().v === '(' && isTypeStart(peek(1))) { next(); var tn = typeName(); expect(')'); if (peek().v === '{') { initializer(); return node('sizeof', s, { op: tk.v }); } return node('sizeof', s, { type: tn, op: tk.v }); }
        var save = sinks.length; sinks.push([]);
        var x = unaryExpr();
        sinks.length = save;
        return node('sizeof', s, { e: x, op: tk.v });
      }
      if (tk.v === '__extension__') { next(); return castExpr(); }
      return postfix(primary());
    }
    function postfix(e) {
      var s = e.s;
      for (;;) {
        var v = peek().t === 'p' ? peek().v : '';
        if (v === '[') {
          next(); var i = expr(); expect(']');
          var ix = i.k === 'paren' ? i.e : i;
          if (e.k === 'id' && ix.k === 'id' && curFn && curFn.user && e.ref && e.ref.k === 'var' && ix.ref && ix.ref.k === 'var' && e.ref.v.id >= 0 && ix.ref.v.id >= 0 &&
            (e.ref.v.type.k === 'arr' || e.ref.v.type.k === 'ptr') && ix.ref.v.type.k === 'int') idxPairs[e.ref.v.id + ':' + ix.ref.v.id] = [e.ref.v.id, ix.ref.v.id];
          e = node('idx', s, { a: e, i: i });
        }
        else if (v === '(') {
          next();
          var args = [], typed = e.k === 'id' && /^__builtin_(va_arg|offsetof|types_compatible_p)$/.test(e.name);
          if (peek().v !== ')') { do { args.push(typed && isTypeStart(peek()) ? (typeName(), node('type', pos)) : assignExpr()); } while (accept(',')); }
          expect(')');
          if (e.k === 'id' && HEAPFN[e.name] && e.ref && e.ref.k === 'fn' && !e.ref.user && curFn && curFn.user) { edit(e.tok.s, e.tok.e, '__aloo_' + e.name, 2); heapUsed[e.name] = 1; }
          e = node('call', s, { f: e, args: args });
        }
        else if (v === '.' || v === '->') { next(); var m = next(); e = node('mem', s, { e: e, name: m.v, arrow: v === '->' }); }
        else if (v === '++' || v === '--') { next(); assigned(e); e = node('post', s, { op: v, e: e }); }
        else return e;
      }
    }
    function primary() {
      var s = pos, tk = next();
      if (tk.t === 'id') {
        if (tk.v === '_Generic') { skipParens(); return node('lit', s, { tok: { t: 'num', v: '0' } }); }
        if (KEYWORDS[tk.v] && tk.v !== 'asm') fail('unexpected ' + tk.v, tk);
        return node('id', s, { name: tk.v, tok: tk, ref: lookup(tk.v) });
      }
      if (tk.t === 'num' || tk.t === 'chr') return node('lit', s, { tok: tk });
      if (tk.t === 'str') { while (peek().t === 'str') next(); return node('str', s); }
      if (tk.v === '(') {
        if (peek().v === '{') {        // GNU statement expression (va_arg): kept as it is, not stepped into
          var depth = 0;
          do { var t = next(); if (t.v === '{') depth++; else if (t.v === '}') depth--; if (t.t === 'eof') fail('unbalanced {'); } while (depth > 0);
          expect(')');
          return node('stmtexpr', s);
        }
        var e = expr(); expect(')');
        return node('paren', s, { e: e });
      }
      fail(tk.t === 'eof' ? 'unexpected end of file' : 'unexpected ' + tk.v, tk);
    }
    function initializer() {
      if (peek().v !== '{') return assignExpr();
      next();
      while (peek().v !== '}') {
        var des = false;
        while (peek().v === '.' || peek().v === '[') {
          des = true;
          if (accept('.')) next();
          else { next(); condExpr(); if (accept('...')) condExpr(); expect(']'); }
        }
        if (des) expect('=');
        initializer();
        if (!accept(',')) break;
      }
      expect('}');
      return null;
    }

    // ---- debug-info records
    var heapUsed = {}, idxPairs = {};
    function tok(i) { return toks[i]; }
    function addVar(name, type, nameTok, kind, hasInit) {
      var v = { id: vars.length, name: name, type: type, fn: curFn ? curFn.id : -1, sc: scope.id, p: pos, ln: nameTok ? nameTok.ln : 0, kind: kind, init: !!hasInit, esc: false };
      vars.push(v);
      scope.names.set(name, { k: 'var', v: v });
      return v;
    }
    function addStmt(kind, t0, spans, as, p) {
      if (!curFn || !curFn.user) return { id: -1 };
      var st = { id: stmts.length, k: kind, ln: t0.ln, f: curFn.id, sc: scope.id, p: p == null ? pos : p, sp: spans, as: as || [] };
      stmts.push(st);
      return st;
    }
    function reg(v, hook) { return '__aloo_' + (hook || 'v') + '(' + v.id + ',(void*)&' + v.name + ',sizeof(' + v.name + '));'; }

    // ---- statements. blockItem: the statement sits directly in a { } (a step can be inserted before it without braces)
    function before(t0, endTok, text, blockItem) {
      if (blockItem) ins(t0.s, text, 1);
      else { ins(t0.s, '{' + text, 1); ins(endTok.e, '}', 0); }
    }
    function sink() { sinks.push([]); }
    function unsink() { return sinks.pop(); }
    function statement(blockItem) {
      var t0 = peek(), s = pos, v = t0.v, as, st, endT;
      if (t0.t === 'p' && v === '{') { block(); return; }
      if (t0.t === 'p' && v === ';') { next(); return; }
      if (t0.t === 'id' && peek(1).v === ':' && !KEYWORDS[v]) { next(); next(); attrs(); labeled(blockItem); return; }
      if (t0.t === 'id') {
        switch (v) {
          case 'case': {
            next(); condExpr(); if (accept('...')) condExpr(); expect(':');
            labeled(blockItem); return;
          }
          case 'default': next(); expect(':'); labeled(blockItem); return;
          case 'if': {
            next(); expect('('); sink(); expr(); as = unsink(); var rp = expect(')');
            st = addStmt('if', t0, [[s, pos]], as, s);
            var endIf = subStatement();
            if (peek().v === 'else') { next(); endIf = subStatement(); }
            before(t0, endIf, '__aloo_s(' + st.id + ');', blockItem);
            return;
          }
          case 'switch': {
            next(); expect('('); sink(); expr(); as = unsink(); expect(')');
            st = addStmt('switch', t0, [[s, pos]], as, s);
            endT = subStatement();
            before(t0, endT, '__aloo_s(' + st.id + ');', blockItem);
            return;
          }
          case 'while': {
            next(); expect('(');
            var c0 = pos; sink(); expr(); as = unsink();
            st = addStmt('while', t0, [[s, pos + 1]], as, s);
            ins(tok(c0).s, '(__aloo_s(' + st.id + '),(', 1); ins(tok(pos - 1).e, '))', 0);
            expect(')');
            subStatement();
            return;
          }
          case 'do': {
            next();
            subStatement();
            var wt = peek(), w0 = pos;
            if (wt.v !== 'while') fail('expected while after the do loop');
            next(); expect('(');
            var d0 = pos; sink(); expr(); as = unsink();
            st = addStmt('do', wt, [[w0, pos + 1]], as, w0);
            ins(tok(d0).s, '(__aloo_s(' + st.id + '),(', 1); ins(tok(pos - 1).e, '))', 0);
            expect(')'); endT = expect(';');
            return;
          }
          case 'for': { forStmt(blockItem); return; }
          case 'return': {
            next();
            var fn = curFn, hasE = peek().v !== ';', e0 = pos;
            sink(); if (hasE) expr(); as = unsink();
            var semi = expect(';');
            st = addStmt('return', t0, [[s, pos]], as, s);
            if (!hasE) { ins(t0.s, '{__aloo_s(' + st.id + ');__aloo_r(' + st.id + ',(void*)0);', 1); ins(semi.e, '}', 0); return; }
            var rt = fn.type.ret, decl;
            if (rt.k === 'void') decl = null;
            else if (nameable(rt) && rt.k !== 'unk') decl = ctype(qual(rt, ''), '__aloo_rv');
            else decl = '__typeof__(' + pp.slice(tok(e0).s, tok(pos - 2).e) + ') __aloo_rv';
            if (!decl) { before(t0, semi, '__aloo_s(' + st.id + ');', blockItem); ins(tok(e0).s, '(', 1); ins(tok(pos - 2).e, '),__aloo_r(' + st.id + ',(void*)0)', 0); return; }
            ins(t0.s, '{__aloo_s(' + st.id + ');', 1);
            edit(t0.s, t0.e, decl + '=(', 2);
            ins(tok(pos - 2).e, ');__aloo_r(' + st.id + ',(void*)&__aloo_rv);return __aloo_rv', 0);
            ins(semi.e, '}', 0);
            return;
          }
          case 'break': case 'continue': {
            next(); endT = expect(';');
            st = addStmt('jump', t0, [[s, pos]], [], s);
            before(t0, endT, '__aloo_s(' + st.id + ');', blockItem);
            return;
          }
          case 'goto': {
            next(); next(); endT = expect(';');
            st = addStmt('jump', t0, [[s, pos]], [], s);
            before(t0, endT, '__aloo_s(' + st.id + ');', blockItem);
            return;
          }
          case '_Static_assert': next(); skipParens(); expect(';'); return;
          case 'asm': case '__asm__': case '__asm': next(); while (peek().t === 'id') next(); skipParens(); expect(';'); return;
        }
      }
      sink(); expr(); as = unsink();
      endT = expect(';');
      st = addStmt('stmt', t0, [[s, pos]], as, s);
      before(t0, endT, '__aloo_s(' + st.id + ');', blockItem);
    }
    function labeled(blockItem) {
      if (peek().v === '}') return;           // a label at the end of a block (C23)
      if (isDeclStart()) { declaration(true); return; }
      statement(blockItem);
    }
    function subStatement() { statement(false); return toks[pos - 1]; }
    function isDeclStart() {
      var t = peek();
      if (t.t !== 'id') return false;
      if (STORAGE[t.v] || FNSPEC[t.v] || t.v === '_Static_assert') return true;
      if (isTypeStart(t)) {
        // "T :" is a label, "T(..." with T a typedef could be a call only if T is not a typedef: isTypeStart handles that
        return peek(1).v !== ':';
      }
      return false;
    }
    function block() {
      expect('{');
      pushScope();
      blockItems();
      expect('}');
      popScope();
    }
    function blockItems() {
      while (peek().v !== '}') {
        if (peek().t === 'eof') fail('missing } at the end of the file');
        if (isDeclStart()) declaration(true); else statement(true);
      }
    }
    function forStmt(blockItem) {
      var t0 = next(), s = pos - 1;
      expect('(');
      pushScope();
      var i0 = pos, declared = [], as1 = [], as2 = [], as3 = [];
      sink();
      if (peek().v === ';') next();
      else if (isDeclStart()) declared = declaration(true, true).vars;
      else { expr(); expect(';'); }
      as1 = unsink();
      var i1 = pos - 1, c0 = pos;
      sink(); if (peek().v !== ';') expr(); as2 = unsink();
      var c1 = pos, semi2 = expect(';');
      var n0 = pos;
      sink(); if (peek().v !== ')') expr(); as3 = unsink();
      var n1 = pos, rp = expect(')');
      var cond = c1 > c0 ? [c0, c1] : null;
      var spanA = (i1 > i0 ? [[i0, i1]] : [[s, s + 1]]).concat(cond ? [cond] : []);
      var spanB = (n1 > n0 ? [[n0, n1]] : [[s, s + 1]]).concat(cond ? [cond] : []);
      var A = addStmt('for', t0, spanA, as1.concat(as2), s);
      var B = addStmt('next', t0, spanB, as3.concat(as2), n0);
      // the loop's own variables: registered before every test of the condition (the same address each time)
      var regs = declared.map(function (v) { return reg(v, 'k').replace(/;$/, ','); }).join('');
      if (cond) { ins(tok(c0).s, '(' + regs + '(', 1); ins(tok(c1 - 1).e, '))', 0); }
      else if (regs) ins(semi2.s, '(' + regs + '1)', 1);
      if (n1 > n0) { ins(tok(n0).s, '(__aloo_s(' + B.id + '),(', 1); ins(tok(n1 - 1).e, '))', 0); }
      else ins(rp.s, '__aloo_s(' + B.id + ')', 1);
      var endT = subStatement();
      popScope();
      before(t0, endT, '__aloo_s(' + A.id + ');', blockItem);
    }

    // A declaration at file scope, in a block (local) or in a for loop's first clause (inFor: no step, no registration
    // after the semicolon). Returns the variables it declared.
    function declaration(local, inFor) {
      var t0 = peek(), s = pos;
      if (t0.v === '_Static_assert') { next(); skipParens(); expect(';'); return { vars: [] }; }
      var sp = specs();
      if (!sp) fail('expected a declaration');
      var out = [], hasInit = false, isTd = sp.st === 'typedef';
      if (peek().v === ';') { next(); return { vars: out }; }
      sink();
      for (;;) {
        var d = declarator(sp.type, 'named');
        if (isTd) { scope.names.set(d.name, { k: 'td', type: named(d.type, d.name) }); }
        else if (d.type.k === 'fn') {
          if (!local && peek().v === '{') { unsink(); funcDef(d, sp); return { vars: out }; }
          var prev = lookup(d.name);
          if (!prev || prev.k !== 'fn' || local) scope.names.set(d.name, { k: 'fn', type: d.type, user: d.nameTok.user });
        }
        else if (sp.st === 'extern') { if (!lookup(d.name)) scope.names.set(d.name, { k: 'var', v: { id: -1, name: d.name, type: d.type, ext: true } }); }
        else {
          var init = false;
          var kind = !local ? 'g' : sp.st === 'static' ? 's' : 'l';
          var v = null;
          if (!local) { var ex = fileScope.names.get(d.name); if (ex && ex.k === 'var' && ex.v.id >= 0) v = ex.v; }
          if (peek().v === '=') {
            next(); init = true;
            if (!v) v = addVar(d.name, d.type, d.nameTok, kind, true); else v.init = true;
            if (local && kind === 'l') hasInit = true;
            var bracesTok = peek();
            initializer();
            if (d.type.k === 'arr' && d.type.n == null && !d.type.dyn) v.type = arrT(d.type.of, null, true);
            if (bracesTok.v === '{' || bracesTok.t === 'str') v.sized = true;
          } else if (!v) v = addVar(d.name, d.type, d.nameTok, kind, kind !== 'l');
          if (v.type.k === 'arr' && v.type.n == null && !local) v.unsized = !init && !v.sized;
          if (kind === 'g' && d.nameTok && !d.nameTok.user) v.lib = true;
          if (out.indexOf(v) < 0) out.push(v);
        }
        attrs();
        if (!accept(',')) break;
      }
      var as = unsink();
      if (inFor) { expect(';'); return { vars: out }; }
      var semi = expect(';');
      if (local && curFn && curFn.user) {
        var regs = out.map(function (v) { return reg(v); }).join('');
        if (hasInit) {
          var st = addStmt('decl', t0, [[s, pos]], as, s);
          ins(t0.s, '__aloo_s(' + st.id + ');', 1);
        }
        if (regs) ins(semi.e, regs, 0);
      }
      return { vars: out };
    }
    function funcDef(d, sp) {
      var fn = { id: fns.length, name: d.name, type: d.type, user: d.nameTok.user, ln: d.nameTok.ln, params: [] };
      var prev = lookup(d.name);
      if (!prev || prev.k !== 'fn') fileScope.names.set(d.name, { k: 'fn', type: d.type, user: fn.user });
      else prev.user = prev.user || fn.user;
      var saveFn = curFn;
      curFn = fn;
      if (fn.user) fns.push(fn); else fn.id = -1;
      pushScope();
      fn.sc = scope.id;
      (d.params || []).forEach(function (p) { if (p.name) fn.params.push(addVar(p.name, p.type, p.nameTok, 'p', true)); });
      var lb = expect('{');
      fn.p0 = pos;
      if (fn.user) {
        ins(lb.e, '__aloo_e(' + fn.id + ');' + fn.params.map(function (v) { return reg(v); }).join('') + (fn.name === 'main' ? '__aloo_globals();' : ''), 1);
      }
      blockItems();
      var rb = toks[pos];
      if (fn.user) {
        var end = addStmt('end', rb, [[pos, pos + 1]], [], pos);
        var rv = fn.name === 'main' && fn.type.ret.k === 'int' ? '{int __aloo_rv=0;__aloo_r(' + end.id + ',(void*)&__aloo_rv);}' : '__aloo_r(' + end.id + ',(void*)0);';
        ins(rb.s, rv, 1);
        fn.l0 = toks[fn.p0 - 1].ln; fn.l1 = rb.ln;
      }
      expect('}');
      popScope();
      curFn = saveFn;
    }

    // ---- the whole program
    while (peek().t !== 'eof') {
      if (accept(';')) continue;
      if (peek().v === 'asm' || peek().v === '__asm__') { next(); skipParens(); expect(';'); continue; }
      declaration(false);
    }
    var hasMain = fns.some(function (f) { return f.name === 'main'; });
    if (!hasMain) throw new DbgError('the debugger starts at main(), and this program has no main', null);

    // ---- statement positions in the original source (columns move where cc -E expanded a macro)
    var oToks = lex(orig, false), oByLine = new Map(), pByLine = new Map();
    oToks.forEach(function (t) { if (t.t !== 'eof') { if (!oByLine.has(t.ln)) oByLine.set(t.ln, []); oByLine.get(t.ln).push(t); } });
    toks.forEach(function (t, i) { if (t.user && t.t !== 'eof') { if (!pByLine.has(t.ln)) pByLine.set(t.ln, []); pByLine.get(t.ln).push(i); } });
    pByLine.forEach(function (idx, ln) {
      var o = oByLine.get(ln) || [], p = idx.map(function (i) { return toks[i]; });
      var n = p.length, m = o.length, L = [];
      for (var i = 0; i <= n; i++) { L.push(new Int16Array(m + 1)); }
      for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) L[i][j] = p[i].v === o[j].v ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      i = 0; j = 0;
      while (i < n && j < m) {
        if (p[i].v === o[j].v) { p[i].o = o[j]; o[j].pi = idx[i]; i++; j++; }
        else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
      }
    });
    function origStart(i) {
      var t = toks[i];
      if (t.o) return [t.ln, t.o.col];
      var line = oByLine.get(t.ln) || [];
      for (var k = i - 1; k >= 0 && toks[k].ln === t.ln && toks[k].user; k--) if (toks[k].o) { var at = line.indexOf(toks[k].o); return at + 1 < line.length ? [t.ln, line[at + 1].col] : [t.ln, toks[k].o.col + toks[k].o.v.length]; }
      return [t.ln, line.length ? line[0].col : 0];
    }
    function origEnd(i) {
      var t = toks[i];
      if (t.o) return [t.ln, t.o.col + t.o.v.length];
      var line = oByLine.get(t.ln) || [];
      for (var k = i + 1; k < toks.length && toks[k].ln === t.ln && toks[k].user; k++) if (toks[k].o) { var at = line.indexOf(toks[k].o); return at > 0 ? [t.ln, line[at - 1].col + line[at - 1].v.length] : [t.ln, toks[k].o.col]; }
      var last = line[line.length - 1];
      return [t.ln, last ? last.col + last.v.length : 0];
    }
    stmts.forEach(function (st) {
      st.sp = st.sp.filter(function (r) { return r[1] > r[0]; }).map(function (r) { return origStart(r[0]).concat(origEnd(r[1] - 1)); });
    });
    var lineIds = {};
    oByLine.forEach(function (ts, ln) {
      var ids = [];
      ts.forEach(function (t) { if (t.t === 'id' && !KEYWORDS[t.v] && ids.indexOf(t.v) < 0 && !(t.pi != null && toks[t.pi + 1] && toks[t.pi + 1].v === '(' )) ids.push(t.v); });
      if (ids.length) lineIds[ln] = ids;
    });

    // ---- the prelude (hooks), and at the end of the file: the globals and the heap wrappers
    var userGlobals = vars.filter(function (v) { return v.kind === 'g' && !v.lib && !v.unsized; });
    // A step first flushes stdio's buffers (when the program has them), so "output so far" is what the program has
    // printed by then, not what libc has passed on yet: same bytes, written sooner.
    var ff = scope.names.get('fflush'), flush = !!(ff && ff.k === 'fn');
    var pre = ['s(int)', 'v(int,void*,unsigned long)', 'k(int,void*,unsigned long)', 'e(int)', 'r(int,void*)', 'h(int,void*,unsigned long,void*)'].map(function (h) {
      var name = flush && (h[0] === 's' || h[0] === 'r') ? '__aloo_i' + h : '__aloo_' + h;
      return '__attribute__((import_module("aloo"),import_name("' + h[0] + '"))) void ' + name + ';';
    }).join('') + (flush ? 'static void __aloo_s(int);static void __aloo_r(int,void*);' : '') + 'void __aloo_globals(void);void *__aloo_malloc(unsigned long);void *__aloo_calloc(unsigned long,unsigned long);void *__aloo_realloc(void*,unsigned long);void __aloo_free(void*);\n';
    ins(0, pre, 1, true);
    var post = '\nvoid __aloo_globals(void){' + userGlobals.map(function (v) { return reg(v); }).join('') + '}\n';
    if (flush) post += 'static void __aloo_s(int n){fflush(0);__aloo_is(n);}\nstatic void __aloo_r(int n,void *p){fflush(0);__aloo_ir(n,p);}\n';
    if (heapUsed.malloc) post += 'void *__aloo_malloc(unsigned long n){void *p=malloc(n);__aloo_h(1,p,n,(void*)0);return p;}\n';
    if (heapUsed.calloc) post += 'void *__aloo_calloc(unsigned long a,unsigned long b){void *p=calloc(a,b);__aloo_h(1,p,a*b,(void*)0);return p;}\n';
    if (heapUsed.realloc) post += 'void *__aloo_realloc(void *q,unsigned long n){void *p=realloc(q,n);__aloo_h(2,p,n,q);return p;}\n';
    if (heapUsed.free) post += 'void __aloo_free(void *q){__aloo_h(3,(void*)0,0,q);free(q);}\n';
    ins(pp.length, post, 0, true);

    // ---- apply the edits
    edits.sort(function (a, b) { return a.s - b.s || a.prio - b.prio || a.seq - b.seq; });
    var out = [], at = 0;
    edits.forEach(function (ed) {
      if (ed.s > at) { out.push(pp.slice(at, ed.s)); at = ed.s; }
      out.push(ed.text);
      if (ed.e > at) at = ed.e;
    });
    out.push(pp.slice(at));

    // ---- serialize the debug info
    function tix(t) {
      if (!t) return -1;
      var key = t.k === 'su' ? t.d : t;
      if (typeIdx.has(key) && t.k !== 'su') return typeIdx.get(key);
      if (t.k === 'su' && typeIdx.has(key)) {
        var i0 = typeIdx.get(key);
        if (t.td && /^(struct|union) /.test(typeList[i0].n)) typeList[i0].n = t.td;
        return i0;
      }
      var i = typeList.length, o = { k: t.k, n: t.k === 'su' ? t.td || ((t.d.union ? 'union ' : 'struct ') + (t.d.tag || '{…}')) : ctype(t) };
      typeList.push(o); typeIdx.set(key, i);
      switch (t.k) {
        case 'int': o.z = t.sz; o.u = t.u ? 1 : 0; o.c = t.ch ? 1 : 0; o.n = t.td || t.nm; break;
        case 'flt': o.z = t.sz; break;
        case 'bool': o.z = 1; o.n = t.td || 'bool'; break;
        case 'ptr': o.t = tix(t.to); break;
        case 'arr': o.t = tix(t.of); o.c = t.n; break;
        case 'enum': o.z = 4; o.c = t.d.consts; break;
        case 'su': o.u = t.d.union ? 1 : 0; o.tag = t.d.tag || ''; o.z = t.d.done ? t.d.sz : 0; o.f = t.d.done ? t.d.fields.map(function (f) { return [f.name || '', tix(f.type), f.off, f.bits != null ? f.bit : -1, f.bits != null ? f.bits : 0]; }) : null; break;
        case 'fn': o.t = tix(t.ret); break;
      }
      return i;
    }
    var dbg = {
      v: 1,
      file: userFile,
      vars: vars.map(function (v) { return { n: v.name, t: tix(v.type), f: v.fn, sc: v.sc, p: v.p, ln: v.ln, k: v.kind, init: v.init ? 1 : 0, esc: v.esc || v.type.k === 'arr' || v.type.k === 'su' || v.kind !== 'l' && v.kind !== 'p' ? 1 : 0 }; }),
      stmts: stmts.map(function (s) { return { k: s.k, ln: s.ln, f: s.f, sc: s.sc, p: s.p, sp: s.sp, as: s.as.filter(function (x, i, a) { return a.indexOf(x) === i; }) }; }),
      scopes: scopes,
      fns: fns.map(function (f) { return { n: f.name, rt: tix(f.type.ret), ps: f.params.map(function (p) { return p.id; }), ln: f.ln, l0: f.l0, l1: f.l1, sc: f.sc }; }),
      types: typeList,
      lines: lineIds,
      idx: Object.keys(idxPairs).map(function (k) { return idxPairs[k]; })
    };
    return { code: out.join(''), dbg: dbg };
  }

  // ------------------------------------------------------------------ recorder (runs in the worker)
  function Grow32() { this.a = new Int32Array(1024); this.n = 0; }
  Grow32.prototype.push = function (v) {
    if (this.n === this.a.length) { var b = new Int32Array(this.n * 2); b.set(this.a); this.a = b; }
    this.a[this.n++] = v;
  };
  Grow32.prototype.done = function () { return this.a.slice(0, this.n); };
  var EV = { ENTER: 1, LEAVE: 2, VAR: 3, ALLOC: 4, FREE: 5, WRITE: 6, RETV: 7, BADFREE: 8 };
  var CAP = 4096;   // bytes of one variable or heap block that are followed (an int[1024])

  function dataSegments(b) {
    var i = 8, out = [];
    function u() { var r = 0, sh = 0, x; do { x = b[i++]; r += (x & 127) * Math.pow(2, sh); sh += 7; } while (x & 128); return r; }
    function sl() { var r = 0, sh = 0, x; do { x = b[i++]; r |= (x & 127) << sh; sh += 7; } while (x & 128); if (sh < 32 && (x & 64)) r |= -1 << sh; return r; }
    while (i < b.length) {
      var id = b[i++], len = u(), end = i + len;
      if (id === 11) {
        var cnt = u();
        for (var k = 0; k < cnt; k++) {
          var flag = u(), off = 0;
          if (flag === 2) u();
          if (flag !== 1) { var op = b[i++]; if (op === 0x41) off = sl(); else while (b[i] !== 0x0b) i++; i++; }
          var n = u();
          if (flag !== 1) out.push({ a: off >>> 0, b: b.slice(i, i + n) });
          i += n;
        }
      }
      i = end;
    }
    return out;
  }

  function record(module, dbg, stdin, opts) {
    opts = opts || {};
    var Wasi = root.AlooWasi || (typeof require === 'function' ? require('./wasi.js') : null);
    var MAXS = opts.maxSteps || 50000, MAXB = opts.maxBytes || (48 << 20);
    var ev = new Grow32(), S = { sid: new Grow32(), kind: new Grow32(), ev: new Grow32(), out: new Grow32(), inp: new Grow32(), depth: new Grow32() };
    var pool = new Uint8Array(1 << 16), pn = 0;
    var ctx = null, buf = null, m8 = null;
    var frames = [], globals = [], blocks = new Map(), live = [], bid = 0, call = 0, stop = null;
    var STOP = { aloo: 'stop' };
    function mem() { var b = ctx.memory().buffer; if (b !== buf) { buf = b; m8 = new Uint8Array(b); } return m8; }
    function bytes(src) {
      if (pn + src.length > pool.length) { var nb = new Uint8Array(Math.max(pool.length * 2, pn + src.length)); nb.set(pool.subarray(0, pn)); pool = nb; }
      pool.set(src, pn); pn += src.length;
      if (pn > MAXB && !stop) stop = 'bytes';
      return pn - src.length;
    }
    function write(addr, src) { var off = bytes(src); ev.push(EV.WRITE); ev.push(addr); ev.push(src.length); ev.push(off); }
    function region(addr, size, esc) {
      var m = mem(), cap = Math.max(0, Math.min(size, CAP, m.length - addr));
      return { addr: addr, size: size, cap: cap, sh: new Uint8Array(cap), esc: esc };
    }
    function snap(r) { var m = mem(); r.sh.set(m.subarray(r.addr, r.addr + r.cap)); if (r.cap) write(r.addr, r.sh); }
    function diff(r) {
      var m = mem(), a = r.addr, sh = r.sh, n = r.cap, i = 0;
      while (i < n) {
        if (m[a + i] === sh[i]) { i++; continue; }
        var last = i, j = i + 1;
        while (j < n && j - last <= 8) { if (m[a + j] !== sh[j]) last = j; j++; }
        sh.set(m.subarray(a + i, a + last + 1), i);
        write(a + i, sh.subarray(i, last + 1));
        i = last + 1;
      }
    }
    function step(sid, kind) {
      if (stop) throw STOP;
      var top = frames.length - 1;
      for (var f = 0; f <= top; f++) { var rs = frames[f].regs; for (var i = 0; i < rs.length; i++) if (f === top || rs[i].esc) diff(rs[i]); }
      for (i = 0; i < globals.length; i++) diff(globals[i]);
      for (i = 0; i < live.length; i++) diff(live[i]);
      S.sid.push(sid); S.kind.push(kind); S.ev.push(ev.n); S.out.push(ctx.outLen()); S.inp.push(ctx.inPos()); S.depth.push(frames.length);
      if (S.sid.n >= MAXS && !stop) stop = 'steps';
    }
    function regVar(vid, addr, size, keep) {
      addr >>>= 0; size >>>= 0;
      var info = dbg.vars[vid];
      if (!info) return;
      var list = info.k === 'g' || info.k === 's' ? globals : frames.length ? frames[frames.length - 1].regs : null;
      if (!list) return;
      for (var i = 0; i < list.length; i++) if (list[i].vid === vid) {
        if (keep && list[i].addr === addr) return;
        if (info.k === 's' && list[i].addr === addr) return;
        list.splice(i, 1); break;
      }
      var r = region(addr, size, !!info.esc);
      r.vid = vid;
      list.push(r);
      ev.push(EV.VAR); ev.push(vid); ev.push(addr); ev.push(size); ev.push(keep ? 1 : 0);
      snap(r);
    }
    var hooks = {
      s: function (sid) { step(sid, 0); },
      e: function (fid) { if (stop) throw STOP; frames.push({ fid: fid, regs: [] }); ev.push(EV.ENTER); ev.push(fid); ev.push(++call); },
      v: function (vid, addr, size) { regVar(vid, addr, size, false); },
      k: function (vid, addr, size) { regVar(vid, addr, size, true); },
      r: function (sid, addr) {
        var st = dbg.stmts[sid], fn = st && dbg.fns[st.f], rt = fn && dbg.types[fn.rt];
        addr >>>= 0;
        if (addr && rt && rt.k !== 'void') {
          var z = typeSize(dbg, fn.rt), m = mem();
          if (z && addr + z <= m.length) { var off = bytes(m.slice(addr, addr + z)); ev.push(EV.RETV); ev.push(z); ev.push(off); }
        }
        step(sid, 1);
        frames.pop(); ev.push(EV.LEAVE);
      },
      h: function (op, p, n, q) {
        p >>>= 0; n >>>= 0; q >>>= 0;
        function free(addr, bad) {
          var b = blocks.get(addr);
          if (!b || b.freed) { if (bad) { ev.push(EV.BADFREE); ev.push(addr); ev.push(b ? 1 : 2); } return; }
          b.freed = true; live.splice(live.indexOf(b), 1);
          ev.push(EV.FREE); ev.push(b.id);
        }
        if (op === 3) { if (q) free(q, true); return; }
        if (op === 2 && q && (p || !n)) free(q, false);
        if (!p) return;
        var b = region(p, n, true);
        b.id = ++bid; blocks.set(p, b); live.push(b);
        ev.push(EV.ALLOC); ev.push(b.id); ev.push(p); ev.push(n); ev.push(S.sid.n);
        snap(b);
      }
    };
    var res = Wasi.run(module, { args: ['a.out'], stdin: stdin, outLimit: opts.outLimit || 65536, imports: { aloo: hooks }, onReady: function (c) { ctx = c; } });
    var end = { kind: res.kind, exit: res.exitCode, trap: res.trap };
    if (stop) end = { kind: 'limit', why: stop, exit: null, trap: null };
    return {
      n: S.sid.n, sid: S.sid.done(), kind: S.kind.done(), ev: S.ev.done(), out: S.out.done(), inp: S.inp.done(), depth: S.depth.done(),
      evs: ev.done(), bytes: pool.slice(0, pn), stdout: res.stdout, stderr: res.stderr, end: end, maxSteps: MAXS,
      data: opts.wasmBytes ? dataSegments(new Uint8Array(opts.wasmBytes)) : []
    };
  }
  function typeSize(dbg, ti) {
    var t = dbg.types[ti];
    if (!t) return 0;
    switch (t.k) {
      case 'int': case 'flt': case 'bool': case 'enum': return t.z;
      case 'ptr': return 4;
      case 'su': return t.z;
      case 'arr': return t.c == null ? 0 : t.c * typeSize(dbg, t.t);
    }
    return 0;
  }

  // ------------------------------------------------------------------ replay (the page)
  // Memory as the replay knows it: 256-byte pages, copied on write, so a checkpoint costs only the pages written after it.
  var PAGE = 256, GEN = 1;
  function Mem() { this.pages = new Map(); this.gen = ++GEN; }
  Mem.prototype.fork = function () { var m = new Mem(); m.pages = new Map(this.pages); this.gen = ++GEN; return m; };
  Mem.prototype.write = function (addr, src, off, len) {
    for (var i = 0; i < len;) {
      var pn = Math.floor((addr + i) / PAGE), po = (addr + i) % PAGE, take = Math.min(len - i, PAGE - po);
      var pg = this.pages.get(pn);
      if (!pg) { pg = { g: this.gen, b: new Uint8Array(PAGE), k: new Uint8Array(PAGE) }; this.pages.set(pn, pg); }
      else if (pg.g !== this.gen) { pg = { g: this.gen, b: pg.b.slice(), k: pg.k.slice() }; this.pages.set(pn, pg); }
      pg.b.set(src.subarray(off + i, off + i + take), po);
      pg.k.fill(1, po, po + take);
      i += take;
    }
  };
  Mem.prototype.read = function (addr, len) {
    var out = new Uint8Array(len), ok = true;
    for (var i = 0; i < len;) {
      var pn = Math.floor((addr + i) / PAGE), po = (addr + i) % PAGE, take = Math.min(len - i, PAGE - po), pg = this.pages.get(pn);
      if (!pg) ok = false;
      else { out.set(pg.b.subarray(po, po + take), i); for (var j = po; j < po + take; j++) if (!pg.k[j]) { ok = false; break; } }
      i += take;
    }
    return { b: out, ok: ok };
  };

  function Machine(dbg, tr) {
    this.dbg = dbg; this.tr = tr; this.n = tr.n;
    var depthOf = [], sc = dbg.scopes;
    for (var i = 0; i < sc.length; i++) { var d = 0; for (var p = sc[i]; p >= 0; p = sc[p]) d++; depthOf.push(d); }
    this.scDepth = depthOf;
    this.cps = [];
    this.base = new Mem();
    var self = this;
    (tr.data || []).forEach(function (seg) { self.base.write(seg.a, seg.b, 0, seg.b.length); });
    this.dataRanges = (tr.data || []).map(function (seg) { return [seg.a, seg.a + seg.b.length]; });
    this.reset();
    this.calls = null;
  }
  Machine.prototype.reset = function () {
    this.k = -1;
    this.st = { frames: [], globals: [], heap: new Map(), live: new Map(), dead: [], mem: this.base.fork(), ret: null, bad: null, left: null, call: 0 };
  };
  function cloneState(s) {
    return {
      frames: s.frames.map(function (f) { return { fid: f.fid, call: f.call, sid: f.sid, k: f.k, pend: f.pend, vars: f.vars.map(function (v) { return { vid: v.vid, addr: v.addr, size: v.size, init: v.init }; }) }; }),
      globals: s.globals.slice(), heap: new Map(Array.from(s.heap, function (e) { var b = e[1]; return [e[0], { id: b.id, addr: b.addr, size: b.size, freed: b.freed, k0: b.k0, k1: b.k1 }]; })),
      live: new Map(s.live), dead: s.dead.slice(), mem: s.mem.fork(), ret: s.ret, bad: s.bad, left: s.left, call: s.call
    };
  }
  Machine.prototype.seek = function (k) {
    k = Math.max(0, Math.min(this.n - 1, k));
    if (k === this.k) return this.st;
    if (k < this.k || k - this.k > 600) {
      var ci = Math.floor(k / 512);
      while (ci >= 0 && !this.cps[ci]) ci--;
      if (ci >= 0 && (k < this.k || ci * 512 > this.k)) { var cp = this.cps[ci]; this.k = cp.k; this.st = cloneState(cp.st); }
      else if (k < this.k) this.reset();
    }
    while (this.k < k) {
      this.apply(++this.k);
      if (this.k % 512 === 0 && !this.cps[this.k / 512]) this.cps[this.k / 512] = { k: this.k, st: cloneState(this.st) };
    }
    return this.st;
  };
  Machine.prototype.apply = function (k) {
    var tr = this.tr, dbg = this.dbg, st = this.st, ev = tr.evs, i = k ? tr.ev[k - 1] : 0, end = tr.ev[k], lastRet = st.ret;
    st.ret = null; st.bad = null; st.left = null;
    while (i < end) {
      var op = ev[i];
      if (op === EV.WRITE) { st.mem.write(ev[i + 1] >>> 0, tr.bytes, ev[i + 3], ev[i + 2]); i += 4; }
      else if (op === EV.ENTER) { st.frames.push({ fid: ev[i + 1], call: ev[i + 2], vars: [], sid: -1, k: k, pend: null }); i += 3; }
      else if (op === EV.LEAVE) {
        var f = st.frames.pop();
        if (f) { f.left = k; st.dead.push(f); if (st.dead.length > 64) st.dead.shift(); st.left = { frame: f, ret: lastRet }; }
        i += 1;
      }
      else if (op === EV.VAR) {
        var vid = ev[i + 1], info = dbg.vars[vid], rec = { vid: vid, addr: ev[i + 2] >>> 0, size: ev[i + 3] >>> 0, init: info.init || ev[i + 4] === 1 };
        var list = info.k === 'g' || info.k === 's' ? st.globals : st.frames.length ? st.frames[st.frames.length - 1].vars : null;
        if (list) {
          if (list === st.globals) st.globals = list = list.slice();
          for (var j = 0; j < list.length; j++) if (list[j].vid === vid) { list.splice(j, 1); break; }
          list.push(rec);
        }
        i += 5;
      }
      else if (op === EV.ALLOC) { var b = { id: ev[i + 1], addr: ev[i + 2] >>> 0, size: ev[i + 3] >>> 0, freed: false, k0: k, k1: -1 }; st.heap.set(b.id, b); st.live.set(b.addr, b.id); i += 5; }
      else if (op === EV.FREE) { var fb = st.heap.get(ev[i + 1]); if (fb) { fb = { id: fb.id, addr: fb.addr, size: fb.size, freed: true, k0: fb.k0, k1: k }; st.heap.set(fb.id, fb); st.live.delete(fb.addr); } i += 2; }
      else if (op === EV.RETV) { st.ret = tr.bytes.slice(ev[i + 2], ev[i + 2] + ev[i + 1]); i += 3; }
      else if (op === EV.BADFREE) { st.bad = { addr: ev[i + 1] >>> 0, why: ev[i + 2] === 1 ? 'double' : 'nonheap' }; i += 3; }
      else i += 1;
    }
    var top = st.frames[st.frames.length - 1];
    if (top) {
      if (top.pend) { var pend = top.pend; top.vars = top.vars.map(function (v) { return !v.init && pend.indexOf(v.vid) >= 0 ? { vid: v.vid, addr: v.addr, size: v.size, init: true } : v; }); }
      var sid = tr.sid[k];
      top.sid = sid; top.k = k; top.pend = dbg.stmts[sid] ? dbg.stmts[sid].as : null;
    }
  };
  // The variables of frame f that are in scope at its current statement, in declaration order.
  Machine.prototype.visible = function (f) {
    var dbg = this.dbg, st = dbg.stmts[f.sid];
    if (!st) return [];
    var chain = {};
    for (var s = st.sc; s >= 0; s = dbg.scopes[s]) chain[s] = 1;
    var kind = this.tr.kind[f.k];
    var statics = this.st.globals.filter(function (v) { var info = dbg.vars[v.vid]; return info.k === 's' && info.f === f.fid; });
    return f.vars.concat(statics).filter(function (v) {
      var info = dbg.vars[v.vid];
      return chain[info.sc] && (info.p < st.p || info.k === 'p' || (kind === 1 && st.k === 'end'));
    }).sort(function (a, b) { return dbg.vars[a.vid].p - dbg.vars[b.vid].p; });
  };
  Machine.prototype.read = function (addr, len) { return this.st.mem.read(addr, len); };
  // Which variable or heap block an address belongs to: {kind: 'stack'|'global'|'heap'|'freed'|'dead'|'data'|'null'|'none', ...}
  Machine.prototype.where = function (addr) {
    var st = this.st, dbg = this.dbg;
    if (addr === 0) return { kind: 'null' };
    for (var f = st.frames.length - 1; f >= 0; f--) {
      var vs = st.frames[f].vars;
      for (var i = 0; i < vs.length; i++) if (addr >= vs[i].addr && addr < vs[i].addr + Math.max(1, vs[i].size)) return { kind: 'stack', frame: f, v: vs[i], off: addr - vs[i].addr, t: dbg.vars[vs[i].vid].t };
    }
    for (i = 0; i < st.globals.length; i++) { var g = st.globals[i]; if (addr >= g.addr && addr < g.addr + Math.max(1, g.size)) return { kind: 'global', v: g, off: addr - g.addr, t: dbg.vars[g.vid].t }; }
    var hit = null;
    st.heap.forEach(function (b) { if (addr >= b.addr && addr < b.addr + Math.max(1, b.size) && (!hit || (hit.freed && !b.freed) || (hit.freed === b.freed && b.id > hit.id))) hit = b; });
    if (hit) return { kind: hit.freed ? 'freed' : 'heap', b: hit, off: addr - hit.addr };
    for (i = st.dead.length - 1; i >= 0; i--) {
      var d = st.dead[i];
      for (var j = 0; j < d.vars.length; j++) if (addr >= d.vars[j].addr && addr < d.vars[j].addr + Math.max(1, d.vars[j].size)) return { kind: 'dead', frame: d, v: d.vars[j], off: addr - d.vars[j].addr };
    }
    for (i = 0; i < this.dataRanges.length; i++) if (addr >= this.dataRanges[i][0] && addr < this.dataRanges[i][1]) return { kind: 'data', off: addr };
    return { kind: 'none' };
  };
  // Bytes written between step k0 (exclusive) and the current step: [[addr, len], ...]
  Machine.prototype.writesSince = function (k0) {
    var tr = this.tr, ev = tr.evs, out = [];
    var i = k0 >= 0 ? tr.ev[k0] : 0, end = tr.ev[this.k];
    if (k0 >= this.k) return out;
    while (i < end) {
      var op = ev[i];
      if (op === EV.WRITE) { out.push([ev[i + 1] >>> 0, ev[i + 2]]); i += 4; }
      else i += op === EV.ENTER ? 3 : op === EV.LEAVE ? 1 : op === EV.VAR ? 5 : op === EV.ALLOC ? 5 : op === EV.FREE ? 2 : op === EV.RETV ? 3 : op === EV.BADFREE ? 3 : 1;
    }
    return out;
  };
  // Every call of the run, once: {call, fid, parent, k0 (first step), k1 (its return step, -1 if it never returned), depth}
  Machine.prototype.callTree = function () {
    if (this.calls) return this.calls;
    var tr = this.tr, ev = tr.evs, calls = [], stack = [], byCall = {};
    var k = 0, i = 0;
    for (k = 0; k < tr.n; k++) {
      var end = tr.ev[k];
      while (i < end) {
        var op = ev[i];
        if (op === EV.ENTER) { var c = { call: ev[i + 2], fid: ev[i + 1], parent: stack.length ? stack[stack.length - 1].call : 0, k0: -1, k1: -1, depth: stack.length, kids: [] }; calls.push(c); byCall[c.call] = c; if (stack.length) stack[stack.length - 1].kids.push(c); stack.push(c); i += 3; }
        else if (op === EV.LEAVE) { stack.pop(); i += 1; }
        else i += op === EV.WRITE ? 4 : op === EV.VAR ? 5 : op === EV.ALLOC ? 5 : op === EV.FREE ? 2 : op === EV.RETV ? 3 : op === EV.BADFREE ? 3 : 1;
      }
      var top = stack[stack.length - 1];
      if (top) { if (top.k0 < 0) top.k0 = k; if (tr.kind[k] === 1) top.k1 = k; }
    }
    this.calls = calls; this.byCall = byCall;
    return calls;
  };

  // ---- values
  function tsize(dbg, ti, fallback) { var z = typeSize(dbg, ti); return z || fallback || 0; }
  function fmtFloat(x, single) {
    if (x !== x) return 'nan';
    if (x === Infinity) return 'inf';
    if (x === -Infinity) return '-inf';
    var s;
    if (single) { for (var p = 1; p <= 9; p++) { s = x.toPrecision(p); if (Math.fround(parseFloat(s)) === x) break; } s = String(parseFloat(s)); }
    else s = String(x);
    if (/e/.test(s)) return s.replace('e+', 'e+');
    return /\./.test(s) ? s : s + '.0';
  }
  var CESC = { 0: '\\0', 7: '\\a', 8: '\\b', 9: '\\t', 10: '\\n', 11: '\\v', 12: '\\f', 13: '\\r', 39: "\\'", 92: '\\\\' };
  function fmtChar(c) {
    var u = c & 255;
    if (CESC[u] !== undefined) return "'" + CESC[u] + "'";
    if (u >= 32 && u < 127) return "'" + String.fromCharCode(u) + "'";
    return "'\\x" + (u < 16 ? '0' : '') + u.toString(16) + "'";
  }
  function strEsc(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) {
      var u = bytes[i];
      s += u === 34 ? '\\"' : u === 92 ? '\\\\' : u === 10 ? '\\n' : u === 9 ? '\\t' : u === 13 ? '\\r' : u >= 32 && u < 127 ? String.fromCharCode(u) : '\\x' + (u < 16 ? '0' : '') + u.toString(16);
    }
    return s;
  }
  function hex(a) { var h = (a >>> 0).toString(16); return '0x' + '00000000'.slice(h.length) + h; }
  // A scalar of type ti at bytes b (DataView-friendly Uint8Array): {s: text, n: number (if numeric)}
  Machine.prototype.scalar = function (ti, b) {
    var t = this.dbg.types[ti], dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    switch (t.k) {
      case 'int': {
        var v;
        if (t.z === 1) v = t.u ? dv.getUint8(0) : dv.getInt8(0);
        else if (t.z === 2) v = t.u ? dv.getUint16(0, true) : dv.getInt16(0, true);
        else if (t.z === 4) v = t.u ? dv.getUint32(0, true) : dv.getInt32(0, true);
        else { var big = t.u ? dv.getBigUint64(0, true) : dv.getBigInt64(0, true); return { s: String(big), n: Number(big) }; }
        return t.c ? { s: fmtChar(v), n: v, ch: true } : { s: String(v), n: v };
      }
      case 'bool': { var x = dv.getUint8(0); return { s: x === 1 ? 'true' : x === 0 ? 'false' : String(x), n: x }; }
      case 'flt': { var f = t.z === 4 ? dv.getFloat32(0, true) : dv.getFloat64(0, true); return { s: fmtFloat(f, t.z === 4), n: f }; }
      case 'enum': { var e = dv.getInt32(0, true), nm = (t.c || []).filter(function (c) { return c[1] === e; })[0]; return { s: nm ? nm[0] : String(e), n: e }; }
      case 'ptr': { var a = dv.getUint32(0, true); return { s: a ? hex(a) : 'NULL', n: a, ptr: a }; }
    }
    return { s: '?' };
  };
  // A value tree for display: {k: 'scalar'|'ptr'|'arr'|'su'|'unk', t, a, s, kids, ...}. size: the region's real size
  // (arrays of unknown length take it from there).
  Machine.prototype.value = function (ti, addr, size, depth) {
    var dbg = this.dbg, t = dbg.types[ti];
    depth = depth || 0;
    if (!t) return { k: 'unk', s: '?' };
    if (t.k === 'arr') {
      var ez = tsize(dbg, t.t, 1), n = t.c != null ? t.c : size != null ? Math.floor(size / ez) : 0;
      var shown = Math.min(n, Math.floor(CAP / ez) || 1, depth > 2 ? 32 : 400);
      var els = [];
      for (var i = 0; i < shown; i++) els.push(this.value(t.t, addr + i * ez, ez, depth + 1));
      var v = { k: 'arr', t: ti, a: addr, n: n, els: els, more: n - shown };
      var et = dbg.types[t.t];
      if (et && et.k === 'int' && et.c) {
        var r = this.read(addr, Math.min(n, CAP)), s = [], ok = r.ok;
        for (i = 0; i < r.b.length; i++) { if (r.b[i] === 0) break; s.push(r.b[i]); }
        v.str = ok || i < r.b.length ? strEsc(s) : null; v.strEnd = i < n ? i : -1;
      }
      return v;
    }
    if (t.k === 'su') {
      if (!t.f) return { k: 'unk', t: ti, a: addr, s: '(incomplete type)' };
      var self = this;
      return { k: 'su', t: ti, a: addr, kids: t.f.map(function (f) {
        if (f[3] >= 0) {
          var rb = self.read(addr + f[2], tsize(dbg, f[1], 4)), dv = new DataView(rb.b.buffer), word = rb.b.length >= 4 ? dv.getUint32(0, true) : rb.b[0];
          var bits = (word >>> f[3]) & ((f[4] >= 32) ? 0xffffffff : ((1 << f[4]) - 1)), ft = dbg.types[f[1]];
          if (ft && ft.k === 'int' && !ft.u && f[4] < 32 && (bits >> (f[4] - 1)) & 1) bits -= (1 << f[4]);
          return { n: f[0], v: { k: 'scalar', t: f[1], a: addr + f[2], s: rb.ok ? String(bits) : '?', ok: rb.ok } };
        }
        return { n: f[0], v: self.value(f[1], addr + f[2], tsize(dbg, f[1], 0), depth + 1) };
      }) };
    }
    var z = tsize(dbg, ti, 0);
    if (!z) return { k: 'unk', t: ti, a: addr, s: '?' };
    var rd = this.read(addr, z);
    if (!rd.ok) return { k: 'unk', t: ti, a: addr, s: '?' };
    var sc = this.scalar(ti, rd.b);
    if (t.k === 'ptr') return { k: 'ptr', t: ti, a: addr, s: sc.s, p: sc.ptr, to: this.target(sc.ptr, t.t) };
    return { k: 'scalar', t: ti, a: addr, s: sc.s, n: sc.n, ch: sc.ch };
  };
  // A readable name for an address: "arr[2]", "x", "#3[0]", "\"hello\"", "NULL" ...
  function sameType(dbg, a, b, depth) {
    if (a === b) return true;
    var x = dbg.types[a], y = dbg.types[b];
    if (!x || !y || x.k !== y.k || (depth || 0) > 3) return false;
    switch (x.k) {
      case 'int': case 'flt': return x.z === y.z && !!x.u === !!y.u;
      case 'bool': case 'void': return true;
      case 'ptr': return sameType(dbg, x.t, y.t, (depth || 0) + 1);
      case 'arr': return x.c === y.c && sameType(dbg, x.t, y.t, (depth || 0) + 1);
      case 'su': return x.tag && x.tag === y.tag && x.z === y.z;
      case 'enum': return x.n === y.n;
    }
    return false;
  }
  // The element an address names inside a variable of type ti, for a pointer to `pointee`: "[2]", ".next", "[1][3]", ""
  Machine.prototype.path = function (ti, off, pointee) {
    var dbg = this.dbg, s = '', pt = dbg.types[pointee];
    for (var guard = 0; guard < 16; guard++) {
      var t = dbg.types[ti];
      if (!t) break;
      if (off === 0 && (sameType(dbg, ti, pointee) || (pt && pt.k === 'void'))) return s;
      if (t.k === 'arr') {
        var ez = tsize(dbg, t.t, 1), i = Math.floor(off / ez);
        s += '[' + i + ']'; off -= i * ez; ti = t.t;
        continue;
      }
      if (t.k === 'su' && t.f) {
        var f = null;
        for (var j = 0; j < t.f.length; j++) { var fz = tsize(dbg, t.f[j][1], 0); if (off >= t.f[j][2] && off < t.f[j][2] + Math.max(1, fz)) { f = t.f[j]; break; } }
        if (!f) break;
        if (f[0]) s += '.' + f[0];
        off -= f[2]; ti = f[1];
        continue;
      }
      break;
    }
    return off ? s + ' + ' + off + (off === 1 ? ' byte' : ' bytes') : s;
  };
  Machine.prototype.target = function (addr, pointee) {
    var w = this.where(addr), dbg = this.dbg, st = this.st;
    switch (w.kind) {
      case 'null': return { kind: 'null', label: 'NULL' };
      case 'stack': case 'global': {
        var info = dbg.vars[w.v.vid], fr = w.kind === 'stack' ? st.frames[w.frame] : null;
        return { kind: w.kind, label: info.n + this.path(info.t, w.off, pointee), vid: w.v.vid, frame: w.frame, call: fr && fr.call, fn: fr && dbg.fns[fr.fid] ? dbg.fns[fr.fid].n : null, addr: addr };
      }
      case 'heap': case 'freed': {
        var ht = this.heapTypes()[w.b.id];
        return { kind: w.kind, label: '#' + w.b.id + (ht != null ? this.path(ht, w.off, pointee) : w.off ? ' + ' + w.off + ' bytes' : ''), block: w.b.id, addr: addr };
      }
      case 'dead': { var di = dbg.vars[w.v.vid]; return { kind: 'dead', label: di.n, fn: dbg.fns[w.frame.fid] ? dbg.fns[w.frame.fid].n : '?', addr: addr }; }
      case 'data': {
        var pt = dbg.types[pointee];
        if (pt && pt.k === 'int' && pt.c) {
          var r = this.read(addr, 200), s = [];
          for (var i = 0; i < r.b.length && r.b[i]; i++) s.push(r.b[i]);
          return { kind: 'data', label: '"' + strEsc(s) + (i >= r.b.length ? '…' : '') + '"', str: true, addr: addr };
        }
        return { kind: 'data', label: hex(addr), addr: addr };
      }
    }
    return { kind: 'none', label: hex(addr), addr: addr };
  };
  // Heap blocks get their type from the pointers that lead to them: an int * makes a block an int array,
  // a Node * a Node (or an array of them). Found from every variable, then through the blocks themselves.
  Machine.prototype.heapTypes = function () {
    if (this._ht && this._htk === this.k) return this._ht;
    var dbg = this.dbg, st = this.st, out = {}, q = [], self = this, budget = 20000;
    this._ht = out; this._htk = this.k;
    function blockAt(a) { var id = st.live.get(a); if (id != null) return st.heap.get(id); var hit = null; st.heap.forEach(function (b) { if (a >= b.addr && a < b.addr + Math.max(1, b.size) && (!hit || b.id > hit.id)) hit = b; }); return hit; }
    function scan(ti, addr, size) {
      if (--budget < 0) return;
      var t = dbg.types[ti];
      if (!t) return;
      if (t.k === 'ptr') {
        var r = self.read(addr, 4); if (!r.ok) return;
        var p = new DataView(r.b.buffer).getUint32(0, true); if (!p) return;
        var b = blockAt(p); if (!b || out[b.id] != null || p !== b.addr) return;
        var pt = dbg.types[t.t];
        if (!pt || pt.k === 'void' || pt.k === 'fn') return;
        var ez = typeSize(dbg, t.t);
        if (!ez) return;
        out[b.id] = b.size > ez && b.size % ez === 0 ? arrayOf(t.t, b.size / ez) : t.t;
        q.push(b);
        return;
      }
      if (t.k === 'arr') { var ez2 = tsize(dbg, t.t, 1), n = t.c != null ? t.c : Math.floor((size || 0) / ez2), et = dbg.types[t.t]; if (!et || (et.k !== 'ptr' && et.k !== 'su' && et.k !== 'arr')) return; for (var i = 0; i < Math.min(n, 1024); i++) scan(t.t, addr + i * ez2, ez2); return; }
      if (t.k === 'su' && t.f) t.f.forEach(function (f) { if (f[3] < 0) scan(f[1], addr + f[2], tsize(dbg, f[1], 0)); });
    }
    var arrTypes = this._arrT || (this._arrT = {});
    function arrayOf(ti, n) {
      var key = ti + ':' + n;
      if (arrTypes[key] == null) { dbg.types.push({ k: 'arr', t: ti, c: n, n: dbg.types[ti].n + ' [' + n + ']' }); arrTypes[key] = dbg.types.length - 1; }
      return arrTypes[key];
    }
    for (var f = st.frames.length - 1; f >= 0; f--) st.frames[f].vars.forEach(function (v) { scan(dbg.vars[v.vid].t, v.addr, v.size); });
    st.globals.forEach(function (v) { scan(dbg.vars[v.vid].t, v.addr, v.size); });
    if (st.ret) { /* a returned pointer is shown with its frame's value */ }
    while (q.length && budget > 0) { var b = q.shift(); scan(out[b.id], b.addr, b.size); }
    return out;
  };

  // Which heap blocks a pointer still leads to (from any variable of any call, a global, a value being returned, or
  // another such block), as {id: true}. Like valgrind, every aligned word is a possible pointer, so a pointer kept as
  // void * or inside a struct counts too. A live block missing here is leaked: nothing can free it any more.
  // out.partial: some memory that could hold a pointer was too large to record, so a missing block may not be lost.
  Machine.prototype.heapReach = function () {
    if (this._hr && this._hrk === this.k) return this._hr;
    var st = this.st, out = {}, q = [], self = this, budget = 1 << 20, blocks = [];
    this._hr = out; this._hrk = this.k;
    st.heap.forEach(function (b) { blocks.push(b); });
    if (!blocks.length) return out;
    blocks.sort(function (a, b) { return a.addr - b.addr || (a.freed ? 1 : 0) - (b.freed ? 1 : 0); });
    function find(p) {
      var lo = 0, hi = blocks.length - 1, hit = null;
      while (lo <= hi) { var m = (lo + hi) >> 1; if (blocks[m].addr <= p) { hit = m; lo = m + 1; } else hi = m - 1; }
      if (hit == null) return null;
      // several blocks can share an address (one freed, one given out again): prefer the live one
      for (var j = hit; j >= 0 && j > hit - 8; j--) { var b = blocks[j]; if (p >= b.addr && p < b.addr + Math.max(1, b.size) && !b.freed) return b; }
      for (j = hit; j >= 0 && j > hit - 8; j--) { b = blocks[j]; if (p >= b.addr && p < b.addr + Math.max(1, b.size)) return b; }
      return null;
    }
    function scan(addr, size) {
      var a0 = (addr + 3) & ~3, n = Math.min(size - (a0 - addr), 1 << 16);
      if (n < 4) return;
      var r = self.read(a0, n & ~3);
      if (!r.ok || n < size - (a0 - addr) - 3) out.partial = true;   // part of it was never recorded: no leak verdicts
      var dv = new DataView(r.b.buffer, r.b.byteOffset, r.b.byteLength);
      for (var i = 0; i + 4 <= r.b.length && budget > 0; i += 4, budget--) {
        var p = dv.getUint32(i, true);
        if (!p) continue;
        var b = find(p);
        if (b && !out[b.id]) { out[b.id] = true; if (!b.freed) q.push(b); }
      }
    }
    st.frames.forEach(function (f) { f.vars.forEach(function (v) { scan(v.addr, v.size); }); });
    st.globals.forEach(function (v) { scan(v.addr, v.size); });
    if (st.ret && st.ret.length >= 4) { var p = new DataView(st.ret.buffer, st.ret.byteOffset, st.ret.byteLength).getUint32(0, true), b = p && find(p); if (b) { out[b.id] = true; if (!b.freed) q.push(b); } }
    while (q.length && budget > 0) { var nb = q.shift(); scan(nb.addr, nb.size); }
    return out;
  };

  var api = { lex: lex, instrument: instrument, record: record, Machine: Machine, DbgError: DbgError, typeSize: typeSize, fmtChar: fmtChar, hex: hex, CAP: CAP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlooDbg = api;
})(typeof self !== 'undefined' ? self : globalThis);
