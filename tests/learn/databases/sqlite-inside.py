assert two_sellers("BEGIN") == "database is locked" and two_sellers("BEGIN IMMEDIATE") == "worked"
