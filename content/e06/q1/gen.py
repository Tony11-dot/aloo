import json, random
random.seed(2601)
N, W = 10**6, 10**4
def fmt(a, b): return f"{a} {b}"
def is_prime(x):
    if x < 2: return False
    d = 2
    while d * d <= x:
        if x % d == 0: return False
        d += 1
    return True
tests = [fmt(10, 20), fmt(1, 30), fmt(24, 28), fmt(1, 1), fmt(2, 2), fmt(1, 2), fmt(3, 3), fmt(4, 4), fmt(9, 9),
         fmt(25, 25), fmt(49, 49), fmt(121, 121), fmt(961, 961), fmt(1, 10), fmt(1, 100), fmt(1, 10001), fmt(2, 10002),
         fmt(999983, 999983), fmt(N, N), fmt(N - W, N), fmt(990000, 999983), fmt(1327, 1361), fmt(1328, 1360),
         fmt(997, 1009), fmt(998, 1008), fmt(8, 10), fmt(14, 16), fmt(89, 97), fmt(90, 96), fmt(1, 4), fmt(5, 7),
         fmt(994009, 994009), fmt(994009 - 50, 994009), fmt(10000, 20000), fmt(500000, 510000), fmt(370261, 370373)]
primes_small = [p for p in range(2, 1000) if is_prime(p)]
while len(tests) < 200:
    r = random.random()
    if r < 0.3:      # short ranges somewhere
        a = random.randint(1, N); b = min(N, a + random.randint(0, 40))
    elif r < 0.5:    # ranges that start at 1 or 2
        a = random.choice([1, 1, 2]); b = random.randint(a, min(N, a + W))
    elif r < 0.65:   # ranges that end exactly at a prime
        b = random.randint(2, N)
        while not is_prime(b): b -= 1
        a = max(1, b - random.randint(0, 300))
    elif r < 0.8:    # ranges around the square of a prime
        p = random.choice(primes_small); s = p * p
        a = max(1, s - random.randint(0, 30)); b = min(N, s + random.randint(0, 30))
    else:            # long ranges
        a = random.randint(1, N - W); b = a + random.randint(W // 2, W)
    t = fmt(a, b)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
