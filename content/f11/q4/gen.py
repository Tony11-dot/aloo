import json, random
random.seed(110401)
def fmt(s): return f"{len(s)}\n{s}"
tests = [fmt(x) for x in ["235", "122", "721", "11", "5", "5167", "2", "1", "3", "23", "37", "73", "2323", "3737", "23232323", "2357", "235723", "9", "97", "79",
  "113", "131", "199", "991", "222", "233", "2337", "5353", "23537", "1111", "777", "29", "292929", "2929", "311", "53", "5323", "2373"]]
tests = list(dict.fromkeys(tests))
P = ["2", "3", "5", "7", "23", "29", "37", "53", "59", "73", "79", "97", "13", "17", "31", "41", "43", "47", "61", "67", "71", "83", "89", "103", "107", "109", "127", "137", "139", "149", "157", "163", "173", "179", "193", "197", "257", "263", "283", "293", "307", "347", "359", "367", "379", "389", "397", "409", "419", "421", "431", "439", "443", "457", "461", "463", "467", "479", "487", "491", "499"]
P = [p for p in P if "0" not in p]
while len(tests) < 210:
    r = random.random()
    maxlen = random.choice([4, 6, 8, 10, 14, 18, 22])
    if r < 0.6:
        s = ""
        pool = [p for p in P if random.random() < 0.5] or P
        while len(s) < maxlen:
            s += random.choice(pool)
        if random.random() < 0.15: s = s[:random.randint(1, len(s))]
    elif r < 0.92:
        s = ''.join(random.choice("2357") for _ in range(random.randint(1, maxlen)))
    else:
        s = ''.join(random.choice("123456789") for _ in range(random.randint(1, maxlen)))
    s = s[:24]
    t = fmt(s)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
