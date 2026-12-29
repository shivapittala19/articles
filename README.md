# Handbook

My courses, posts and cheatsheets on software engineering, published at [handbook.shivapittala.com](https://handbook.shivapittala.com). It started out as "Articles", so the repo and the Cloudflare project still have that name, and the old address leads here.

The page at [shivapittala.com](https://shivapittala.com) links to it, and its search reads the list in `src/pages/index.json.ts`, so everything published here can be found there too.

Everything I write is a file in `content/`. Push to `main` and it goes live by itself.

## Write something

```bash
npm install                                                     # once
npm run new blog "How we cut our log costs"
npm run new problem "Two Sum"
npm run new cheatsheet "Docker"
npm run new lesson system-design/01-basics "Load balancing"
npm run dev                                                     # http://localhost:4321
```

A new file starts as a draft. Drafts show up in `npm run dev` and never on the live site. Delete the `draft: true` line when it's ready, then commit and push.

You can also write on your phone: open the folder on GitHub, choose **Add file**, and paste in a file from `templates/`.

## Where things go

| Folder | What it holds | Address |
|---|---|---|
| `content/blog` | Tech posts | `/blog/...` |
| `content/problems` | Single problems, worked through | `/problems/...` |
| `content/cheatsheets` | Quick references | `/cheatsheets/...` |
| `content/learn/dsa` | Data structures and algorithms | `/learn/dsa/...` |
| `content/learn/cloud` | AWS, Azure and Google Cloud, side by side | `/learn/cloud/...` |
| `content/learn/system-design` | System design in nine levels, then 20 complete designs | `/learn/system-design/...` |
| `content/learn/databases` | How databases work, then each one in depth. The plan is in its `README.md` | `/learn/databases/...` |
| `content/learn/hld` | High-level design, ready for its first lesson | `/learn/hld/...` |
| `content/learn/lld` | Low-level design, ready for its first lesson | `/learn/lld/...` |

Empty sections stay out of the menu. A section or course appears as soon as its first piece is published.

### Courses

```
content/learn/dsa/
  track.yaml                    title, summary and the name of each part
  01-foundations/
    01-complexity.mdx           becomes /learn/dsa/complexity
    02-recursion.mdx
  02-lines/
    04-arrays.mdx
```

The numbers set the reading order and never appear in the address, so you can reorder lessons without breaking links. To start a new course, add a folder with a `track.yaml`.

## Things you can use in any page

Pages are Markdown, plus these. Nothing needs importing.

```mdx
<Viz name="search/binary" />                          an animation from src/viz/algos

<Note>Something useful to know.</Note>
<Note kind="trap">A mistake people make.</Note>
<Note kind="story">Something that really happened.</Note>

<Check q="A question?">The answer, hidden until it is opened.</Check>

<Figure scene={[{ type: "row", values: [3, 1, 4], tones: { 1: "look" }, ptr: { i: 1 } }]} caption="A still picture." />
```

Practice problems go at the top of a lesson. See `templates/lesson.mdx`.

### Colours

They mean the same thing in every picture.

| Tone | Meaning |
|---|---|
| `look` | Looking at this now |
| `range` | Still in play |
| `done` | Settled, or the answer |
| `clash` | Conflict, or on its way out |
| `extra` | A second group |
| `out` | Ruled out |

### The header, the start page and the menus

They're built from each course's `track.yaml`, so a new part shows up everywhere by itself. A course has a `short` name, an `icon` and a `tone` (colour). A part has an `icon`, or a `code` of two or three letters if it's about one product, such as `Pg`. The names of the icons are in `src/viz/draw.ts`. All links live in one file, `/menu`, which the header loads when a menu is opened. The pages for AWS, Azure and Google Cloud collect their service names from the `<Services>` tables in the lessons.

### Write a cheatsheet

One file in `content/cheatsheets`. Its top says where it belongs (`group`, `order`), what its tile looks like (`code` or `icon`, `tone`), and where to read more (`docs`, `course`). The rest is plain Markdown, and the page turns it into boxes:

```md
## Indexes | key extra                a section, with an icon and a colour
### Create | flag                     a card
### Which kind? | wide key            a card over the whole width
<Shot viz="engine/kinds" step={2} />  a moment of an animation, standing still, with a link to its lesson
```

A table without titles (`| | |`) shows commands on the left. A click copies them. `npm run check` wants a picture on every sheet.

### Add an animation

An animation is a small function in `src/viz/algos` that runs the algorithm and takes a "shot" at each step. Copy a short one, such as `binary` in `search.ts`, and change it. `src/viz/types.ts` lists everything you can draw: rows, grids, graphs, stacks, chips, time spans and systems (boxes joined by arrows).

For cloud lessons there are also `<Services>` (one row per idea, one column per platform), `<ByCloud>` (a different example for each platform) and `<Trade>` (what you gain, what you give up). An animation with `clouds: true` receives the chosen platform and uses its service names, which live in `src/viz/clouds.ts`. Prices and limits change, so set `checked: 2026-12-28` at the top of a lesson when you last confirmed them.

### Diagrams and estimates

A `mermaid` block becomes a drawing when the site is built, in the colours of the site. The words after `mermaid` are the caption. Colour a box with a tone from the table above.

````md
```mermaid A request passes the cache first.
flowchart TD
  U[User] --> C[(Cache)] -->|miss| D[(Database)]
  class C look
```
````

Flowcharts, sequence, class, state and entity diagrams work. `A--xB: text` draws a message that gets lost. Keep them narrow: `npm run check` complains above 600 units.

`<Estimate>` is a calculator. Readers change the assumptions, and the sums follow:

```mdx
<Estimate ask={[["users", "People a day", "2M"], ["size", "A photo", "300 KB", "bytes"]]}
          work={[["day", "New data a day", "users * size", "bytes"]]} />
```

`<Fit yes={["..."]} no={["..."]} />` says when to use something and when to leave it.

At the top of a lesson you can also set `goals`, `takeaways`, `needs` and `related` (names of other lessons, or `cloud/queues` for another course) and `sources` (`["Name", "https://..."]`).

### Code that runs

A `python` block is run by `npm run check`, together with the file of the same name in `tests/`. A `py` block looks the same but isn't run, for code that needs a server.

### Database examples that fill themselves in

Write the engine after `sql`, and leave an empty `out` block under it:

````md
```sql pg
SELECT 1 + 1 AS two;
```
```text out
```
````

`npm run check:sql -- --write my-page` runs the page on a real server and fills in what came back. Without `--write` it compares, and tells you when an example no longer does what the page says. Engines: `pg`, `mysql`, `mariadb`, `sqlite`. Add `error` after the engine if it's supposed to fail, and `keep` after `out` for results that change each time, such as timings. `scripts/check_sql.py` explains how to tell it where your servers are.

The same for graphs, with `cypher run` and `npm run check:cypher`, for documents, with `js mongo` and `npm run check:mongo`, for Redis, with `redis` and `npm run check:redis`, and for DynamoDB, with `py dynamo` and `npm run check:dynamo`. The sample data is in `public/data`. A lesson loads it with `graph: shop` or `documents: shop`.

For big courses, `track.yaml` can put parts into `groups`, and `see` links a part to lessons of other courses. A lesson can say its `level`, the versions it was `tested` on, or that it's `untested`. After adding lessons to Databases, run `npm run readmes`.

## Check your work

```bash
npm run check
```

This runs every Python sample on every page along with its test in `tests/`, plays every animation, draws every diagram, and makes sure links between pages lead somewhere.

## How it's built

[Astro](https://astro.build) turns the files into plain pages, and [Pagefind](https://pagefind.app) builds the search. There is no server code. Cloudflare Workers hosts it.

| Setting | Value |
|---|---|
| Project name | `articles`, the same as `name` in `wrangler.jsonc` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

If a push doesn't publish, check that Cloudflare can see this repo: on GitHub, open Settings, Applications, Cloudflare Workers and Pages, Configure, and add `articles` under Repository access.

Fonts are Geist and Geist Mono, both under the SIL Open Font License.
