assert db.execute("PRAGMA foreign_keys").fetchone() == (1,) and db.execute("PRAGMA busy_timeout").fetchone() == (5000,)
