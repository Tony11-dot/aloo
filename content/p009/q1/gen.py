import json, random
random.seed(100901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a in [[0],[5],[1,-1],[0,0],[2,1,-1],[1,7,3,6,5,6],[1,2,3],[-1,-1,0,1,1,0],[0,0,0,0],[1,-1,0],[3,0,-3],[-1,1],[1,0],[0,1],[1,2,1],[5,-5,5,-5,5]]:
    add(arr(a))
add(arr([1] * 1999 + [0])); add(arr([0] * 2000))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.05 else 100])
    r = random.random()
    hi = random.choice([2, 5, 1000])
    if r < 0.35 or n < 3:
        a = [random.randint(-hi, hi) for _ in range(n)]
    else:
        p = random.randrange(n)
        a = [random.randint(-hi, hi) for _ in range(n)]
        left = sum(a[:p])
        rest = a[p + 1:]
        if rest:
            d = left - sum(rest)
            for _ in range(len(rest)):
                j = random.randrange(len(rest))
                x = max(-1000, min(1000, rest[j] + d))
                d -= x - rest[j]; rest[j] = x
                if d == 0: break
            a = a[:p + 1] + rest
        else:
            a[p] = random.randint(-hi, hi)
            a[:p] = a[:p]
            if left != 0 and p > 0:
                a[0] -= left; a[0] = max(-1000, min(1000, a[0]))
        if random.random() < 0.3 and n > 3:
            q = random.randrange(n); a[q] = random.randint(-hi, hi)
    add(arr(a))

print(json.dumps(tests))
