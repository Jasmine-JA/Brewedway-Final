// src/pages/api/drinks/[id].js
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

// const JWT_SECRET = 'your-secret-key-change-this';
const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  const { id } = req.query; // Get ID from URL

  // Security Check
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    
    // DELETE DRINK
    if (req.method === 'DELETE') {
      const [result] = await pool.query(
        'DELETE FROM saved_drinks WHERE id = ? AND user_id = ?', 
        [id, decoded.userId]
      );
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found or unauthorized' });
      return res.status(200).json({ message: 'success' });
    }

    // UPDATE DRINK (PUT)
    if (req.method === 'PUT') {
      const { displayName, price } = req.body;
      const [result] = await pool.query(
        'UPDATE saved_drinks SET name = ?, total_price = ? WHERE id = ? AND user_id = ?',
        [displayName, price, id, decoded.userId]
      );
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found or unauthorized' });
      return res.status(200).json({ message: 'success' });
    }

  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}