// src/pages/api/reviews/[id].js
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  const { id } = req.query; // Get the review ID from the URL

  // ============================================
  // DELETE: Delete Specific Review (Authenticated & Authorized)
  // ============================================
  if (req.method === 'DELETE') {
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

    // 2. Perform Deletion
    try {
      // Deletes the review ONLY IF the review's ID matches AND the user_id 
      // matches the authenticated user. This ensures a user can only delete their own reviews.
      const query = `
        DELETE FROM reviews 
        WHERE id = ? AND user_id = ?
      `;

      const [result] = await pool.query(query, [id, userId]);

      if (result.affectedRows === 0) {
        // If 0 rows were affected, the review either doesn't exist or doesn't belong to the user
        // (404 Not Found or 403 Forbidden is appropriate here)
        return res.status(404).json({ error: 'Review not found or unauthorized' });
      }

      res.status(200).json({
        message: 'Review deleted successfully',
        review_id: id
      });

    } catch (error) {
      console.error('DELETE Review Error:', error);
      res.status(500).json({ error: 'Failed to delete review' });
    }
  }

  // ============================================
  // Method Not Allowed
  // ============================================
  else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}