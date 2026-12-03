import json, random
random.seed(70802)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(s): return f"{len(s)}\n{' '.join(s)}"
for s in ["(()())", ")()(()", "(((" + ")", "()(()))(", "(", ")", "()", ")(", "((", "))", "(()", "())", "()()", "(())", "()(", ")()", "(()(()", "())(())", "((())", "(()))(()())",
          "())(()))", "()((()))(", ")(()())(", "((()()", "(()()("]:
    add(fmt(list(s)))
add(fmt(list("(" * 1000 + ")" * 1000))); add(fmt(list("()" * 1000))); add(fmt(list("(" * 2000))); add(fmt(list(")" * 2000)))
def valid(k):
    out = []; depth = 0
    while len(out) < k:
        if depth == 0 or (random.random() < 0.5 and len(out) + depth + 2 <= k):
            out.append('('); depth += 1
        else:
            out.append(')'); depth -= 1
    out += [')'] * depth
    return out
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(4, 20), random.randint(20, 80), random.randint(80, 300)])
    if random.random() < 0.03: n = random.randint(500, 2000)
    r = random.random()
    if r < 0.35:
        s = [random.choice('()') for _ in range(n)]
    elif r < 0.55:
        p = random.random() * 0.4 + 0.3
        s = [('(' if random.random() < p else ')') for _ in range(n)]
    else:
        s = []
        while len(s) < n:
            part = valid(random.choice([2, 4, 6, 10, 20]))
            if random.random() < 0.5: s += part
            else: s += part[:random.randint(1, len(part))]
            s.append(random.choice('()'))
        s = s[:n]
    add(fmt(s))

print(json.dumps(tests))
