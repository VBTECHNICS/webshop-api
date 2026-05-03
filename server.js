require('dotenv').config();

const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

app.use(express.json());

if (!API_KEY) {
  console.error('ERROR: API_KEY ontbreekt in je .env bestand');
  process.exit(1);
}

// API-key beveiliging
function requireApiKey(req, res, next) {
  const providedKey = req.header('x-api-key');

  if (!providedKey || providedKey !== API_KEY) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Geldige x-api-key header ontbreekt'
    });
  }

  next();
}

const db = new sqlite3.Database('./database.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// Publieke health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Webshop API draait'
  });
});

// Vanaf hier is alles beveiligd
app.use('/api', requireApiKey);

app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json(rows);
  });
});

app.post('/api/products', (req, res) => {
  const { name, price, stock } = req.body;

  if (!name || price === undefined || stock === undefined) {
    return res.status(400).json({
      error: 'name, price en stock zijn verplicht'
    });
  }

  db.run(
    'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)',
    [name, price, stock],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.status(201).json({
        id: this.lastID,
        name,
        price,
        stock
      });
    }
  );
});

app.post('/api/orders', (req, res) => {
  const { product_id, quantity } = req.body;

  if (!product_id || !quantity) {
    return res.status(400).json({
      error: 'product_id en quantity zijn verplicht'
    });
  }

  db.get('SELECT * FROM products WHERE id = ?', [product_id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!product) {
      return res.status(404).json({ error: 'Product niet gevonden' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Niet genoeg voorraad' });
    }

    db.run(
      'INSERT INTO orders (product_id, quantity) VALUES (?, ?)',
      [product_id, quantity],
      function (err) {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        db.run(
          'UPDATE products SET stock = stock - ? WHERE id = ?',
          [quantity, product_id],
          (err) => {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }

            res.status(201).json({
              success: true,
              order_id: this.lastID,
              product_id,
              quantity
            });
          }
        );
      }
    );
  });
});

app.listen(PORT, () => {
  console.log(`API draait op http://localhost:${PORT}`);
});
