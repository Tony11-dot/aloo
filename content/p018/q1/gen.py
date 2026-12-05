import json, random
random.seed(101801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a, k in [([5],5),([5],0),([0],0),([0,0],0),([0,0,0],0),([1,1,1],2),([1,2,3],3),([3,-3,3,0],0),([1,-1,1,-1],0),([-1,-1,1],0),([-50,50],0),([50]*3,100),([1,2,1,2,1],3),([1,0,1],1),([2,-2,2,-2,2],2)]:
    add(arr(a) + "\n" + str(k))
add(arr([0] * 1000) + "\n0"); add(arr([1] * 1000) + "\n500"); add(arr([1, -1] * 500) + "\n0")
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 1000) if random.random() < 0.05 else 100])
    hi = random.choice([1, 2, 5, 50])
    a = [random.randint(-hi, hi) for _ in range(n)]
    r = random.random()
    if r < 0.5:
        i = random.randrange(n); j = random.randrange(i, n) + 1
        k = sum(a[i:j])
    else:
        k = random.randint(-10, 10)
    add(arr(a) + "\n" + str(max(-500, min(500, k))))

print(json.dumps(tests))
