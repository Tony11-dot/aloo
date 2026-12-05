import json, random
random.seed(102101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a, t in [([1],1),([1],30),([2],1),([2],30),([2],29),([30],30),([29],30),([2,3,5],8),([4,6],7),([1,2],3),([1,2,3],4),([2,3,6,7],7),([1,2,5],11),([5,10,15],30),([7,3],21),([30,1],30)]:
    add(arr(a) + "\n" + str(t))
while len(tests) < 200:
    n = random.choice([1, 2, 3, 3, 4, 4, 5, 6, 7, 8])
    hi = random.choice([8, 15, 30])
    hi = max(hi, n)
    a = random.sample(range(1, hi + 1), n)
    if random.random() < 0.3 and 1 in a and n > 5: a.remove(1); a.append(random.choice([x for x in range(2, 31) if x not in a]))
    t = random.randint(1, 30)
    add(arr(a) + "\n" + str(t))

print(json.dumps(tests))
