# Inside the engine

Trees, logs, locks and plans. Knowing them turns guessing into understanding.

Part of [Databases](../README.md), under "How databases work". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#inside)

| Lesson | What it's about | Level |
|---|---|---|
| [B-trees and B+ trees](01-b-trees.mdx) | The structure under nearly every index. How it stays flat, what happens when a page is full, and why random keys cost you. | Advanced |
| [Hashing in databases](02-hashing.mdx) | Finding a thing in one step, growing without moving everything, and the three places where your database uses hashes every day. | Advanced |
| [The write-ahead log](03-write-ahead-log.mdx) | What's really in the log, how recovery works step by step, and why the same log also gives you replicas, backups and change streams. | Advanced |
| [How databases join](04-join-algorithms.mdx) | Nested loops, hash joins and merge joins, written in a few lines each, measured on a million rows, and how to see which one you got. | Advanced |
| [Inside the query planner](05-query-planner.mdx) | How a database guesses the number of rows, turns guesses into costs, and picks an order for your joins. And how to help when it guesses wrong. | Advanced |
| [Isolation levels, tested](06-isolation-levels.mdx) | Five classic conflicts, played out on PostgreSQL, MySQL and MariaDB at every level. The names are the same. The results aren't. | Advanced |
| [Locks and deadlocks](07-locks-and-deadlocks.mdx) | Who waits for whom, how to see it while it's happening, how a queue works in one line of SQL, and how to never have a deadlock on purpose. | Advanced |
| [Partitioning](08-partitioning.mdx) | Cut one huge table into pieces that still look like one table. When it helps, when it hurts, and how to throw away a month of data in 20 milliseconds. | Advanced |

Examples were run on: PostgreSQL 19.0, MySQL 9.7.4, MariaDB 10.11.

Related lessons in other courses: [inside a database](https://handbook.shivapittala.com/learn/system-design/inside-a-database), [indexes](https://handbook.shivapittala.com/learn/system-design/indexes), [transactions](https://handbook.shivapittala.com/learn/system-design/transactions), [mvcc](https://handbook.shivapittala.com/learn/system-design/mvcc), [connection pools](https://handbook.shivapittala.com/learn/system-design/connection-pools), [replication](https://handbook.shivapittala.com/learn/system-design/replication), [sharding](https://handbook.shivapittala.com/learn/system-design/sharding), [distributed transactions](https://handbook.shivapittala.com/learn/system-design/distributed-transactions).
