# PostgreSQL

The open-source database that does nearly everything, and says exactly what it's doing.

Part of [Databases](../README.md), under "Relational databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#postgresql)

| Lesson | What it's about | Level |
|---|---|---|
| [PostgreSQL: what it is and how it's built](01-postgresql.mdx) | Its story, its processes, memory and files, what it's good at, and where it will annoy you. | Beginner |
| [Install and set up PostgreSQL](02-postgresql-setup.mdx) | Linux, macOS, Windows, Docker and the cloud. The first user, the first database, the ten settings that matter, and what to do when it won't let you in. | Beginner |
| [Schemas, types and views](03-postgresql-objects.mdx) | What lives inside a PostgreSQL database. Schemas, rich types such as ranges and JSON, sequences, views and materialized views. | Intermediate |
| [Writing queries in PostgreSQL](04-postgresql-queries.mdx) | From INSERT to recursive queries. Upserts, MERGE, joins, grouping, windows, CTEs, paging and loading files, each with its real output. | Intermediate |
| [PL/pgSQL: functions, procedures and triggers](05-postgresql-plpgsql.mdx) | Programs inside the database. Variables, conditions, loops, errors, triggers, and an audit log you can copy. | Intermediate |
| [Indexes in PostgreSQL](06-postgresql-indexes.mdx) | Every kind of index PostgreSQL has, the important ones on real data, plus the four tricks that matter most: several columns, partial, covering, and on an expression. | Intermediate |
| [Transactions, MVCC and VACUUM](07-postgresql-transactions.mdx) | Watch PostgreSQL keep old versions of a row, see who cleans them up, and learn why one forgotten transaction can fill a disk. | Advanced |
| [Making PostgreSQL fast](08-postgresql-performance.mdx) | Find the query that costs the most, read its plan, fix it, and measure. With real numbers for connections, commits and prepared statements. | Advanced |
| [Replication, failover and scaling](09-postgresql-replication.mdx) | Build a replica in five minutes, read your own writes from it, switch over when the primary dies, and copy single tables with logical replication. | Advanced |
| [Securing PostgreSQL](10-postgresql-security.mdx) | Roles with only the rights they need, encryption, row-level security, an injection attack that works and its cure, and a checklist. | Intermediate |
| [Backup and recovery in PostgreSQL](11-postgresql-backup.mdx) | Dump, base backup, incremental backup, and point-in-time recovery to the second before the mistake. Played through on a real server. | Intermediate |
| [Running PostgreSQL day by day](12-postgresql-operations.mdx) | What to watch, what to do every week, how to upgrade, and twelve problems with their first three steps. | Intermediate |
| [Using PostgreSQL from your app and in the cloud](13-postgresql-apps.mdx) | Drivers and pools for Python, Node.js, Go, Java and .NET, ORMs, Docker, Kubernetes, Terraform, managed services, and the tools worth installing. | Intermediate |
| [PostgreSQL command reference](14-postgresql-commands.mdx) | Every important command with its form, an example, what comes back, the usual error and a piece of advice. Made for looking things up. | Beginner |
| [Project: a hotel that never double-books](15-postgresql-project.mdx) | From the problem to a working booking system. Schema, 100,000 bookings, a race between two guests, search in a millisecond, and a small Python program around it. | Intermediate |
| [PostgreSQL interview questions](16-postgresql-interview.mdx) | Thirty questions from beginner to architect, with short answers, five queries to write, and four situations to think through. | Advanced |

Examples were run on: PostgreSQL 19.0, psycopg 3, node-postgres 8.
