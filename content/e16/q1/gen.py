import json, random
random.seed(1601)
MAX_TENTHS = 100000  # 10000 shekels
def show(tenths, style=None):
    whole, frac = divmod(tenths, 10)
    style = style if style is not None else random.choice([0, 1, 1, 2])
    if style == 0 and frac == 0:
        return str(whole)
    if style == 2:
        return f"{whole}.{frac}0"
    return f"{whole}.{frac}"
def truncation_breaks(tenths):
    return int(float(f"{tenths // 10}.{tenths % 10}") * 100) != tenths * 10
tests = ["0", "0.1", "0.2", "0.3", "0.4", "0.5", "0.6", "0.9", "1", "1.5", "2.3", "4.1", "4.6", "8.7", "16.4",
         "3.8", "9.9", "388.8", "10000", "10000.00", "9999.9", "9999.90", "0.10", "2.30", "12", "12.0", "100.00",
         "199.9", "47.6", "1.1", "0.7", "250", "8.8", "88.8", "888.8", "8888.8", "5.1", "10.2", "17.9", "76.4"]
breaking = [t for t in range(MAX_TENTHS + 1) if truncation_breaks(t)]
while len(tests) < 200:
    k = random.random()
    if k < 0.3:   # amounts where truncating amount * 100 gives the wrong number of agorot
        tenths = random.choice(breaking)
    elif k < 0.55:
        tenths = random.randint(0, 100)
    elif k < 0.8:
        tenths = random.randint(100, 10000)
    else:
        tenths = random.randint(10000, MAX_TENTHS)
    s = show(tenths)
    if s not in tests:
        tests.append(s)
for s in tests:
    v = round(float(s) * 10)
    assert 0 <= v <= MAX_TENTHS and abs(float(s) * 10 - v) < 1e-6 and (('.' not in s) or len(s.split('.')[1]) <= 2)
print(json.dumps(tests))
