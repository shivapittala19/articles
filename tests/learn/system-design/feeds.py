f = Feeds(star_from=3); [f.follow(x, "star") for x in "abc"]; f.follow("a", "bob"); f.follow("b", "bob")
f.post("bob", 1, "b1"); f.post("star", 2, "s1"); f.post("bob", 3, "b2"); assert f.writes == 4 and f.read("a") == ["b2", "s1", "b1"] and f.read("c") == ["s1"] and f.read("a", hidden={"s1"}, count=1) == ["b2"]
