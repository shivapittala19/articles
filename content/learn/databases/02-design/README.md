# Design and modelling

From a conversation with the shop owner to tables that stay correct for years.

Part of [Databases](../README.md), under "How databases work". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#design)

| Lesson | What it's about | Level |
|---|---|---|
| [From a conversation to a diagram](01-er-diagrams.mdx) | Listen to how people describe their work, find the things and their connections, and draw an entity relationship diagram that everyone can check. | Beginner |
| [Normalization](02-normalization.mdx) | Every fact in one place. First to third normal form and beyond, step by step on one messy table, with a program that finds the keys for you. | Intermediate |
| [Denormalization](03-denormalization.mdx) | When storing something twice is the right decision, five ways to do it, and how to keep the copies honest. | Intermediate |
| [Choosing data types](04-data-types.mdx) | Money, time, text, ids, lists and yes or no. The type that fits, in PostgreSQL, MySQL, SQL Server, Oracle and SQLite, and the mistakes that cost the most. | Beginner |
| [Patterns for real schemas](05-schema-patterns.mdx) | History, soft deletes, trees, tags, flexible fields, and one of several: the problems every app meets, each with a tested solution. | Intermediate |

Examples were run on: PostgreSQL 19.0, MySQL 9.7.4.

Related lessons in other courses: [data modelling](https://handbook.shivapittala.com/learn/system-design/data-modelling), [multi tenancy](https://handbook.shivapittala.com/learn/system-design/multi-tenancy), [zero downtime](https://handbook.shivapittala.com/learn/system-design/zero-downtime).
