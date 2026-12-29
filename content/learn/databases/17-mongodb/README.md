# MongoDB

The best-known document database. Flexible documents, a powerful pipeline for questions, copies and shards built in.

Part of [Databases](../README.md), under "Document databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#mongodb)

| Lesson | What it's about |
|---|---|
| [MongoDB](01-mongodb.mdx) | Store a thing the way your program sees it: as one document with everything that belongs to it. What that makes easy, and what it makes hard. |
| [Setting up MongoDB](02-mongodb-setup.mdx) | A server on your computer in five minutes, the shell, the connection string piece by piece, and the first documents. |
| [Create, read, update, delete](03-mongodb-crud.mdx) | The everyday commands of MongoDB, each with a real result, and the traps that delete too much or change too little. |
| [Queries: finding exactly what you mean](04-mongodb-queries.mdx) | Comparisons, lists, nested fields, null, sorting and paging. With the questions that look right and find the wrong thing. |
| [Changing documents, deep inside](05-mongodb-updates.mdx) | All update operators, lists without reading them first, upsert, and how to do "check and change" in one step. |
| [Aggregation: the pipeline](06-mongodb-aggregation.mdx) | Filter, unpack, group, join, sort. How to turn a question into stations on a conveyor belt, step by step. |
| [Aggregation: the advanced part](07-mongodb-aggregation-advanced.mdx) | Running totals, several answers at once, trees, results that are stored, and the expressions that work on lists. |
| [Designing documents](08-mongodb-modelling.mdx) | Embed or refer? How to get from the pages of an app to good documents, with three questions and a complete example. |
| [Patterns, and what goes wrong](09-mongodb-patterns.mdx) | Buckets, subsets, computed values, versions: the proven solutions for documents. And the seven designs that hurt after a year. |
| [Validation: rules for documents](10-mongodb-validation.mdx) | Required fields, types, allowed values. How to introduce rules in a collection that's been without any for years. |
| [Indexes](11-mongodb-indexes.mdx) | Every kind of index in MongoDB, the rule for the order of the fields, and how to find out which ones you can throw away. |
| [Making MongoDB fast](12-mongodb-performance.mdx) | Read a query plan, find the slow ones, and know when it's the query, the design, or the memory. |
| [Transactions and consistency](13-mongodb-transactions.mdx) | One document is always all or nothing. When you need more, how transactions work, why they start again, and what read and write concern really promise. |
| [Inside MongoDB: WiredTiger](14-mongodb-inside.mdx) | Cache, journal, checkpoint, compression. What happens between your write and the disk, and what follows from it for you. |
| [Replica sets: when a server dies](15-mongodb-replication.mdx) | Three servers, one list of changes, one vote. What really happens in the ten seconds of a failure, measured, and what your program has to do for it. |
| [Sharding: more than one server can carry](16-mongodb-sharding.mdx) | Spread a collection over many servers. Everything depends on the shard key, so here are good and bad ones, tried on a cluster with three shards. |
| [Security](17-mongodb-security.mdx) | Login, roles, encryption, and the attack in which someone sends an object instead of a password. With a check on a server with access control. |
| [Running MongoDB: backup, monitoring, upgrades](18-mongodb-operations.mdx) | What to watch, how to get data back, how to go from version to version, and what to do in the ten situations that really occur. |
| [MongoDB in your program](19-mongodb-apps.mdx) | Python, Node and Go: one client, sensible time limits, transactions, reacting to changes, and whether you need an ODM. |
| [Search: words and meaning](20-mongodb-search.mdx) | From a simple text index to typo-tolerant search and vectors. What the server can do by itself, and what needs the search process mongot. |
| [MongoDB: all commands](21-mongodb-commands.mdx) | A reference to look things up: reading, writing, all operators, stages, administration, and the counterpart in SQL. |
| [Project: a shop with reviews](22-mongodb-project.mdx) | From the list of questions to running code: documents, rules, indexes, a pipeline for the front page, and a test with 200,000 products. |
| [MongoDB: interview preparation](23-mongodb-interview.mdx) | Forty questions with short answers, queries to write yourself, and design tasks with a solution you can argue about. |

Examples were run on: MongoDB 9.0.9, PyMongo 4.20.

This database can't be run here. The examples follow the official documentation and weren't executed.

Related lessons in other courses: [sql or nosql](https://handbook.shivapittala.com/learn/system-design/sql-or-nosql), [sharding](https://handbook.shivapittala.com/learn/system-design/sharding), [replication](https://handbook.shivapittala.com/learn/system-design/replication).
