import json, random, string
random.seed(1402)
LOW = string.ascii_lowercase
def fmt(s): return f"{len(s)}\n{' '.join(s)}"
def word(L): return ''.join(random.choice(LOW) for _ in range(L))
tests = [fmt("hello__c_world"), fmt("__ab___cde_"), fmt("___"), fmt("_"), fmt("a"), fmt("abc"), fmt("_abc"),
         fmt("abc_"), fmt("_abc_"), fmt("abcd_ab"), fmt("ab_abcd"), fmt("a_b_c_d"), fmt("a__b"), fmt("ab_cd"),
         fmt("abcde_fgh_ij"), fmt("ij_fgh_abcde"), fmt("x" * 2000), fmt("_" * 2000), fmt("_" * 1999 + "q"),
         fmt("q" + "_" * 1999), fmt("ab_" * 666 + "ab"), fmt("_" + "z" * 1998 + "_"), fmt("a" * 999 + "_" + "b" * 1000),
         fmt("a" * 1000 + "_" + "b" * 999), fmt("the_quick_brown_fox"), fmt("jumps__over___the_lazy_dog_")]
def sample():
    r = random.random()
    maxw = random.choice([3, 8, 15, 40])
    words = [word(random.randint(1, maxw)) for _ in range(random.randint(1, 12 if r < 0.85 else 60))]
    seps = [random.choice(['_', '_', '__', '___', '_' * random.randint(1, 8)]) for _ in words]
    s = random.choice(['', '', '_', '___'])
    for i, w in enumerate(words):
        s += w
        if i + 1 < len(words):
            s += seps[i]
    s += random.choice(['', '', '_', '__'])
    k = random.random()
    if k < 0.15:   # make the first word the unique longest
        s = word(max(len(w) for w in words) + random.randint(1, 3)) + '_' + s
    elif k < 0.3:  # make the last word the unique longest (no trailing '_')
        s = s + ('' if s.endswith('_') else '_') + word(max(len(w) for w in words) + random.randint(1, 3))
    return s
while len(tests) < 200:
    s = sample()
    if len(s) > 2000:
        continue
    t = fmt(s)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
