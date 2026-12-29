-- A small shop. Runs unchanged on PostgreSQL, MySQL, MariaDB and SQLite.
-- https://handbook.shivapittala.com/learn/databases

CREATE TABLE customers (
  id      INTEGER PRIMARY KEY,
  name    VARCHAR(60)  NOT NULL,
  email   VARCHAR(120) NOT NULL UNIQUE,
  city    VARCHAR(40),
  joined  DATE         NOT NULL
);

CREATE TABLE products (
  id        INTEGER PRIMARY KEY,
  name      VARCHAR(60)   NOT NULL,
  category  VARCHAR(20)   NOT NULL,
  price     DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  stock     INTEGER       NOT NULL CHECK (stock >= 0)
);

CREATE TABLE orders (
  id           INTEGER PRIMARY KEY,
  customer_id  INTEGER     NOT NULL,
  status       VARCHAR(10) NOT NULL CHECK (status IN ('open', 'paid', 'shipped', 'cancelled')),
  ordered_on   DATE        NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers (id)
);

CREATE TABLE order_items (
  order_id    INTEGER       NOT NULL,
  product_id  INTEGER       NOT NULL,
  quantity    INTEGER       NOT NULL CHECK (quantity > 0),
  unit_price  DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders (id),
  FOREIGN KEY (product_id) REFERENCES products (id)
);

CREATE TABLE employees (
  id          INTEGER PRIMARY KEY,
  name        VARCHAR(60)   NOT NULL,
  job         VARCHAR(30)   NOT NULL,
  manager_id  INTEGER,
  salary      DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (manager_id) REFERENCES employees (id)
);

INSERT INTO customers (id, name, email, city, joined) VALUES
  (1, 'Asha Rao',    'asha@example.com',  'Bengaluru', '2025-01-14'),
  (2, 'Ravi Kumar',  'ravi@example.com',  'Hyderabad', '2025-03-02'),
  (3, 'Meera Iyer',  'meera@example.com', 'Chennai',   '2025-06-21'),
  (4, 'John Mathew', 'john@example.com',  'Kochi',     '2025-09-09'),
  (5, 'Sara Khan',   'sara@example.com',  'Bengaluru', '2026-02-11'),
  (6, 'Vikram Shah', 'vik@example.com',   NULL,        '2026-05-30');

INSERT INTO products (id, name, category, price, stock) VALUES
  (1, 'Filter coffee 500 g', 'grocery', 420.00, 35),
  (2, 'Masala tea 250 g',    'grocery', 180.00, 80),
  (3, 'Steel tumbler',       'kitchen', 150.00, 120),
  (4, 'Pressure cooker 5 L', 'kitchen', 2400.00, 9),
  (5, 'Desk lamp',           'home',    1150.00, 14),
  (6, 'Cotton blanket',      'home',    890.00, 0),
  (7, 'Notebook, ruled',     'office',  90.00, 300);

INSERT INTO orders (id, customer_id, status, ordered_on) VALUES
  (101, 1, 'shipped',   '2026-09-03'),
  (102, 2, 'shipped',   '2026-09-17'),
  (103, 1, 'paid',      '2026-10-05'),
  (104, 3, 'cancelled', '2026-10-08'),
  (105, 5, 'shipped',   '2026-10-21'),
  (106, 1, 'shipped',   '2026-11-02'),
  (107, 4, 'paid',      '2026-11-19'),
  (108, 5, 'open',      '2026-12-01');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (101, 1, 2, 400.00), (101, 3, 4, 150.00),
  (102, 4, 1, 2400.00),
  (103, 2, 3, 180.00), (103, 7, 10, 90.00),
  (104, 5, 1, 1150.00),
  (105, 1, 1, 420.00), (105, 3, 2, 150.00), (105, 7, 5, 90.00),
  (106, 5, 2, 1100.00), (106, 1, 1, 420.00),
  (107, 6, 1, 890.00), (107, 2, 2, 180.00),
  (108, 4, 1, 2400.00);

INSERT INTO employees (id, name, job, manager_id, salary) VALUES
  (1, 'Nisha',  'Owner',      NULL, 150000.00),
  (2, 'Arjun',  'Operations', 1,     90000.00),
  (3, 'Divya',  'Finance',    1,     95000.00),
  (4, 'Kiran',  'Warehouse',  2,     45000.00),
  (5, 'Farida', 'Warehouse',  2,     47000.00),
  (6, 'Tom',    'Driver',     4,     32000.00);
