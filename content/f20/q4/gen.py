import json, random
random.seed(200401)
def fmt(g, w): return '\n'.join(g) + '\n' + w
paper = ["DEMXB", "AOEPE", "DDCOD", "EBEDS", "CPYEN"]
tests = [fmt(paper, "CODE"), fmt(paper, "BEEP"), fmt(paper, ""), fmt(paper, "D"), fmt(paper, "E"), fmt(paper, "DD"), fmt(paper, "DEED"), fmt(paper, "ZZ"),
  fmt(["AAAAA"] * 5, "A"), fmt(["AAAAA"] * 5, "AA"), fmt(["AAAAA"] * 5, "AAAA"), fmt(["AAAAA"] * 5, "AAAAAA"), fmt(["ABABA", "BABAB", "ABABA", "BABAB", "ABABA"], "ABABAB"),
  fmt(["ABCDE", "FGHIJ", "KLMNO", "PQRST", "UVWXY"], "ABGLQV"), fmt(["ABCDE", "FGHIJ", "KLMNO", "PQRST", "UVWXY"], "AGM"), fmt(["ABCDE", "FGHIJ", "KLMNO", "PQRST", "UVWXY"], "AB"),
  fmt(["ABCDE", "FGHIJ", "KLMNO", "PQRST", "UVWXY"], "BA"), fmt(["ABCDE", "FGHIJ", "KLMNO", "PQRST", "UVWXY"], "AY")]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    alpha = random.choice(['A', 'AB', 'AB', 'ABC', 'ABC', 'ABCD', 'CODE', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'])
    g = [''.join(random.choice(alpha) for _ in range(5)) for _ in range(5)]
    L = random.choice([0, 1, 2, 3, 4, 5, 6, 7])
    if len(alpha) <= 2 and L > 6: L = 6
    if alpha == 'A': L = min(L, 5)
    if random.random() < 0.6 and L > 0:
        # a word that exists: walk on the grid
        r, c = random.randrange(5), random.randrange(5); seen = {(r, c)}; w = g[r][c]
        for _ in range(L - 1):
            opts = [(r + a, c + b) for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and 0 <= r + a < 5 and 0 <= c + b < 5 and (r + a, c + b) not in seen]
            if not opts: break
            r, c = random.choice(opts); seen.add((r, c)); w += g[r][c]
    else:
        w = ''.join(random.choice(alpha) for _ in range(L))
    t = fmt(g, w)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
