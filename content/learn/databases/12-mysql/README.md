# MySQL

The database behind much of the web. InnoDB, replication, and its own ideas about SQL.

Part of [Databases](../README.md), under "Relational databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#mysql)

| Lesson | What it's about | Level |
|---|---|---|
| [MySQL: what it is and how it's built](01-mysql.mdx) | Why half the web runs on it, its layers and storage engines, the new version numbers, and what it's good and bad at. | Beginner |
| [Install and set up MySQL](02-mysql-setup.mdx) | Every system and Docker, the first user, the few settings that matter, and the login errors everyone meets. | Beginner |
| [Writing queries in MySQL](03-mysql-queries.mdx) | What's different from other databases. Upserts, JSON, windows, generated columns, and seven surprises, each one tried out. | Intermediate |
| [Procedures, functions, triggers and events in MySQL](04-mysql-procedures.mdx) | Programs inside MySQL, with variables, loops, cursors, error handlers and a scheduler that comes built in. | Intermediate |
| [InnoDB: storage and indexes](05-mysql-innodb.mdx) | In MySQL the table is an index. What that means for your primary key, and which indexes there are, measured on a million rows. | Advanced |
| [Transactions and locks in MySQL](06-mysql-transactions.mdx) | Repeatable read that surprises, gap locks, deadlocks you can read, and the undo log that grows while you're at lunch. | Advanced |
| [Making MySQL fast](07-mysql-performance.mdx) | The slow log, the sys schema, reading a plan, and the short list of settings and habits that change something. | Advanced |
| [MySQL replication and high availability](08-mysql-replication.mdx) | Two servers with GTIDs, tried out step by step. Then semi-sync, InnoDB Cluster with automatic failover, reading from replicas, and growing further. | Advanced |
| [Securing MySQL](09-mysql-security.mdx) | Accounts, roles, encryption on the way and on disk, auditing, and a checklist you can go through in half an hour. | Intermediate |
| [Backup and recovery in MySQL](10-mysql-backup.mdx) | mysqldump, MySQL Shell, XtraBackup and the clone plugin, and how the binary log brings you back to the moment before the mistake. | Intermediate |
| [Running MySQL, in the app and in the cloud](11-mysql-operations.mdx) | What to watch, upgrades, common failures, drivers for five languages, Kubernetes, managed services, and the tools people really use. | Intermediate |
| [MySQL command reference](12-mysql-commands.mdx) | The commands you look up again and again, with form, example, what they return, what goes wrong, and what they lock. | Beginner |
| [MySQL: project and interview questions](13-mysql-interview.mdx) | A stock system that survives a rush of buyers, tested with 40 at once, then the questions people really ask about MySQL. | Advanced |

Examples were run on: MySQL 9.7.4.
