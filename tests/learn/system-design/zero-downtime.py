assert not canary_is_worse(995, 5, 99, 1) and canary_is_worse(99500, 500, 9900, 100) and not canary_is_worse(1, 1, 0, 0)
expand(); save(5, "Asha"); db.execute("UPDATE users SET name='x' WHERE id=5"); assert backfill() == 3
assert db.execute("SELECT full_name FROM users WHERE id=5").fetchone()[0] == "Asha" and db.execute("SELECT count(*) FROM users WHERE full_name IS NULL").fetchone()[0] == 0 and backfill() == 3
