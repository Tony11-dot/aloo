import json, random
random.seed(930093)
tests = []; seen = set()
def add(nums):
    t = f"{len(nums)}\n{' '.join(map(str, nums))}"
    if t not in seen:
        seen.add(t); tests.append(t)
for a in [[2,0,2,1,1,0],[2,1,0],[1],[0],[2],[0,0,0],[2,2,2],[1,1,1],
          [0,1,2],[2,1,0,2,1,0],[1,2,0],[2,2,1,1,0,0]]:
    add(a)
while len(tests) < 220:
    n = random.choice([1,2,3,random.randint(1,10),random.randint(5,50),random.randint(50,200)])
    add([random.choice([0,1,2]) for _ in range(n)])
print(json.dumps(tests))
