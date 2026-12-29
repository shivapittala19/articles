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
