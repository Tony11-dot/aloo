import json, random
random.seed(201102)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

DIG = '0123456789'
SYM = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ#*+-.!?@/'
def line(chars): return ','.join(chars) + '\n'
def real(): return ['0', '5'] + [random.choice(DIG) for _ in range(8)]
for t in [list('0512345678'), list('05123456b8'), list('051234567878'), list('0512345'), list('5012345678'), list('0412345678'),
          list('0000000000'), list('0599999999'), ['0'], ['5'], ['x'], list('05')]:
    add(line(t))
kinds = ['real'] * 7 + ['length'] * 5 + ['prefix'] * 4 + ['symbol'] * 4 + ['odd'] * 1
while len(tests) < 200:
    k = random.choice(kinds)
    c = real()
    if k == 'length':
        n = random.choice([random.randint(1, 9), random.randint(11, 15), random.randint(16, 40)])
        c = (c + [random.choice(DIG) for _ in range(n)])[:n]
    elif k == 'prefix':
        i = random.choice([0, 1, 0, 1, 2])
        if i < 2: c[i] = random.choice([d for d in DIG if d != c[i]] + list('xX'))
        else: c[0], c[1] = c[1], c[0]
    elif k == 'symbol':
        c[random.randint(2, 9)] = random.choice(SYM)
    elif k == 'odd':
        c[random.randint(0, 9)] = random.choice([' ', ','])
    add(line(c))

print(json.dumps(tests))
