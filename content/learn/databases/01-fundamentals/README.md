# Fundamentals

What a database is, how data is shaped in it, and what happens when you ask it something.

Part of [Databases](../README.md), under "How databases work". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#fundamentals)

| Lesson | What it's about | Level |
|---|---|---|
| [What a database is](01-what-is-a-database.mdx) | Why a spreadsheet stops being enough, and what the words database, DBMS, server and schema really mean. | Beginner |
| [Your first database in ten minutes](02-first-database.mdx) | Create a table, fill it, ask questions, change it and break it. On your own computer, without installing a server. | Beginner |
| [Tables, keys and rules](03-tables-and-keys.mdx) | Rows and columns, primary and foreign keys, natural and surrogate ones, and constraints that stop wrong data at the door. | Beginner |
| [Relationships](04-relationships.mdx) | One to one, one to many, many to many. How to build each with keys, and what happens when a parent is deleted. | Beginner |
| [Kinds of databases](05-kinds-of-databases.mdx) | Structured or not, SQL or NoSQL, and ten families with what each one is really good at. | Beginner |
| [What happens to a query](06-how-a-query-runs.mdx) | Follow one SELECT through the parser, the planner, the executor and the storage engine, and read your first execution plan. | Intermediate |
| [ACID, BASE, CAP and PACELC](07-acid-and-base.mdx) | Four short words that describe what a database promises when things go wrong, and how to read them without falling for marketing. | Intermediate |
| [OLTP and OLAP: rows or columns](08-oltp-and-olap.mdx) | Selling one coffee and analysing five years of coffee are different jobs. Five million rows measured on both kinds of storage. | Intermediate |

Examples were run on: SQLite 3.55, PostgreSQL 19.0, MySQL 9.7.4, DuckDB 2.0.1.

Related lessons in other courses: [sql or nosql](https://handbook.shivapittala.com/learn/system-design/sql-or-nosql), [consistency models](https://handbook.shivapittala.com/learn/system-design/consistency-models), [cap and pacelc](https://handbook.shivapittala.com/learn/system-design/cap-and-pacelc).
