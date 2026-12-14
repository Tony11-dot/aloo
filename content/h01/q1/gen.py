import json, random
random.seed(201101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def season(n_last, missing_share, single_line=True):
    out = []
    for g in range(1, n_last + 1):
        if g != n_last and random.random() < missing_share:
            continue
        hh = random.choice([random.randint(0, 3), random.randint(0, 3), random.randint(0, 9), random.randint(0, 99)])
        aa = hh if random.random() < 0.25 else random.choice([random.randint(0, 3), random.randint(0, 9), random.randint(0, 99)])
        out.append(f"{g:02d}{hh:02d}{aa:02d}")
    return (' '.join(out) if single_line else '\n'.join(out)) + '\n'
for t in ["010400 020001 030000\n", "010201 030302 050103 060200\n", "010005\n", "010000 020101 030202\n",
          "010101\n", "020303\n", "050000\n", "990000\n", "019999\n", "010800 020008\n"]:
    add(t)
kinds = ['complete'] * 6 + ['gaps'] * 6 + ['first_missing'] * 2 + ['one'] * 2 + ['long'] * 2 + ['lines'] * 2
while len(tests) < 200:
    k = random.choice(kinds)
    if k == 'complete': add(season(random.randint(2, 12), 0))
    elif k == 'gaps': add(season(random.randint(3, 15), 0.3))
    elif k == 'first_missing':
        s = season(random.randint(3, 12), 0.2).split()
        s = [x for x in s if not x.startswith('01')] or s
        add(' '.join(s) + '\n')
    elif k == 'one': add(season(random.randint(1, 99), 1.0))
    elif k == 'long': add(season(random.randint(40, 99), random.choice([0, 0.1])))
    else: add(season(random.randint(2, 12), 0.2, single_line=False))

print(json.dumps(tests))
