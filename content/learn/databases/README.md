# Databases

From your first table to running a database for thousands of people. How databases work inside, then the well-known ones in depth, one after another. The examples were run on real servers wherever possible, and each page says on which version.

Read it at [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases). This file is made by `npm run readmes`.


## How databases work

Start here. These ideas are the same in every database.

### [Fundamentals](01-fundamentals/README.md)

What a database is, how data is shaped in it, and what happens when you ask it something.

- [What a database is](01-fundamentals/01-what-is-a-database.mdx)
- [Your first database in ten minutes](01-fundamentals/02-first-database.mdx)
- [Tables, keys and rules](01-fundamentals/03-tables-and-keys.mdx)
- [Relationships](01-fundamentals/04-relationships.mdx)
- [Kinds of databases](01-fundamentals/05-kinds-of-databases.mdx)
- [What happens to a query](01-fundamentals/06-how-a-query-runs.mdx)
- [ACID, BASE, CAP and PACELC](01-fundamentals/07-acid-and-base.mdx)
- [OLTP and OLAP: rows or columns](01-fundamentals/08-oltp-and-olap.mdx)

### [Design and modelling](02-design/README.md)

From a conversation with the shop owner to tables that stay correct for years.

- [From a conversation to a diagram](02-design/01-er-diagrams.mdx)
- [Normalization](02-design/02-normalization.mdx)
- [Denormalization](02-design/03-denormalization.mdx)
- [Choosing data types](02-design/04-data-types.mdx)
- [Patterns for real schemas](02-design/05-schema-patterns.mdx)

### [Inside the engine](03-inside/README.md)

Trees, logs, locks and plans. Knowing them turns guessing into understanding.

- [B-trees and B+ trees](03-inside/01-b-trees.mdx)
- [Hashing in databases](03-inside/02-hashing.mdx)
- [The write-ahead log](03-inside/03-write-ahead-log.mdx)
- [How databases join](03-inside/04-join-algorithms.mdx)
- [Inside the query planner](03-inside/05-query-planner.mdx)
- [Isolation levels, tested](03-inside/06-isolation-levels.mdx)
- [Locks and deadlocks](03-inside/07-locks-and-deadlocks.mdx)
- [Partitioning](03-inside/08-partitioning.mdx)

## Relational databases

Tables, rows and SQL. Pick the one you use, or read PostgreSQL first.

### [PostgreSQL](11-postgresql/README.md)

The open-source database that does nearly everything, and says exactly what it's doing.

- [PostgreSQL: what it is and how it's built](11-postgresql/01-postgresql.mdx)
- [Install and set up PostgreSQL](11-postgresql/02-postgresql-setup.mdx)
- [Schemas, types and views](11-postgresql/03-postgresql-objects.mdx)
- [Writing queries in PostgreSQL](11-postgresql/04-postgresql-queries.mdx)
- [PL/pgSQL: functions, procedures and triggers](11-postgresql/05-postgresql-plpgsql.mdx)
- [Indexes in PostgreSQL](11-postgresql/06-postgresql-indexes.mdx)
- [Transactions, MVCC and VACUUM](11-postgresql/07-postgresql-transactions.mdx)
- [Making PostgreSQL fast](11-postgresql/08-postgresql-performance.mdx)
- [Replication, failover and scaling](11-postgresql/09-postgresql-replication.mdx)
- [Securing PostgreSQL](11-postgresql/10-postgresql-security.mdx)
- [Backup and recovery in PostgreSQL](11-postgresql/11-postgresql-backup.mdx)
- [Running PostgreSQL day by day](11-postgresql/12-postgresql-operations.mdx)
- [Using PostgreSQL from your app and in the cloud](11-postgresql/13-postgresql-apps.mdx)
- [PostgreSQL command reference](11-postgresql/14-postgresql-commands.mdx)
- [Project: a hotel that never double-books](11-postgresql/15-postgresql-project.mdx)
- [PostgreSQL interview questions](11-postgresql/16-postgresql-interview.mdx)

### [MySQL](12-mysql/README.md)

The database behind much of the web. InnoDB, replication, and its own ideas about SQL.

- [MySQL: what it is and how it's built](12-mysql/01-mysql.mdx)
- [Install and set up MySQL](12-mysql/02-mysql-setup.mdx)
- [Writing queries in MySQL](12-mysql/03-mysql-queries.mdx)
- [Procedures, functions, triggers and events in MySQL](12-mysql/04-mysql-procedures.mdx)
- [InnoDB: storage and indexes](12-mysql/05-mysql-innodb.mdx)
- [Transactions and locks in MySQL](12-mysql/06-mysql-transactions.mdx)
- [Making MySQL fast](12-mysql/07-mysql-performance.mdx)
- [MySQL replication and high availability](12-mysql/08-mysql-replication.mdx)
- [Securing MySQL](12-mysql/09-mysql-security.mdx)
- [Backup and recovery in MySQL](12-mysql/10-mysql-backup.mdx)
- [Running MySQL, in the app and in the cloud](12-mysql/11-mysql-operations.mdx)
- [MySQL command reference](12-mysql/12-mysql-commands.mdx)
- [MySQL: project and interview questions](12-mysql/13-mysql-interview.mdx)

### [MariaDB](13-mariadb/README.md)

MySQL's sibling, which went its own way.

- [MariaDB: what it is, and how it left MySQL](13-mariadb/01-mariadb.mdx)
- [What MariaDB can do that MySQL can't](13-mariadb/02-mariadb-features.mdx)
- [Running MariaDB](13-mariadb/03-mariadb-operations.mdx)

### [SQLite](14-sqlite/README.md)

A whole database in one file, without a server.

- [SQLite: a database in a file](14-sqlite/01-sqlite.mdx)
- [SQL in SQLite](14-sqlite/02-sqlite-use.mdx)
- [Inside SQLite: files, locks and speed](14-sqlite/03-sqlite-inside.mdx)
- [SQLite in production](14-sqlite/04-sqlite-production.mdx)

### [Oracle Database](15-oracle/README.md)

The database of banks and airlines, and the language PL/SQL.

- [Oracle Database: what it is and how it's built](15-oracle/01-oracle.mdx)
- [Oracle's SQL](15-oracle/02-oracle-sql.mdx)
- [PL/SQL](15-oracle/03-oracle-plsql.mdx)
- [Indexes, transactions and tuning in Oracle](15-oracle/04-oracle-tuning.mdx)
- [Running Oracle: availability, backup, security, cloud](15-oracle/05-oracle-operations.mdx)

### [SQL Server](16-sql-server/README.md)

Microsoft's database, and the language T-SQL.

- [SQL Server: what it is and how it's built](16-sql-server/01-sql-server.mdx)
- [T-SQL](16-sql-server/02-sql-server-tsql.mdx)
- [Indexes, locks and tuning in SQL Server](16-sql-server/03-sql-server-tuning.mdx)
- [Running SQL Server: availability, backup, security, Azure](16-sql-server/04-sql-server-operations.mdx)

## Document databases

What belongs together is stored together.

### [MongoDB](17-mongodb/README.md)

The best-known document database. Flexible documents, a powerful pipeline for questions, copies and shards built in.

- [MongoDB](17-mongodb/01-mongodb.mdx)
- [Setting up MongoDB](17-mongodb/02-mongodb-setup.mdx)
- [Create, read, update, delete](17-mongodb/03-mongodb-crud.mdx)
- [Queries: finding exactly what you mean](17-mongodb/04-mongodb-queries.mdx)
- [Changing documents, deep inside](17-mongodb/05-mongodb-updates.mdx)
- [Aggregation: the pipeline](17-mongodb/06-mongodb-aggregation.mdx)
- [Aggregation: the advanced part](17-mongodb/07-mongodb-aggregation-advanced.mdx)
- [Designing documents](17-mongodb/08-mongodb-modelling.mdx)
- [Patterns, and what goes wrong](17-mongodb/09-mongodb-patterns.mdx)
- [Validation: rules for documents](17-mongodb/10-mongodb-validation.mdx)
- [Indexes](17-mongodb/11-mongodb-indexes.mdx)
- [Making MongoDB fast](17-mongodb/12-mongodb-performance.mdx)
- [Transactions and consistency](17-mongodb/13-mongodb-transactions.mdx)
- [Inside MongoDB: WiredTiger](17-mongodb/14-mongodb-inside.mdx)
- [Replica sets: when a server dies](17-mongodb/15-mongodb-replication.mdx)
- [Sharding: more than one server can carry](17-mongodb/16-mongodb-sharding.mdx)
- [Security](17-mongodb/17-mongodb-security.mdx)
- [Running MongoDB: backup, monitoring, upgrades](17-mongodb/18-mongodb-operations.mdx)
- [MongoDB in your program](17-mongodb/19-mongodb-apps.mdx)
- [Search: words and meaning](17-mongodb/20-mongodb-search.mdx)
- [MongoDB: all commands](17-mongodb/21-mongodb-commands.mdx)
- [Project: a shop with reviews](17-mongodb/22-mongodb-project.mdx)
- [MongoDB: interview preparation](17-mongodb/23-mongodb-interview.mdx)

## Key-value databases

A name, a value, and an answer in a fraction of a millisecond.

### [Redis](18-redis/README.md)

Data structures in memory, shared by all your servers. Cache, counter, queue, lock and leaderboard.

- [Redis](18-redis/01-redis.mdx)
- [Setting up Redis, and keys](18-redis/02-redis-setup.mdx)
- [Strings and hashes](18-redis/03-redis-types.mdx)
- [Lists, sets and sorted sets](18-redis/04-redis-collections.mdx)
- [Pub/Sub and streams](18-redis/05-redis-streams.mdx)
- [Bitmaps, HyperLogLog, places, vectors and arrays](18-redis/06-redis-more-types.mdx)
- [All or nothing: MULTI, WATCH and scripts](18-redis/07-redis-atomic.mdx)
- [Patterns: cache, lock, limit, session](18-redis/08-redis-patterns.mdx)
- [Memory: small, full, and thrown out](18-redis/09-redis-memory.mdx)
- [Persistence: what survives a restart](18-redis/10-redis-persistence.mdx)
- [Replicas and Sentinel](18-redis/11-redis-replication.mdx)
- [Redis Cluster](18-redis/12-redis-cluster.mdx)
- [Making Redis fast, and keeping it fast](18-redis/13-redis-performance.mdx)
- [Security and operation](18-redis/14-redis-operations.mdx)
- [Redis in your program](18-redis/15-redis-apps.mdx)
- [Redis: all commands](18-redis/16-redis-commands.mdx)
- [Project: the ticket sale](18-redis/17-redis-project.mdx)
- [Redis: interview preparation](18-redis/18-redis-interview.mdx)

### [DynamoDB](19-dynamodb/README.md)

Amazon's database without servers. Any size, always the same speed, if you know your questions beforehand.

- [DynamoDB](19-dynamodb/01-dynamodb.mdx)
- [Writing and reading items](19-dynamodb/02-dynamodb-items.mdx)
- [Query and Scan](19-dynamodb/03-dynamodb-query.mdx)
- [Indexes: asking by something else](19-dynamodb/04-dynamodb-indexes.mdx)
- [Modelling: questions first](19-dynamodb/05-dynamodb-modelling.mdx)
- [Capacity, cost and hot keys](19-dynamodb/06-dynamodb-capacity.mdx)
- [Transactions, streams and unique values](19-dynamodb/07-dynamodb-transactions.mdx)
- [Security, backup, regions and monitoring](19-dynamodb/08-dynamodb-operations.mdx)
- [Project, commands and interview](19-dynamodb/09-dynamodb-project.mdx)

## Wide-column databases

For amounts of writing that would drown a single server.

### [Cassandra](20-cassandra/README.md)

Many equal servers without a leader. It keeps writing when some of them fail, and grows by adding more.

- [Cassandra](20-cassandra/01-cassandra.mdx)
- [Setting up Cassandra](20-cassandra/02-cassandra-setup.mdx)
- [Modelling: one table for each question](20-cassandra/03-cassandra-modelling.mdx)
- [CQL: the language](20-cassandra/04-cassandra-cql.mdx)
- [Inside: writing, reading, tidying up](20-cassandra/05-cassandra-storage.mdx)
- [Consistency: how many have to agree?](20-cassandra/06-cassandra-consistency.mdx)
- [Running a cluster](20-cassandra/07-cassandra-operations.mdx)
- [Project, drivers and interview](20-cassandra/08-cassandra-project.mdx)

## Graph databases

When the connections matter more than the things.

### [Thinking in graphs](21-graph-databases/README.md)

What a graph database is, how to model one, the algorithms, and what people build with them.

- [Graph databases](21-graph-databases/01-graph-databases.mdx)
- [Modelling a graph](21-graph-databases/02-graph-modelling.mdx)
- [Property graphs, RDF, and the databases to choose from](21-graph-databases/03-graph-kinds.mdx)
- [Graph algorithms](21-graph-databases/04-graph-algorithms.mdx)
- [What people build with graphs](21-graph-databases/05-graph-use-cases.mdx)

### [Neo4j](22-neo4j/README.md)

The best-known graph database and its language Cypher, from the first pattern to a cluster.

- [Neo4j: what it is and how it works](22-neo4j/01-neo4j.mdx)
- [Neo4j: set it up](22-neo4j/02-neo4j-setup.mdx)
- [Cypher: your first patterns](22-neo4j/03-cypher-basics.mdx)
- [Cypher: asking more](22-neo4j/04-cypher-queries.mdx)
- [Cypher: paths](22-neo4j/05-cypher-paths.mdx)
- [Cypher: writing and importing](22-neo4j/06-cypher-writing.mdx)
- [Cypher 5, Cypher 25 and GQL](22-neo4j/07-cypher-25.mdx)
- [Neo4j: indexes and searching](22-neo4j/08-neo4j-indexes.mdx)
- [Neo4j: making queries fast](22-neo4j/09-neo4j-performance.mdx)
- [Neo4j: transactions and locks](22-neo4j/10-neo4j-transactions.mdx)
- [Neo4j on the inside](22-neo4j/11-neo4j-inside.mdx)
- [Neo4j: cluster and scaling](22-neo4j/12-neo4j-cluster.mdx)
- [Neo4j: security](22-neo4j/13-neo4j-security.mdx)
- [Neo4j: running it](22-neo4j/14-neo4j-operations.mdx)
- [Neo4j from your code](22-neo4j/15-neo4j-apps.mdx)
- [Neo4j Graph Data Science](22-neo4j/16-neo4j-data-science.mdx)
- [Knowledge graphs and GraphRAG](22-neo4j/17-neo4j-graphrag.mdx)
- [Cypher and Neo4j: all commands](22-neo4j/18-neo4j-commands.mdx)
- [Two projects with Neo4j](22-neo4j/19-neo4j-projects.mdx)
- [Neo4j: interview preparation](22-neo4j/20-neo4j-interview.mdx)

## What's done, and what comes next

| Phase | Content | State |
|---|---|---|
| 1 | Structure, course pages, tool that runs the examples | Done |
| 2 | Fundamentals, design, inside the engine | Done |
| 3 | Relational: PostgreSQL, MySQL, MariaDB, SQLite, Oracle, SQL Server | Done |
| 4 | NoSQL: graph databases and Neo4j | Done |
| 4 | NoSQL: MongoDB, Redis, DynamoDB, Cassandra (Cassandra from the documentation only, no server was available) | Done |
| 4 | NoSQL: CouchDB, Firestore | Next |
| 5 | Specialised: Elasticsearch, OpenSearch, ClickHouse, Druid, InfluxDB, TimescaleDB, QuestDB, Snowflake, BigQuery, Redshift, Milvus, Qdrant, Weaviate, Pinecone, DuckDB, and others such as pgvector and CockroachDB | Open |
| 6 | Query languages, each by itself: SQL and its dialects, MQL, CQL, Redis, PartiQL, Mango, Cypher, Gremlin, SPARQL, GraphQL, Query DSL, InfluxQL, Flux, PromQL, KQL | Open |
| 7 | Administration and architecture across databases: warehouses, lakes, lakehouse, HTAP | Open |
| 8 | Comparisons, projects, interview preparation, twelve learning paths | Open |
| 9 | [Cheatsheets](https://handbook.shivapittala.com/cheatsheets) for what is there | Done |
| 9 | Glossary, checklists | Open |
| 10 | Final review of everything | Open |

Every lesson explains its main idea with at least one animation that you can step through, and `npm run check` insists on it.

### How each database is covered

The brief asks for 26 topics, A to Z, for every database. They're spread over a few pages, so that each stays readable:

| Topics | PostgreSQL | MySQL | MariaDB | SQLite | Oracle | SQL Server |
|---|---|---|---|---|---|---|
| A, B, U, V: introduction, architecture, uses, trade-offs | 01 | 01 | 01 | 01 | 01 | 01 |
| C: setup | 02 | 02 | 03 | 01 | 01 | 01 |
| D, Q: objects, types, schema design | 03 | 03 | 02 | 02 | 02 | 02 |
| E, G, H: language, CRUD, advanced queries | 04, 05 | 03, 04 | 02 | 02 | 02, 03 | 02 |
| F: command reference | 14 | 12 | with MySQL | 01 | 02 (errors only) | 02 (errors only) |
| I: indexes | 06 | 05 | with MySQL | 03 | 04 | 03 |
| J: transactions | 07 | 06 | with MySQL | 03 | 04 | 03 |
| K: performance | 08 | 07 | with MySQL | 03 | 04 | 03 |
| L, M: replication, scaling | 09 | 08 | 03 | 04 | 05 | 04 |
| N: security | 10 | 09 | 03 | 04 | 05 | 04 |
| O: backup | 11 | 10 | 03 | 04 | 05 | 04 |
| P, X: monitoring, troubleshooting | 12 | 11 | 03 | 04 | 04, 05 | 03, 04 |
| R, S, T: integration, cloud, tools | 13 | 11 | 03 | 01, 04 | 05 | 04 |
| W: best practices | in every page | in every page | in every page | in every page | in every page | in every page |
| Y: project | 15 | 13 | | 04 | 05 | 04 |
| Z: interview | 16 | 13 | 01, 02, 03 | in every page | in every page | in every page |

Still thin: full command references for Oracle and SQL Server, and a project of its own for MariaDB.

Topics that the system design course already explains, such as sharding, CAP or event sourcing, are linked and not written twice.
