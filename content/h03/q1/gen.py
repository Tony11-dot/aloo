import json, random
random.seed(203101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def board(r, c, shelf, box):
    b = []
    for _ in range(r):
        row = []
        for _ in range(c):
            x = random.random()
            row.append(-1 if x < shelf else random.randint(1, random.choice([9, 9, 99, 1000])) if x < shelf + box else 0)
        b.append(row)
    return b
def fmt(b): return f"{len(b)} {len(b[0])}\n" + '\n'.join(' '.join(map(str, row)) for row in b) + '\n'
for t in ["4 3\n0 0 4\n0 2 0\n3 0 7\n0 5 0\n", "4 4\n4 2 1 0\n0 -1 5 1\n-1 0 0 0\n0 2 0 1\n", "1 5\n2 0 -1 3 0\n",
          "4 1\n4\n0\n2\n0\n", "1 1\n0\n", "1 1\n7\n", "1 1\n-1\n", "3 1\n5\n-1\n0\n", "3 1\n-1\n5\n0\n", "5 2\n1 1\n1 1\n0 0\n0 0\n0 0\n"]:
    add(t)
kinds = ['small'] * 8 + ['no_shelves'] * 3 + ['no_boxes'] * 1 + ['dense'] * 3 + ['tall'] * 2 + ['big'] * 1
while len(tests) < 200:
    k = random.choice(kinds)
    if k == 'small': add(fmt(board(random.randint(1, 8), random.randint(1, 8), 0.15, 0.35)))
    elif k == 'no_shelves': add(fmt(board(random.randint(1, 10), random.randint(1, 10), 0, 0.4)))
    elif k == 'no_boxes': add(fmt(board(random.randint(1, 8), random.randint(1, 8), 0.3, 0)))
    elif k == 'dense': add(fmt(board(random.randint(2, 12), random.randint(2, 12), 0.25, 0.5)))
    elif k == 'tall': add(fmt(board(random.randint(20, 50), random.randint(1, 4), 0.1, 0.3)))
    else: add(fmt(board(random.randint(30, 50), random.randint(30, 50), 0.1, 0.3)))

print(json.dumps(tests))
