t = Trie()
for w in ["card", "cat", "dog"]: t.insert(w)
assert t.search("card") and not t.search("car") and t.starts_with("car") and not t.starts_with("cow")
assert match(t.root, "c.t") and match(t.root, "...") and not match(t.root, "c.") and not match(t.root, "....."), "wildcards"
