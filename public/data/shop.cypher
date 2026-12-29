// The same small shop as shop.sql, as a graph.
// https://handbook.shivapittala.com/learn/databases/graph-databases

CREATE (:City {name: 'Bengaluru'}), (:City {name: 'Hyderabad'}), (:City {name: 'Chennai'}), (:City {name: 'Kochi'}),
       (:Category {name: 'grocery'}), (:Category {name: 'kitchen'}), (:Category {name: 'home'}), (:Category {name: 'office'});

UNWIND [
  {id: 1, name: 'Asha',   joined: '2025-01-14', city: 'Bengaluru'},
  {id: 2, name: 'Ravi',   joined: '2025-03-02', city: 'Hyderabad'},
  {id: 3, name: 'Meera',  joined: '2025-06-21', city: 'Chennai'},
  {id: 4, name: 'John',   joined: '2025-09-09', city: 'Kochi'},
  {id: 5, name: 'Sara',   joined: '2026-02-11', city: 'Bengaluru'},
  {id: 6, name: 'Vikram', joined: '2026-05-30', city: null}
] AS row
CREATE (c:Customer {id: row.id, name: row.name, joined: date(row.joined)})
WITH c, row
MATCH (t:City {name: row.city})
CREATE (c)-[:LIVES_IN]->(t);

UNWIND [
  {id: 1, name: 'Filter coffee',   price: 420,  category: 'grocery'},
  {id: 2, name: 'Masala tea',      price: 180,  category: 'grocery'},
  {id: 3, name: 'Steel tumbler',   price: 150,  category: 'kitchen'},
  {id: 4, name: 'Pressure cooker', price: 2400, category: 'kitchen'},
  {id: 5, name: 'Desk lamp',       price: 1150, category: 'home'},
  {id: 6, name: 'Cotton blanket',  price: 890,  category: 'home'},
  {id: 7, name: 'Notebook',        price: 90,   category: 'office'}
] AS row
MATCH (k:Category {name: row.category})
CREATE (:Product {id: row.id, name: row.name, price: row.price})-[:IN]->(k);

UNWIND [[1, 2, 2019], [2, 3, 2021], [3, 4, 2020], [1, 5, 2022], [5, 6, 2024], [4, 6, 2023]] AS row
MATCH (a:Customer {id: row[0]}), (b:Customer {id: row[1]})
CREATE (a)-[:KNOWS {since: row[2]}]->(b);

UNWIND [
  [101, 1, 'shipped', '2026-09-03'], [102, 2, 'shipped', '2026-09-17'], [103, 1, 'paid', '2026-10-05'], [104, 3, 'cancelled', '2026-10-08'],
  [105, 5, 'shipped', '2026-10-21'], [106, 1, 'shipped', '2026-11-02'], [107, 4, 'paid', '2026-11-19'], [108, 5, 'open', '2026-12-01']
] AS row
MATCH (c:Customer {id: row[1]})
CREATE (c)-[:PLACED]->(:Order {id: row[0], status: row[2], orderedOn: date(row[3])});

UNWIND [
  [101, 1, 2, 400], [101, 3, 4, 150], [102, 4, 1, 2400], [103, 2, 3, 180], [103, 7, 10, 90], [104, 5, 1, 1150], [105, 1, 1, 420],
  [105, 3, 2, 150], [105, 7, 5, 90], [106, 5, 2, 1100], [106, 1, 1, 420], [107, 6, 1, 890], [107, 2, 2, 180], [108, 4, 1, 2400]
] AS row
MATCH (o:Order {id: row[0]}), (p:Product {id: row[1]})
CREATE (o)-[:CONTAINS {quantity: row[2], price: row[3]}]->(p);

UNWIND [['Nisha', 'Owner', null], ['Arjun', 'Operations', 'Nisha'], ['Divya', 'Finance', 'Nisha'], ['Kiran', 'Warehouse', 'Arjun'], ['Farida', 'Warehouse', 'Arjun'], ['Tom', 'Driver', 'Kiran']] AS row
CREATE (e:Employee {name: row[0], job: row[1]})
WITH e, row
MATCH (m:Employee {name: row[2]})
CREATE (e)-[:REPORTS_TO]->(m);
