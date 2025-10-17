const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'products.json');

// Utility to read products.json, returns array
function readProducts() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    if (!data) return [];
    return JSON.parse(data);
  } catch (err) {
    throw new Error('Failed to read products data');
  }
}

// Utility to write products.json
function writeProducts(products) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), 'utf8');
  } catch (err) {
    throw new Error('Failed to write products data');
  }
}

// GET /products - return all products
app.get('/products', (req, res) => {
  try {
    const products = readProducts();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /products/instock - bonus: return only in-stock products
app.get('/products/instock', (req, res) => {
  try {
    const products = readProducts();
    const inStock = products.filter(p => p.inStock === true);
    res.json(inStock);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /products - create product with auto-increment id
app.post('/products', (req, res) => {
  try {
    const { name, price, inStock } = req.body;
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Invalid or missing "name"' });
    }
    if (typeof price !== 'number' || isNaN(price) || price < 0) {
      return res.status(400).json({ error: 'Invalid or missing "price"' });
    }
    if (typeof inStock !== 'boolean') {
      return res.status(400).json({ error: 'Invalid or missing "inStock" (boolean expected)' });
    }

    const products = readProducts();
    const maxId = products.reduce((max, p) => Math.max(max, p.id || 0), 0);
    const newProduct = { id: maxId + 1, name, price, inStock };
    products.push(newProduct);
    writeProducts(products);
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /products/:id - update a product
app.put('/products/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });

    const products = readProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Product not found' });

    const product = products[idx];
    const { name, price, inStock } = req.body;
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') return res.status(400).json({ error: 'Invalid "name"' });
      product.name = name;
    }
    if (price !== undefined) {
      if (typeof price !== 'number' || isNaN(price) || price < 0) return res.status(400).json({ error: 'Invalid "price"' });
      product.price = price;
    }
    if (inStock !== undefined) {
      if (typeof inStock !== 'boolean') return res.status(400).json({ error: 'Invalid "inStock"' });
      product.inStock = inStock;
    }

    products[idx] = product;
    writeProducts(products);
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /products/:id - remove a product
app.delete('/products/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });

    const products = readProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Product not found' });

    products.splice(idx, 1);
    writeProducts(products);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Products API listening on port ${PORT}`);
});
