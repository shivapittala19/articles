s = [Server(n) for n in "abcde"]
s = [Server(n) for n in "abcde"]; assert not elect(s[0], [s[1]], 5); assert elect(s[0], [s[1], s[2]], 5) and s[0].term == 2
assert not s[1].ask_vote(2, "e", (0, 0)) and s[3].ask_vote(2, "e", (0, 0))
for x in s[:3]: x.log = [(2, "x=1")]
assert not elect(s[4], [s[0], s[1], s[2], s[3]], 5) and elect(s[1], [s[0], s[3]], 5)
