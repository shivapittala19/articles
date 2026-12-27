t = Table(); a = t.begin(); t.write(a, "x", 500); t.commit(a)
rep, pay = t.begin(), t.begin(); t.write(pay, "x", 300)
assert t.read(rep, "x") == 500 and t.read(pay, "x") == 300; t.commit(pay)
new = t.begin(); assert t.read(rep, "x") == 500 and t.read(new, "x") == 300
t.vacuum(rep); assert len(t.versions) == 2; t.vacuum(new); assert len(t.versions) == 1 and t.read(new, "x") == 300
