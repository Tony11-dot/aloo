import json, random
random.seed(204101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
TEXT = LETTERS + "     "          # letters and spaces (spaces weighted a little)

def rand_text(n, alphabet=TEXT):
    return "".join(random.choice(alphabet) for _ in range(n))

def with_letter(s):               # make sure the text holds a letter, so its output is never blank
    if any(c in LETTERS for c in s):
        return s
    return random.choice(LETTERS) + s

def runny(n):                      # text with long runs and repeated blocks, to exercise compression
    out = ""
    while len(out) < n:
        r = random.random()
        if r < 0.45:
            out += random.choice(LETTERS) * random.randint(1, 8)
        elif r < 0.8:
            block = rand_text(random.randint(2, 5))
            out += block * random.randint(1, 4)
        else:
            out += rand_text(random.randint(1, 4))
    return out[:n]

def valid_compressed():            # a well-formed compressed string (literals + n[p] groups)
    out = random.choice(LETTERS)   # a leading literal letter, so the decoded text is never blank
    for _ in range(random.randint(1, 6)):
        if random.random() < 0.5:
            out += rand_text(random.randint(1, 4))
        else:
            n = random.randint(0, 999)
            p = rand_text(random.randint(0, 5))
            out += "%d[%s]" % (n, p)
    return out

# ---- hand-written edge cases ---------------------------------------------
for t in [
    "C\naaaaaaaaaa\n", "C\nabcdf\n", "D\nabc6[d]xyz\n", "C\nabcabcabcxxxxxx\n",
    "C\nabababababxyz\n", "C\na\n", "C\nab\n", "C\na b c\n", "C\nhello world\n",
    "C\naaAAaa\n", "C\nxyzxyzxyz\n", "C\n" + "ab" * 50 + "\n",
    "D\n10[a]\n", "D\nz0[bye ]\n", "D\nq34[]\n", "D\n3[abc]6[x]\n", "D\n5[ab]xyz\n",
    "D\nhello\n", "D\n1[a]2[b]3[c]\n", "D\n100[z]\n", "D\n7[ab cd]\n",
    # invalid: mode line
    "c\naaaa\n", "X\nabc\n", "C g\naaaaaaaaaa\n", "D abc6[d]xyz\n",
    "CD\nabc\n", "\nabc\n", "C \nabc\n",
    # invalid: compress charset
    "C\nasdf6compress\n", "C\nabc!\n", "C\nhi[there]\n", "C\na1b2\n",
    # invalid: decode grammar
    "D\n2[3[ab]]\n", "D\nabc[def]\n", "D\n[abc]\n", "D\n5[ab\n", "D\n]\n",
    "D\n3[a]]\n", "D\n2[a!b]\n", "D\nabc6\n", "D\n12\n",
]:
    add(t)

# ---- generated cases ------------------------------------------------------
while len(tests) < 210:
    r = random.random()
    nl = "\n" if random.random() < 0.9 else ""     # sometimes no trailing newline (EOF ends the line)
    if r < 0.33:                                    # compress, runny text
        add("C\n" + with_letter(runny(random.randint(1, random.choice([15, 40, 120])))) + nl)
    elif r < 0.5:                                   # compress, plain random text
        add("C\n" + with_letter(rand_text(random.randint(1, random.choice([10, 30])))) + nl)
    elif r < 0.72:                                  # decode, well-formed
        add("D\n" + valid_compressed() + nl)
    elif r < 0.82:                                  # decode, stray bracket / bad content
        bad = random.choice([
            rand_text(random.randint(0, 3)) + "[" + rand_text(2) + "]",
            "%d[%s" % (random.randint(1, 9), rand_text(2)),
            rand_text(2) + "]",
            "%d[%d[%s]]" % (random.randint(1, 5), random.randint(1, 5), rand_text(2)),
            "%d[%s]" % (random.randint(1, 9), rand_text(2) + "7"),
            "%d" % random.randint(1, 99),
        ])
        add("D\n" + bad + nl)
    elif r < 0.9:                                   # invalid mode line
        add(random.choice(["c", "d", "E", "CC", "D x", "C 1", "1"]) + "\n" + rand_text(5) + nl)
    else:                                           # compress text with a forbidden character
        bad = rand_text(random.randint(2, 6)) + random.choice("0123456789[]!?.") + rand_text(random.randint(0, 4))
        add("C\n" + bad + nl)

print(json.dumps(tests))
