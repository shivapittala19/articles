d = Database(); d.commit({"a": 1}); d.commit({"b": 2}); d.checkpoint(); d.commit({"a": 5})
assert Database(d.disk).memory == {"a": 5, "b": 2}
d.disk["log"].append('{"b": 9'); assert Database(d.disk).memory == {"a": 5, "b": 2}
