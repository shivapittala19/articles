assert db.execute("SELECT count(*) FROM notes").fetchone() == (2,)
