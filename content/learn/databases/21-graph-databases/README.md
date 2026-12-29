# Thinking in graphs

What a graph database is, how to model one, the algorithms, and what people build with them.

Part of [Databases](../README.md), under "Graph databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#graph-databases)

| Lesson | What it's about |
|---|---|
| [Graph databases](01-graph-databases.mdx) | Data where the connections matter most: what a graph database stores, why it's quick where joins get slow, and when you don't need one. |
| [Modelling a graph](02-graph-modelling.mdx) | From a drawing on a whiteboard, or from existing tables, to a graph that answers your questions. Node, relationship or property? Six patterns and the usual mistakes. |
| [Property graphs, RDF, and the databases to choose from](03-graph-kinds.mdx) | Two families of graphs, the languages Cypher, GQL, Gremlin and SPARQL side by side, and an honest look at Neo4j, Neptune, Memgraph, JanusGraph and the rest. |
| [Graph algorithms](04-graph-algorithms.mdx) | Who is important, who belongs together, who's similar, and what's the best way? The four families of graph algorithms, with real results on small graphs. |
| [What people build with graphs](05-graph-use-cases.mdx) | Recommendations, fraud rings, permissions, supply chains and knowledge graphs. For each one: the question, the drawing, the query, and where it gets difficult. |

Examples were run on: FalkorDB (for the Cypher), PostgreSQL 19.0, FalkorDB, Python 3.

This database can't be run here. The examples follow the official documentation and weren't executed.

Related lessons in other courses: [graph traversal](https://handbook.shivapittala.com/learn/dsa/graph-traversal), [shortest paths](https://handbook.shivapittala.com/learn/dsa/shortest-paths), [union find](https://handbook.shivapittala.com/learn/dsa/union-find).
