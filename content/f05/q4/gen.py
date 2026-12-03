import json, random
random.seed(50401)
pairs = [(3, 0), (4, 2), (5, 5), (0, 0), (1, 0), (1, 1), (2, 1), (2, 2), (3, 1), (3, 2), (3, 3), (20, 0), (20, 20), (20, 10), (4, 0), (5, 0), (6, 3)]
allp = [(n, b) for n in range(1, 21) for b in range(0, n + 1) if not (b == n)]
random.shuffle(allp)
for p in allp:
    if len(pairs) >= 210: break
    if p not in pairs: pairs.append(p)
print(json.dumps([f"{n} {b}" for n, b in pairs]))
