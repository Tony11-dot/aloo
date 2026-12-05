import json, random
random.seed(103001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a, k in [([5],1),([0],1),([0,0],1),([0,0],2),([7,2,5,10,8],2),([1,2,3,4],4),([1,2,3,4],1),([1,2,3,4],2),([1,2,3,4],3),([1,4,4],3),([10,5,13,4,8,4,5,11,14,9,16,10,20,8],8),([1000]*5,5),([1000]*5,1),([0,0,0,5],2),([5,0,0,0],2),([2,3,1,2,4,3],3),([1,1,1,1,1,1],4),([9,1,1,9],2),([9,1,1,9],3)]:
    add(arr(a) + "\n" + str(k))
add(arr([1000] * 1000) + "\n1"); add(arr([1000] * 1000) + "\n1000"); add(arr([0] * 1000) + "\n500"); add(arr(list(range(1000))) + "\n7")
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    hi = random.choice([1, 5, 50, 1000])
    a = [random.randint(0, hi) for _ in range(n)]
    k = random.choice([1, 2, 3, random.randint(1, n), max(1, n // 2), n])
    k = max(1, min(n, k))
    add(arr(a) + "\n" + str(k))

print(json.dumps(tests))
