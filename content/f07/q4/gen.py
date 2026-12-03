import json, random
random.seed(70401)
pairs = [(4, 2), (5, 3), (3, 0), (3, 2), (0, 0), (1, 0), (1, 1), (2, 1), (2, 2), (20, 0), (20, 10), (20, 11), (19, 10), (5, 0), (6, 3)]
feas = [(n, k) for n in range(0, 21) for k in range(0, n + 1) if k <= (n + 1) // 2]
inf = [(n, k) for n in range(0, 21) for k in range(0, n + 1) if k > (n + 1) // 2]
random.shuffle(inf)
allp = feas + inf[:42]
random.shuffle(allp)
for p in allp:
    if len(pairs) >= 210: break
    if p not in pairs: pairs.append(p)
print(json.dumps([f"{n} {k}" for n, k in pairs]))
