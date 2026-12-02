import json, random
random.seed(2501)

def step(n):
    ds = sorted(f"{n:04d}")
    return int(''.join(reversed(ds))) - int(''.join(ds))

def steps(n):
    s = 0
    while n != 6174:
        n, s = step(n), s + 1
    return s

valid = [n for n in range(1, 10000) if len(set(f"{n:04d}")) > 1]
hand = [3524, 6174, 2111, 7641, 1467, 1000, 1, 10, 100, 1110, 1112, 2221, 9998, 9899, 8999, 9990, 5555 + 1, 1234,
        4321, 9831, 2005, 3087, 8352, 8532, 999, 990, 909, 21, 12, 7, 9000, 1001, 6264, 4176]
tests = [str(n) for n in hand if n in valid]
by_steps = {}
for n in valid:
    by_steps.setdefault(steps(n), []).append(n)
# spread the remaining tests evenly over the possible answers 1..7
while len(tests) < 200:
    s = random.randint(1, 7)
    t = str(random.choice(by_steps[s]))
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
