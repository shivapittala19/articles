# Neo4j

The best-known graph database and its language Cypher, from the first pattern to a cluster.

Part of [Databases](../README.md), under "Graph databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#neo4j)

| Lesson | What it's about |
|---|---|
| [Neo4j: what it is and how it works](01-neo4j.mdx) | The database that made graphs popular: its story, its editions, what happens inside when you ask or change something, and an honest list of strengths and weaknesses. |
| [Neo4j: set it up](02-neo4j-setup.mdx) | Running in two minutes with Docker, or in the cloud without installing anything. The browser, the shell, ten settings, and what to do when it doesn't connect. |
| [Cypher: your first patterns](03-cypher-basics.mdx) | Create, find, change and delete. Cypher draws what you're looking for, and after this page you can read and write most of it. |
| [Cypher: asking more](04-cypher-queries.mdx) | Counting, collecting, optional parts, subqueries, lists and pages. The heart of it is WITH, which joins small steps to a big query. |
| [Cypher: paths](05-cypher-paths.mdx) | Any number of steps, the shortest way, the cheapest way, and patterns that repeat. This is what a graph database is for. |
| [Cypher: writing and importing](06-cypher-writing.mdx) | MERGE without surprises, constraints that keep a graph clean, and three ways to load a million rows. |
| [Cypher 5, Cypher 25 and GQL](07-cypher-25.mdx) | Neo4j now speaks two versions of its language. What's new in Cypher 25, how to choose, and how to move your queries over. |
| [Neo4j: indexes and searching](08-neo4j-indexes.mdx) | Range, text, point, full-text and vector: which index answers which question, and why a graph needs them only at the entrance. |
| [Neo4j: making queries fast](09-neo4j-performance.mdx) | Read a plan, find the step where the rows explode, and cure it. With the operators that matter and the seven usual reasons. |
| [Neo4j: transactions and locks](10-neo4j-transactions.mdx) | What read committed means for a graph, how two sales get in each other's way, and why your code must be able to run twice. |
| [Neo4j on the inside](11-neo4j-inside.mdx) | How nodes and relationships lie on disk, why following one is so quick, what the page cache does, and how a query is carried out. |
| [Neo4j: cluster and scaling](12-neo4j-cluster.mdx) | Several servers for the same graph: who may write, what happens when one dies, how you read what you've just written, and how far it goes. |
| [Neo4j: security](13-neo4j-security.mdx) | Who may come in, who may see which part of the graph, and how a careless query opens the door. |
| [Neo4j: running it](14-neo4j-operations.mdx) | Backup that you've tested, what to watch, upgrades, and twelve problems with their cures. |
| [Neo4j from your code](15-neo4j-apps.mdx) | The official drivers in Python, JavaScript, Java, Go and .NET, with pools, retries and results. Then GraphQL, Docker Compose, Kubernetes and the cloud. |
| [Neo4j Graph Data Science](16-neo4j-data-science.mdx) | Run PageRank, communities and similarity on your own graph: copy a part into memory, compute, write back. With the four modes and what it costs. |
| [Knowledge graphs and GraphRAG](17-neo4j-graphrag.mdx) | Give a language model the right texts and what connects them. How to build a knowledge graph from documents, ask it, and tell whether it helps. |
| [Cypher and Neo4j: all commands](18-neo4j-commands.mdx) | A reference to look things up: clauses, functions, structure, administration and the command line, each with an example, a mistake to avoid, and what it's like in SQL. |
| [Two projects with Neo4j](19-neo4j-projects.mdx) | A recommendation service and a fraud check, from the question to the running query: model, data, Cypher, API, speed, and what to do next. |
| [Neo4j: interview preparation](20-neo4j-interview.mdx) | Forty questions with answers, queries to write yourself with results you can check, and situations from real life. |

Examples were run on: FalkorDB.

This database can't be run here. The examples follow the official documentation and weren't executed.
