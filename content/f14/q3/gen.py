import json, random
random.seed(140301)
def fmt(words): return f"{sum(len(w) + 1 for w in words)}\n{' '.join(words)}"
def word(L=None):
    L = L or random.choice([1, 1, 2, 3, 4, 5, 7, 10, 12])
    return ''.join(random.choice('abcdefghijklmnopqrstuvwxyzABCXYZ') for _ in range(L))
tests = [fmt(["open", "minds", "lead", "to", "idea"]), fmt(["a"]), fmt(["ab"]), fmt(["a", "b"]), fmt(["ab", "cd"]), fmt(["a", "bb", "ccc"]),
  fmt(["abc", "d", "ef"]), fmt(["x"] * 5), fmt(["hello", "world"]), fmt(["a", "b", "c", "d", "e", "f", "g", "h"]), fmt(["abcdefghijkl"]),
  fmt(["abcdefghijkl", "z"]), fmt(["z", "abcdefghijkl"]), fmt(["AbC", "dEf"]), fmt([chr(97 + i) * (i % 5 + 1) for i in range(26)][:30])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    k = random.choice([1, 2, 3, 4, 5, 6, 8, 12, 20, 30])
    t = fmt([word() for _ in range(k)])
    if t not in tests: tests.append(t)
print(json.dumps(tests))
