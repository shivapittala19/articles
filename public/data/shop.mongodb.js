// The small shop of the handbook, as documents. Run it with: mongosh shop shop.mongodb.js
// https://handbook.shivapittala.com/learn/databases/mongodb

db.dropDatabase();

db.customers.insertMany([
  { _id: 1, name: "Asha Rao", email: "asha@example.com", address: { city: "Bengaluru", pin: "560001" }, joined: ISODate("2025-01-14"), tags: ["coffee", "books"] },
  { _id: 2, name: "Ravi Kumar", email: "ravi@example.com", address: { city: "Hyderabad", pin: "500001" }, joined: ISODate("2025-03-02"), tags: ["cooking"] },
  { _id: 3, name: "Meera Iyer", email: "meera@example.com", address: { city: "Chennai", pin: "600001" }, joined: ISODate("2025-06-21"), tags: [] },
  { _id: 4, name: "John Mathew", email: "john@example.com", address: { city: "Kochi", pin: "682001" }, joined: ISODate("2025-09-09"), phone: null },
  { _id: 5, name: "Sara Khan", email: "sara@example.com", address: { city: "Bengaluru", pin: "560034" }, joined: ISODate("2026-02-11"), tags: ["coffee", "cooking", "travel"] },
  { _id: 6, name: "Vikram Shah", email: "vik@example.com", joined: ISODate("2026-05-30") },
]);

db.products.insertMany([
  { _id: 1, name: "Filter coffee 500 g", category: "grocery", price: 420, stock: 35, specs: { roast: "medium", grams: 500 } },
  { _id: 2, name: "Masala tea 250 g", category: "grocery", price: 180, stock: 80, specs: { grams: 250 } },
  { _id: 3, name: "Steel tumbler", category: "kitchen", price: 150, stock: 120, specs: { material: "steel" } },
  { _id: 4, name: "Pressure cooker 5 L", category: "kitchen", price: 2400, stock: 9, specs: { litres: 5, material: "aluminium" } },
  { _id: 5, name: "Desk lamp", category: "home", price: 1150, stock: 14, specs: { watts: 9 } },
  { _id: 6, name: "Cotton blanket", category: "home", price: 890, stock: 0, specs: { material: "cotton" } },
  { _id: 7, name: "Notebook, ruled", category: "office", price: 90, stock: 300, specs: { pages: 192 } },
]);

const item = (product, name, quantity, price) => ({ product, name, quantity, price });
db.orders.insertMany([
  { _id: 101, customer: { _id: 1, name: "Asha Rao" }, status: "shipped", orderedOn: ISODate("2026-09-03"), items: [item(1, "Filter coffee 500 g", 2, 400), item(3, "Steel tumbler", 4, 150)], total: 1400 },
  { _id: 102, customer: { _id: 2, name: "Ravi Kumar" }, status: "shipped", orderedOn: ISODate("2026-09-17"), items: [item(4, "Pressure cooker 5 L", 1, 2400)], total: 2400 },
  { _id: 103, customer: { _id: 1, name: "Asha Rao" }, status: "paid", orderedOn: ISODate("2026-10-05"), items: [item(2, "Masala tea 250 g", 3, 180), item(7, "Notebook, ruled", 10, 90)], total: 1440 },
  { _id: 104, customer: { _id: 3, name: "Meera Iyer" }, status: "cancelled", orderedOn: ISODate("2026-10-08"), items: [item(5, "Desk lamp", 1, 1150)], total: 1150 },
  { _id: 105, customer: { _id: 5, name: "Sara Khan" }, status: "shipped", orderedOn: ISODate("2026-10-21"), items: [item(1, "Filter coffee 500 g", 1, 420), item(3, "Steel tumbler", 2, 150), item(7, "Notebook, ruled", 5, 90)], total: 1170 },
  { _id: 106, customer: { _id: 1, name: "Asha Rao" }, status: "shipped", orderedOn: ISODate("2026-11-02"), items: [item(5, "Desk lamp", 2, 1100), item(1, "Filter coffee 500 g", 1, 420)], total: 2620 },
  { _id: 107, customer: { _id: 4, name: "John Mathew" }, status: "paid", orderedOn: ISODate("2026-11-19"), items: [item(6, "Cotton blanket", 1, 890), item(2, "Masala tea 250 g", 2, 180)], total: 1250 },
  { _id: 108, customer: { _id: 5, name: "Sara Khan" }, status: "open", orderedOn: ISODate("2026-12-01"), items: [item(4, "Pressure cooker 5 L", 1, 2400)], total: 2400 },
]);

db.employees.insertMany([
  { _id: 1, name: "Nisha", job: "Owner", manager: null, salary: 150000 },
  { _id: 2, name: "Arjun", job: "Operations", manager: 1, salary: 90000 },
  { _id: 3, name: "Divya", job: "Finance", manager: 1, salary: 95000 },
  { _id: 4, name: "Kiran", job: "Warehouse", manager: 2, salary: 45000 },
  { _id: 5, name: "Farida", job: "Warehouse", manager: 2, salary: 47000 },
  { _id: 6, name: "Tom", job: "Driver", manager: 4, salary: 32000 },
]);
