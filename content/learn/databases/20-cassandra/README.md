# Cassandra

Many equal servers without a leader. It keeps writing when some of them fail, and grows by adding more.

Part of [Databases](../README.md), under "Wide-column databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#cassandra)

| Lesson | What it's about |
|---|---|
| [Cassandra](01-cassandra.mdx) | Many equal servers, no leader, always open for writing. What you get for that, what you pay, and for whom it's made. |
| [Setting up Cassandra](02-cassandra-setup.mdx) | A cluster of three on your computer, the shell, the files that matter, and the first table. |
| [Modelling: one table for each question](03-cassandra-modelling.mdx) | Partition key, clustering columns, and the calculation that tells you whether a partition gets too large. |
| [CQL: the language](04-cassandra-cql.mdx) | Like SQL, but with sharp edges. Every command, what's not allowed and why, conditions, batches, and the new indexes. |
| [Inside: writing, reading, tidying up](05-cassandra-storage.mdx) | Commit log, memtable, SSTable, compaction and the famous tombstones. What happens on the disk, and how you notice it. |
| [Consistency: how many have to agree?](06-cassandra-consistency.mdx) | ONE, QUORUM, LOCAL_QUORUM. When you read your own write, who wins when two write, and how copies that have drifted apart find each other again. |
| [Running a cluster](07-cassandra-operations.mdx) | Growing, replacing, saving, securing, and the numbers that tell you early. The part nobody mentions when recommending Cassandra. |
| [Project, drivers and interview](08-cassandra-project.mdx) | A chat with rooms, months and unread marks in Python, the settings of the driver that matter, and the usual questions. |

This database can't be run here. The examples follow the official documentation and weren't executed.

Related lessons in other courses: [consistent hashing](https://handbook.shivapittala.com/learn/system-design/consistent-hashing), [quorums](https://handbook.shivapittala.com/learn/system-design/quorums), [eventual consistency](https://handbook.shivapittala.com/learn/system-design/eventual-consistency).
