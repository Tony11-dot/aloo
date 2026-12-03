import json, random
random.seed(20201)
LET = "abcdefghijklmnopqrstuvwxyz"
def fmt(strs): return str(len(strs)) + "\n" + "\n".join(f"{len(s)} {s}" for s in strs)
def distinct_words(alpha, lens):
    seen, res = set(), []
    for l in lens:
        for _ in range(40):
            w = "".join(random.choice(alpha) for _ in range(l))
            if w not in seen:
                seen.add(w); res.append(w); break
    return res
def length_sorted(s):
    s = list(dict.fromkeys(s))
    s.sort(key=len)
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and len(s[j]) == len(s[i]): j += 1
        g = s[i:j]; random.shuffle(g); s[i:j] = g; i = j
    return s
def positive(n_groups):
    # groups of increasing length whose first letters lie in increasing disjoint ranges: always double-sortable
    cuts = sorted(random.sample(range(1, 26), n_groups - 1)) if n_groups > 1 else []
    bounds = [0] + cuts + [26]
    strs, ln = [], 0
    for g in range(n_groups):
        ln += random.randint(1, 3)
        for _ in range(random.randint(1, 5)):
            strs.append(random.choice(LET[bounds[g]:bounds[g + 1]]) + "".join(random.choice(LET) for _ in range(ln - 1)))
    return strs
fixed = [["a","b","c"], ["c","a","b"], ["z","ab"], ["ba","aa","zzz","cdc","zzzz"], ["a"], ["zz"], ["b","a"], ["a","bb"], ["b","aa"],
   ["b","ab"], ["a","ab"], ["a","b","ac","ab"], ["a","b","ac","aa"], ["z","y","ab","aa"], ["b","a","bc","bb","bd","cc"],
   ["b","a","ba","bb","bc","aa"], ["a","ab","abc","abcd"], ["b","ab","abc"], ["a","ab","b"], ["ab","ac","b"], ["m","n","mm","mn","o"]]
tests = []
for f in fixed:
    t = fmt(length_sorted(f))
    if t not in tests: tests.append(t)
for _ in range(100000):
    if len(tests) >= 210: break
    r = random.random()
    if r < 0.8:
        s = positive(random.randint(1, 7))
    elif r < 0.84:
        s = positive(random.randint(2, 7))
        i = random.randrange(len(s)); s.append(random.choice(LET) + s[i][1:])  # perturb: may break the order
    elif r < 0.93:
        s = distinct_words(random.choice(["ab", "abc", "abcd"]), [random.randint(1, 4) for _ in range(random.randint(1, 7))])
    elif r < 0.98:
        s = distinct_words(random.choice([LET, "xyz", "abz"]), [random.randint(1, 8) for _ in range(random.randint(2, 30))])
    else:
        s = positive(random.randint(8, 14)) + distinct_words(LET, [random.randint(9, 10) for _ in range(30)])
    t = fmt(length_sorted(s))
    if t not in tests: tests.append(t)
print(json.dumps(tests))
