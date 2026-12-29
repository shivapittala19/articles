# Redis

Data structures in memory, shared by all your servers. Cache, counter, queue, lock and leaderboard.

Part of [Databases](../README.md), under "Key-value databases". Nicer to read, with drawings and search: [handbook.shivapittala.com/learn/databases](https://handbook.shivapittala.com/learn/databases#redis)

| Lesson | What it's about |
|---|---|
| [Redis](01-redis.mdx) | Data structures in memory, shared by all your servers. What it's brilliant at, what it isn't, and what's going on with Valkey and the licences. |
| [Setting up Redis, and keys](02-redis-setup.mdx) | Start a server, talk to it, name keys well, let them expire, and find them again without stopping everyone. |
| [Strings and hashes](03-redis-types.mdx) | The two types you need every day. Counting without mistakes, objects with fields, and when it should be JSON instead. |
| [Lists, sets and sorted sets](04-redis-collections.mdx) | Queues, likes, leaderboards, and everything that's due at some time. With what each command costs. |
| [Pub/Sub and streams](05-redis-streams.mdx) | Shout it out, or write it down? Messages that nobody may miss, workers that share the work, and what happens when one of them dies. |
| [Bitmaps, HyperLogLog, places, vectors and arrays](06-redis-more-types.mdx) | The special types: small, clever, and just right for one thing each. With a million visitors in 14 KB, measured. |
| [All or nothing: MULTI, WATCH and scripts](07-redis-atomic.mdx) | Several commands as one step. Three ways, what each can do, and why a transaction in Redis isn't what you know from SQL. |
| [Patterns: cache, lock, limit, session](08-redis-patterns.mdx) | The recipes that everybody needs, in a version that also holds when something goes wrong. Each one run on a server. |
| [Memory: small, full, and thrown out](09-redis-memory.mdx) | What a key really costs, the tight form for small things, and what Redis does when the memory is full. With measured numbers. |
| [Persistence: what survives a restart](10-redis-persistence.mdx) | Snapshot, log, both or neither. We pulled the plug four times and counted what was missing. |
| [Replicas and Sentinel](11-redis-replication.mdx) | A copy that takes over when the first one dies. What Sentinel does, how long it takes, and why some writes are lost all the same. |
| [Redis Cluster](12-redis-cluster.mdx) | Data over several servers: 16,384 slots, MOVED, curly brackets. With a test in which a replica took over, and one in which it wasn't allowed to. |
| [Making Redis fast, and keeping it fast](13-redis-performance.mdx) | Usually it isn't Redis that's slow, but the way there, or one command that stops everybody. How to find it. |
| [Security and operation](14-redis-operations.mdx) | Doors shut, rights narrow, the seven numbers to watch, upgrades without a break, and what to do in an emergency. |
| [Redis in your program](15-redis-apps.mdx) | Python, Django, Node and Go: one pool, short time limits, repeating with sense, and a plan for when it's not there. |
| [Redis: all commands](16-redis-commands.mdx) | A reference by type, with cost and version, so that you find the right command, or learn that there's one. |
| [Project: the ticket sale](17-redis-project.mdx) | 10,000 people want 100 tickets in the same second. Waiting room, stock, reservation and payment, in 60 lines, tested with 500 people. |
| [Redis: interview preparation](18-redis-interview.mdx) | Thirty questions with short answers, small tasks with commands, and design questions in which Redis is part of the solution. |

Examples were run on: Redis 8.12.2, redis-py 8.2.

This database can't be run here. The examples follow the official documentation and weren't executed.

Related lessons in other courses: [cache patterns](https://handbook.shivapittala.com/learn/system-design/cache-patterns), [redis inside](https://handbook.shivapittala.com/learn/system-design/redis-inside), [eviction](https://handbook.shivapittala.com/learn/system-design/eviction), [distributed cache](https://handbook.shivapittala.com/learn/system-design/distributed-cache), [rate limiting](https://handbook.shivapittala.com/learn/system-design/rate-limiting).
