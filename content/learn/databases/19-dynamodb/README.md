# DynamoDB

Amazon's database without servers. Any size, always the same speed, if you know your questions beforehand.

Part of [Databases](../README.md), under "Key-value databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#dynamodb)

| Lesson | What it's about |
|---|---|
| [DynamoDB](01-dynamodb.mdx) | A database without servers, without versions, without a maintenance window. In exchange you have to know your questions beforehand. |
| [Writing and reading items](02-dynamodb-items.mdx) | Put, get, update, delete, with conditions. The odd language of expressions explained once and for all. |
| [Query and Scan](03-dynamodb-query.mdx) | Reading many items: by key, by range, page by page. And why a filter doesn't make anything quicker or cheaper. |
| [Indexes: asking by something else](04-dynamodb-indexes.mdx) | Global and local indexes, sparse ones, keys of several attributes, and the new search by similarity. |
| [Modelling: questions first](05-dynamodb-modelling.mdx) | From a list of questions to keys. One table for everything, or several? With a complete example, and the patterns that come back again and again. |
| [Capacity, cost and hot keys](06-dynamodb-capacity.mdx) | What a request costs, on-demand or planned, why it's throttled although there's plenty left, and how to spread a busy key. |
| [Transactions, streams and unique values](07-dynamodb-transactions.mdx) | Several items together or not at all, reacting to changes, and a guard against doing something twice. |
| [Security, backup, regions and monitoring](08-dynamodb-operations.mdx) | There's no server to look after. But rights, backups, alarms and bills are still yours. |
| [Project, commands and interview](09-dynamodb-project.mdx) | A URL shortener with counters and limits, start to finish. Then all operations on one page, and the usual questions. |

Examples were run on: moto 5.2, an imitation of the service.

This database can't be run here. The examples follow the official documentation and weren't executed.

Related lessons in other courses: [nosql databases](https://handbook.shivapittala.com/learn/cloud/nosql-databases), [hot partitions](https://handbook.shivapittala.com/learn/system-design/hot-partitions), [consistent hashing](https://handbook.shivapittala.com/learn/system-design/consistent-hashing).
