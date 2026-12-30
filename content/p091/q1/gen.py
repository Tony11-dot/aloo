import json, random
random.seed(910091)
tests = []; seen = set()
def add(nums, k):
    t = f"{len(nums)}\n{' '.join(map(str, nums))}\n{k}"
    if t not in seen:
        seen.add(t); tests.append(t)
for nums, k in [([1,1,1],2), ([1,2,3,-3,3],3), ([1,2,1,3],3), ([3],3), ([3],1),
                ([1,-1,0],0), ([0,0,0],0), ([-1,-1,1],-1), ([1,2,3],6),
                ([2,-2,2,-2],0), ([5],5), ([1],2), ([-3,1,2,-1,4],3)]:
    add(nums, k)
vals = [-3,-2,-1,0,1,2,3]
while len(tests) < 220:
    n = random.choice([1,2,3,random.randint(1,8),random.randint(5,40),random.randint(40,120)])
    nums = [random.choice(vals) for _ in range(n)]
    k = random.choice([0,1,2,3,-1,-2,random.randint(-6,6),sum(nums[:max(1,n//2)])])
    add(nums, k)
print(json.dumps(tests))
