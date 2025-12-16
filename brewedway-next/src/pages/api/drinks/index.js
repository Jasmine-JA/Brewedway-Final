// src/pages/api/drinks/index.js
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

// const JWT_SECRET = 'your-secret-key-change-this'; // Must match login.js!

const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  // 1. Security Check (Verify Token)
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  
  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // 2. GET: Fetch User's Drinks
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM saved_drinks WHERE user_id = ? ORDER BY created_at DESC', 
        [decoded.userId]
      );

      // Format data (DB is snake_case -> Frontend is camelCase)
      const formattedDrinks = rows.map(drink => ({
        id: drink.id,
        displayName: drink.name,
        base: drink.base,
        milk: drink.milk,
        // Safely parse JSON strings back to arrays
        syrup: typeof drink.syrups === 'string' ? JSON.parse(drink.syrups) : drink.syrups,
        toppings: typeof drink.toppings === 'string' ? JSON.parse(drink.toppings) : drink.toppings,
        price: parseFloat(drink.total_price),
        sweetness: 50, // Default if column missing, or add sweetness to DB if needed
        dateSaved: new Date(drink.created_at).toLocaleDateString()
      }));

      res.status(200).json({ message: 'success', data: formattedDrinks });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Database error' });
    }
  } 
  
  // 3. POST: Save a New Drink
  else if (req.method === 'POST') {
    const { displayName, base, milk, syrup, toppings, price } = req.body;

    try {
      const query = `
        INSERT INTO saved_drinks 
        (user_id, name, base, milk, syrups, toppings, total_price) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await pool.query(query, [
        decoded.userId,
        displayName || 'Custom Brew',
        base,
        milk,
        JSON.stringify(syrup || []),     // Convert array to JSON string for MySQL
        JSON.stringify(toppings || []),  // Convert array to JSON string for MySQL
        price
      ]);

      res.status(201).json({
        message: 'success',
        data: {
          id: result.insertId,
          displayName,
          price,
          dateSaved: new Date().toLocaleDateString()
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to save drink' });
    }
  } 
  
  else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}