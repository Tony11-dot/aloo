import json, random
random.seed(940094)
tests = []; seen = set()
def add(rows, cols, cells):
    t = f"{rows} {cols}\n{' '.join(map(str, cells))}"
    if t not in seen:
        seen.add(t); tests.append(t)
add(4,5,[1,1,0,0,0, 1,1,0,0,0, 0,0,1,0,0, 0,0,0,1,1])
add(3,3,[1,1,1, 1,0,1, 1,1,1])
add(2,2,[1,0, 0,1])
add(1,1,[0]); add(1,1,[1])
add(3,3,[0,0,0, 0,0,0, 0,0,0])
add(3,3,[1,1,1, 1,1,1, 1,1,1])
add(2,4,[1,0,1,0, 0,1,0,1])
add(1,6,[1,0,1,1,0,1])
add(6,1,[1,0,1,1,0,1])
while len(tests) < 220:
    rows = random.randint(1,12); cols = random.randint(1,12)
    p = random.choice([0.3,0.45,0.6,0.7])
    cells = [1 if random.random() < p else 0 for _ in range(rows*cols)]
    add(rows, cols, cells)
print(json.dumps(tests))
