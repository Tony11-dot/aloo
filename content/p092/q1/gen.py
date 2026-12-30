import json, random
random.seed(920092)
tests = []; seen = set()
def add(nums, target):
    t = f"{len(nums)}\n{' '.join(map(str, nums))}\n{target}"
    if t not in seen:
        seen.add(t); tests.append(t)
for nums, tg in [([4,5,6,7,0,1,2],0), ([4,5,6,7,0,1,2],3), ([5],5), ([5],6),
                 ([1,3],3), ([3,1],1), ([0,1,2,4,5,6,7],4), ([6,7,0,1,2,4,5],2)]:
    add(nums, tg)
while len(tests) < 220:
    n = random.choice([1,2,3,random.randint(1,10),random.randint(5,60),random.randint(60,200)])
    base = sorted(random.sample(range(-200,200), n))
    r = random.randint(0, n-1)
    rot = base[r:] + base[:r]
    target = random.choice(base) if random.random() < 0.55 else random.randint(-250,250)
    add(rot, target)
print(json.dumps(tests))
