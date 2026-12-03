import json, random
random.seed(50201)
tests = ["hello__big_world", "___", "a", "_", "a_b_", "_a_", "__a", "a__", "ab", "a_b", "a_b_c", "_a_b_c_", "abc___def", "x_y_z_x_y_z", "z" * 2000,
  "_" * 2000, "a_" * 1000, "_a" * 1000, "_" + "b" * 1998 + "_"]
tests = [t for t in tests if 1 <= len(t) <= 2000]
while len(tests) < 210:
    n = random.choice([1, 2, 3, 5, 8, 12, 20, 40, 100, 300, 1500])
    p = random.choice([0.1, 0.25, 0.4, 0.5, 0.7, 0.9])
    s = "".join("_" if random.random() < p else random.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(n))
    if s not in tests: tests.append(s)
print(json.dumps(tests))
