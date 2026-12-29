# SQLite

A whole database in one file, without a server.

Part of [Databases](../README.md), under "Relational databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#sqlite)

| Lesson | What it's about | Level |
|---|---|---|
| [SQLite: a database in a file](01-sqlite.mdx) | What it is, how it's built, and when a library without a server beats every server. | Beginner |
| [SQL in SQLite](02-sqlite-use.mdx) | Its relaxed types and how to make them strict, upserts, JSON, dates, text search, and what it leaves out. | Intermediate |
| [Inside SQLite: files, locks and speed](03-sqlite-inside.mdx) | Pages and trees in one file, the two kinds of journal, why it says "database is locked", and how the same inserts become 600 times faster. | Advanced |
| [SQLite in production](04-sqlite-production.mdx) | The settings for a web app, backups while it's running, copies elsewhere with Litestream, security, and questions from interviews. | Intermediate |

Examples were run on: SQLite 3.55.
