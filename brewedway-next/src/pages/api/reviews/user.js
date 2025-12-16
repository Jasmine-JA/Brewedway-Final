// src/pages/api/reviews/user.js
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  // ============================================
  // GET: Retrieve Current User's Reviews (Authenticated)
  // ============================================
  if (req.method === 'GET') {
    // 1. Verify Authentication
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No token provided' });
    }

    let userId;
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.userId;
    } catch (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // 2. Fetch User's Reviews
    try {
      const query = `
        SELECT 
          r.id,
          r.order_id,
          r.product_id,
          r.rating,
          r.comment,
          r.drink_details,
          r.created_at,
          r.updated_at,
          o.total_amount,
          o.status as order_status
        FROM reviews r
        LEFT JOIN orders o ON r.order_id = o.id
        WHERE r.user_id = ?
        ORDER BY r.created_at DESC
      `;

      const [reviews] = await pool.query(query, [userId]);

      // Parse drink_details JSON if it exists
      const processedReviews = reviews.map(review => ({
        ...review,
        drink_details: review.drink_details ? 
          (typeof review.drink_details === 'string' ? 
            JSON.parse(review.drink_details) : 
            review.drink_details) : 
          null
      }));

      res.status(200).json({
        message: 'success',
        data: processedReviews,
        count: processedReviews.length
      });

    } catch (error) {
      console.error('GET User Reviews Error:', error);
      res.status(500).json({ error: 'Failed to retrieve user reviews' });
    }
  }

  // ============================================
  // Method Not Allowed
  // ============================================
  else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}