import json, random
random.seed(204102)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def make(n, city_pool):
    cities = [random.choice(city_pool) for _ in range(n)]
    ids = random.sample(range(1, 100000), n)          # distinct package ids
    return f"{n}\n" + " ".join(map(str, cities)) + "\n" + " ".join(map(str, ids)) + "\n"

for t in [
    "7\n3 1 3 2 1 3 2\n101 102 103 104 105 106 107\n",
    "5\n4 4 4 4 4\n50 20 30 10 40\n",
    "3\n8 2 5\n11 22 33\n",
    "1\n9\n42\n",                                       # single package
    "2\n7 7\n5 9\n",                                    # one city, two packages
    "2\n7 8\n5 9\n",                                    # two cities, one each
    "6\n1 2 1 2 1 2\n60 61 62 63 64 65\n",             # strict interleave
    "4\n100 100 100 100\n9 8 7 6\n",                   # all same, descending ids
    "5\n5 4 3 2 1\n10 20 30 40 50\n",                  # all distinct, descending cities
    "8\n2 2 3 2 3 3 2 3\n1 2 3 4 5 6 7 8\n",           # two cities, uneven
]:
    add(t)

kinds = ['tiny'] * 6 + ['few_cities'] * 6 + ['many_cities'] * 4 + ['one_city'] * 2 + ['all_distinct'] * 3 + ['big'] * 3
while len(tests) < 200:
    k = random.choice(kinds)
    if k == 'tiny':
        add(make(random.randint(1, 6), random.sample(range(1, 20), random.randint(1, 4))))
    elif k == 'few_cities':
        add(make(random.randint(5, 40), random.sample(range(1, 50), random.randint(2, 5))))
    elif k == 'many_cities':
        add(make(random.randint(20, 80), random.sample(range(1, 200), random.randint(8, 20))))
    elif k == 'one_city':
        add(make(random.randint(1, 30), [random.randint(1, 1000)]))
    elif k == 'all_distinct':
        n = random.randint(1, 30)
        add(make(n, random.sample(range(1, 1000), n)))   # pool >= n, so all cities differ
    else:
        add(make(random.randint(200, 1500), random.sample(range(1, 400), random.randint(3, 30))))

print(json.dumps(tests))
