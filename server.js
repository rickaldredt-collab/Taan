const express = require('express');
const mysql = require('mysql2');
const cors = require('cors'); 

const server = express();
const port = 3000;

server.use(express.json());
server.listen(port, () => {
    console.log(`Server is running with `, port);
})

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    port: '3306',
    password: 'user123',
    database: 'store_db_b',
});
 
db.connect(() => {
    console.log('DATABASE CONNECTED......');
});


//Endpoint 7: Get All Suppliers and Their Products

server.get('/api/products/suppliers', (req, res)=>{
    const sup_prod = 'SELECT sup.supplier_name, prod.product_name FROM suppliers sup LEFT JOIN products prod ON sup.supplier_id = prod.supplier_id';
    db.query(sup_prod, (error,result)=>{ 
        if (error) return res.status(500).json({ error: error.message });;
        res.json(result);
    });
    });


//Endpoint 1: Get All Products

server.get('/api/products', (req, res) => {
    db.query('SELECT * FROM products', (error, result) => {
        if (error) return res.status(500).json({ error: error.message });
        res.json(result);
    });
});

server.get('/api/products/details', (req, res) => {
  const sql = `
    SELECT 
      prod.product_id,
      prod.product_name,
      prod.price,
      prod.stock_quantity,
      cat.category_name,
      sup.supplier_name
    FROM products prod
    LEFT JOIN categories cat ON prod.category_id = cat.category_id
    LEFT JOIN suppliers sup ON prod.supplier_id = sup.supplier_id
    ORDER BY prod.product_id
  `;
  db.query(sql, (error, result) => { 
    if (error) return res.status(500).json({ error: error.message });
    res.json(result);
  });
});

//Endpoint: Get Products by Price Range
server.get('/api/products/search', (req, res) => {
  const { name, minPrice } = req.query;
  //builds the SQL query and parameters array
  let sql = 'SELECT * FROM PRODUCTS WHERE 1=1';
  const params = [];
  // Add name filter if provided (case-insensitive, partial match)
  if (name) {
    sql += ' AND LOWER(product_name) LIKE ?';
    params.push(`%${name.toLowerCase()}%`);
  }
  // Add minPrice filter if provided
  if (minPrice) {
    sql += ' AND price >= ?';
    params.push(Number(minPrice));
  }
  db.query(sql, params, (error, results) => {
    if (error) return res.status(500).json({ error: error.message });
    res.json(results);
  });
});

// Endpoint 2: Get Products by ID
server.get('/api/products/:id', (req, res) => {
    const { id } = req.params;
    db.query('SELECT * FROM products WHERE product_id = ?', [id], (error, result) => {
        if (error) return res.status(500).json({ error: 'Database error' });
        if (result.length === 0) return res.status(404).json({ error: 'Product not found' });
        res.json(result[0]);
    });
});
// Endpoint 3
server.post('/api/products', (req, res) => {
    const { product_id, product_name, price, stock_quantity, category_id, supplier_id } = req.body;
    // Optional: Validate input here
    const sql = `
    INSERT INTO PRODUCTS 
      (product_id, product_name, price, stock_quantity, category_id, supplier_id) 
    VALUES (?, ?, ?, ?, ?, ?)
  `;
    const values = [product_id, product_name, price, stock_quantity, category_id, supplier_id];
    db.query(sql, values, (error, results) => {
        if (error) return res.status(500).json({ error: error.message });
        res.status(201).json({ message: 'Product added!', id: results.insertId });
    });
});

// Endpoint 4
server.put('/api/products/:id', (req, res) => {
  const productId = req.params.id;
  const { product_name, price, stock_quantity, category_id, supplier_id } = req.body;
  // Optional: Validate input here
  const sql = `
    UPDATE PRODUCTS
    SET product_name = ?, price = ?, stock_quantity = ?, category_id = ?, supplier_id = ?
    WHERE product_id = ?
  `;
  const values = [product_name, price, stock_quantity, category_id, supplier_id, productId];

  db.query(sql, values, (error, results) => {
    if (error) return res.status(500).json({ error: error.message });
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product updated!' });
  });
});
// DEletes Stuff End 5
server.delete('/api/products/:id', (req, res) => {
  const productId = req.params.id;

  const sql = 'DELETE FROM PRODUCTS WHERE product_id = ?';

  db.query(sql, [productId], (error, results) => {
    if (error) return res.status(500).json({ error: error.message });
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: '404 Product not found' });
    }
    res.json({ message: 'Product deleted!' });
  });
});
//Endpoint 5: Get Products with Category Information
