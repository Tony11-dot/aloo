import json, random
random.seed(150401)
tests = [(100, 50), (106, 50), (75, 30), (2, 1), (2, 2), (3, 2), (3, 3), (4, 2), (4, 1), (49, 7), (49, 6), (53, 53), (53, 52), (1024, 2), (1024, 1),
  (81, 3), (81, 2), (97, 100), (79999, 79999), (79999, 100), (65536, 2), (59049, 3), (30030, 13), (30030, 11), (2 * 3 * 5 * 7 * 11 * 13 * 17, 17), (2 * 3 * 5 * 7 * 11 * 13 * 17, 16),
  (9973, 9973), (9973, 9972), (9409, 97), (9409, 96), (80000, 5), (80000, 4)]
primes = [p for p in range(2, 300) if all(p % q for q in range(2, int(p ** 0.5) + 1))]
tests = list(dict.fromkeys(tests))
def smooth():
    n = 1
    while True:
        p = random.choice(primes[:random.choice([3, 6, 12, 30, 60])])
        if n * p > 80000: break
        n *= p
    return max(n, 2)
while len(tests) < 210:
    r = random.random()
    if r < 0.4:
        n = smooth(); k = random.choice([max(p for p in primes if n % p == 0), max(1, max(p for p in primes if n % p == 0) - 1), random.randint(1, 300)])
    elif r < 0.6:
        n = random.randint(2, 80000); k = random.randint(1, 80000)
    elif r < 0.8:
        n = smooth() * random.choice(primes[30:]) if True else 0
        if n > 80000: continue
        k = random.choice([random.randint(2, 300), n])
    else:
        n = random.randint(2, 500); k = random.randint(1, 60)
    def truth(n, k):
        for p in primes + [10 ** 9]:
            while n % p == 0:
                if p > k: return False
                n //= p
            if n == 1: return True
            if p * p > n:
                return n <= k
        return False
    if truth(n, k) is False and sum(1 for t in tests if not truth(*t)) >= 40: continue
    if (n, k) not in tests: tests.append((n, k))
print(json.dumps([f"{n} {k}" for n, k in tests]))
