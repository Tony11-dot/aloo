import json, random
random.seed(102001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(n, v): return str(n) + "\n" + " ".join(map(str, v))
add("1\n5"); add("1\n-1000"); add("2\n1 2 3 4"); add("3\n1 2 3 4 5 6 7 8 9"); add(fmt(4, range(1, 17))); add(fmt(5, range(1, 26))); add(fmt(2, [0, 0, 0, 0])); add(fmt(3, [7] * 9))
add(fmt(30, range(1, 901))); add(fmt(29, range(1, 842))); add(fmt(6, range(1, 37))); add(fmt(7, range(1, 50)))
while len(tests) < 200:
    n = random.choice([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30])
    hi = random.choice([1, 9, 1000])
    add(fmt(n, [random.randint(-hi, hi) for _ in range(n * n)]))

print(json.dumps(tests))
