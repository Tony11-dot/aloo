import json, random
random.seed(20301)
tests = ["123 12", "121212 12", "11 111", "122112 122", "1 1", "5 5", "5 6", "12 21", "12 12", "12 1", "1 12", "111 1", "111 11", "111 111",
  "1001 1100", "1001 1010", "101 10", "101 110", "101 11", "1010 10", "1000 1", "1000 10", "1000 100", "1000 1000", "2147483647 7", "2147483647 12",
  "2147483647 2147483647", "2147483647 7463847412", "1999999999 91", "1000000000 10", "1000000000 1000000000", "9876543210 1234567890" ,
  "1234567890 9876543210", "2000000000 20", "1212121212 12", "1122334455 2211", "1112 211", "1121 211", "2111 211", "7 77", "77 7", "70707 77", "70707 70"]
tests = [t for t in tests if all(int(x) <= 2147483647 for x in t.split())]
def digits_of(x): return str(x)
while len(tests) < 210:
    r = random.random()
    alpha = random.choice(["12", "123", "01", "0123456789", "12", "1234567", "102"])
    length = random.choice([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10])
    num = "".join(random.choice(alpha) for _ in range(length))
    if num[0] == "0": num = random.choice("123456789") + num[1:]
    if int(num) > 2147483647: num = num[:9]
    if r < 0.88 and len(num) >= 1:
        l = random.randint(1, len(num)); st = random.randint(0, len(num) - l)
        ds = list(num[st:st + l]); random.shuffle(ds)
        if ds[0] == "0":
            nz = [k for k, c in enumerate(ds) if c != "0"]
            if not nz: ds[0] = "1"
            else: ds[0], ds[nz[0]] = ds[nz[0]], ds[0]
        pat = "".join(ds)
    else:
        l = random.randint(1, 5)
        pat = random.choice("123456789") + "".join(random.choice(alpha) for _ in range(l - 1))
    if int(pat) > 2147483647: pat = pat[:9]
    t = f"{int(num)} {int(pat)}"
    if t not in tests: tests.append(t)
print(json.dumps(tests))
