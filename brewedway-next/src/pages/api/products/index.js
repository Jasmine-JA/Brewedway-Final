// src/pages/api/products/index.js
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  // ============================================
  // GET: Retrieve All Products (Public Access)
  // ============================================
  if (req.method === 'GET') {
    try {
      const { category, featured, available } = req.query;

      // Build dynamic query based on filters
      let query = 'SELECT * FROM products WHERE 1=1';
      const params = [];

      if (category) {
        query += ' AND category = ?';
        params.push(category);
      }

      if (featured === 'true') {
        query += ' AND is_featured = TRUE';
      }

      if (available !== 'false') {
        query += ' AND is_available = TRUE';
      }

      query += ' ORDER BY created_at DESC';

      const [products] = await pool.query(query, params);

      res.status(200).json({
        message: 'success',
        data: products,
        count: products.length
      });

    } catch (error) {
      console.error('GET Products Error:', error);
      res.status(500).json({ error: 'Failed to retrieve products' });
    }
  }

  // ============================================
  // POST: Create New Product (Admin Only)
  // ============================================
  else if (req.method === 'POST') {
    // Verify admin authentication
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No token provided' });
    }

    let decoded;
    try {
      const token = authHeader.split(' ')[1];
      decoded = jwt.verify(token, JWT_SECRET);

      // Check if user is admin
      const [users] = await pool.query('SELECT role FROM users WHERE id = ?', [decoded.userId]);
      if (users.length === 0 || users[0].role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Validate request body
    const {
      name,
      category,
      description,
      base_price,
      image_url,
      is_available,
      is_featured
    } = req.body;

    if (!name || !category || !base_price) {
      return res.status(400).json({
        error: 'Missing required fields: name, category, base_price'
      });
    }

    // Validate category
    const validCategories = ['coffee', 'tea', 'frappe', 'specialty', 'food'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        error: `Invalid category. Must be one of: ${validCategories.join(', ')}`
      });
    }

    // Validate price
    if (isNaN(base_price) || base_price <= 0) {
      return res.status(400).json({ error: 'Invalid price value' });
    }

    try {
      const query = `
        INSERT INTO products 
        (name, category, description, base_price, image_url, is_available, is_featured)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await pool.query(query, [
        name,
        category,
        description || null,
        parseFloat(base_price),
        image_url || null,
        is_available !== false, // Default to true
        is_featured === true    // Default to false
      ]);

      res.status(201).json({
        message: 'Product created successfully',
        data: {
          id: result.insertId,
          name,
          category,
          description,
          base_price: parseFloat(base_price),
          image_url,
          is_available: is_available !== false,
          is_featured: is_featured === true,
          created_at: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('POST Product Error:', error);
      res.status(500).json({ error: 'Failed to create product' });
    }
  }

  // ============================================
  // Method Not Allowed
  // ============================================
  else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}
