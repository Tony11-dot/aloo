import json, random
random.seed(1501)
LIMIT = 10**9
def isprime(m):
    if m < 2:
        return False
    d = 2
    while d * d <= m:
        if m % d == 0:
            return False
        d += 1
    return True
def rand_prime(lo, hi):
    while True:
        p = random.randint(lo, hi)
        if isprime(p):
            return p
tests = [2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 25, 30, 49, 97, 100, 121, 1024, 2 ** 29, 3 ** 18, 5 ** 12, 7 ** 10,
         10 ** 9, 999999937, 999999929, 31607 * 31607, 31607 * 31601, 2 * 499999993, 3 * 333333331,
         2 * 3 * 5 * 7 * 11 * 13 * 17 * 19 * 23, 999999999, 735134400, 2 * 31607, 46349 * 21569, 65536 * 15259]
tests = [t for t in tests if 2 <= t <= LIMIT]
while len(tests) < 200:
    k = random.random()
    if k < 0.2:    # a large prime (the leftover after the loop is the whole number)
        v = rand_prime(2, random.choice([100, 10 ** 5, LIMIT]))
    elif k < 0.4:  # product of two primes, one of them large
        p = rand_prime(2, 1000)
        v = p * rand_prime(2, LIMIT // p)
    elif k < 0.55: # prime powers and squares of primes
        p = rand_prime(2, random.choice([10, 100, 31622]))
        v = p
        while v * p <= LIMIT and random.random() < 0.8:
            v *= p
    elif k < 0.75: # many small factors with repetitions
        v = 1
        while True:
            p = random.choice([2, 2, 2, 3, 3, 5, 7, 11, 13])
            if v * p > LIMIT or (v > 1 and random.random() < 0.12):
                break
            v *= p
    else:
        v = random.randint(2, random.choice([1000, 10 ** 6, LIMIT]))
    if 2 <= v <= LIMIT and v not in tests:
        tests.append(v)
print(json.dumps([str(t) for t in tests]))
