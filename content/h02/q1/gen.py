import json, random
random.seed(202101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def card(): return random.sample(range(1, 76), 10)
def draws_for(c, complete):
    rest = [x for x in range(1, 76) if x not in c]
    if complete:
        pool = c + random.sample(rest, random.randint(0, 30))
        random.shuffle(pool)
        k = max(i for i, x in enumerate(pool) if x in c) + 1
        return pool[:k] + random.sample([x for x in range(1, 76) if x not in pool[:k]], random.randint(0, 5))
    keep = random.sample(c, random.randint(0, 9))
    pool = keep + random.sample(rest, random.randint(0, 25))
    random.shuffle(pool)
    return pool
def fmt(c, d, lines=True):
    sep = '\n' if lines else ' '
    return ' '.join(map(str, c)) + sep + (' '.join(map(str, d)) + ' ' if d else '') + '0\n'
def bad(): return random.choice([0, 76, 80, 99, 100, -1, -5, 150, 1000])
for t in ["5 12 33 47 61 2 19 28 70 44\n33 8 5 61 47 2 70\n12 19 50 28 44 9 0\n", "5 12 33 47 61 2 19 28 70 44\n33 8 5 61 47 2 70 0\n",
          "5 12 33 47 61 2 19 28 70 44\n0\n", "5 12 33 47 61 2 19 28 70 44\n33 80 5 0\n", "5 12 33 47 61 2 19 28 70 76\n33 8 0\n",
          "1 2 3 4 5 6 7 8 9 10\n1 2 3 4 5 6 7 8 9 10 76 0\n", "1 2 3 4 5 6 7 8 9 10\n1 2 3 4 5 6 7 8 9 10 0\n",
          "66 67 68 69 70 71 72 73 74 75\n75 74 73 72 71 70 69 68 67 66 0\n", "1 2 3 4 5 6 7 8 9 75\n0\n"]:
    add(t)
kinds = ['bingo'] * 5 + ['nobingo'] * 5 + ['nodraws'] * 2 + ['card_error'] * 3 + ['draw_error'] * 3 + ['after_bingo'] * 2
while len(tests) < 200:
    k = random.choice(kinds)
    c = card()
    lines = random.random() < 0.8
    if k == 'bingo': add(fmt(c, draws_for(c, True), lines))
    elif k == 'nobingo': add(fmt(c, draws_for(c, False), lines))
    elif k == 'nodraws': add(fmt(c, [], lines))
    elif k == 'card_error':
        c[random.randrange(10)] = random.choice([0, 76, 80, 99, -1, 100])
        add(fmt(c, draws_for([x for x in c if 1 <= x <= 75], False)[:5], lines))
    elif k == 'draw_error':
        d = draws_for(c, False)
        d.insert(random.randint(0, len(d)), random.choice([76, 80, 99, 100, -1, -5, 150, 1000]))
        add(fmt(c, d, lines))
    else:
        d = draws_for(c, True)
        d.insert(random.randint(len(d) - 5 if len(d) > 5 else 0, len(d)), random.choice([76, 80, 99, -1, 1000]))
        add(fmt(c, d, lines))

print(json.dumps(tests))
