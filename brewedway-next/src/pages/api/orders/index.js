// src/pages/api/orders/index.js
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  // ============================================
  // 1. SECURITY CHECK - Verify JWT Token
  // ============================================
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

  // ============================================
  // 2. GET: Fetch Order History
  // ============================================
  if (req.method === 'GET') {
    try {
      // Get all orders for this user, newest first
      const [orders] = await pool.query(
        `SELECT 
          id, 
          user_id, 
          total_amount, 
          status, 
          created_at, 
          updated_at 
        FROM orders 
        WHERE user_id = ? 
        ORDER BY created_at DESC`,
        [userId]
      );
      
      // Optional: Get order items for each order (if you want to display them)
      // This part is commented out for better performance
      // Uncomment if you need full order details
      /*
      for (let order of orders) {
        const [items] = await pool.query(
          'SELECT * FROM order_items WHERE order_id = ?',
          [order.id]
        );
        order.items = items;
      }
      */
      
      res.status(200).json({ 
        message: 'success', 
        data: orders,
        count: orders.length
      });

    } catch (error) {
      console.error('GET Orders Error:', error);
      res.status(500).json({ error: 'Database error fetching orders' });
    }
  }

  // ============================================
  // 3. POST: Place a New Order (Checkout)
  // ============================================
  else if (req.method === 'POST') {
    const { items, totalAmount } = req.body;

    // Validation
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    if (!totalAmount || totalAmount <= 0) {
      return res.status(400).json({ error: 'Invalid total amount' });
    }

    // Use database transaction for data integrity
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // ============================================
      // A. CREATE ORDER RECORD
      // ============================================
      // 🎯 KEY CHANGE: Status is 'completed' instead of 'pending'
      // This allows immediate review without delivery system
      const [orderResult] = await connection.query(
        `INSERT INTO orders 
         (user_id, total_amount, status) 
         VALUES (?, ?, ?)`,
        [userId, totalAmount, 'completed'] // ← 'completed' for instant reviews
      );
      
      const orderId = orderResult.insertId;

      // ============================================
      // B. CREATE ORDER ITEMS
      // ============================================
      for (const item of items) {
        // Extract drink details for order_items table
        const drinkName = item.displayName || item.name || 'Custom Drink';
        const quantity = item.quantity || 1;
        const price = item.price || 0;

        await connection.query(
          `INSERT INTO order_items 
           (order_id, drink_name, quantity, price_at_purchase) 
           VALUES (?, ?, ?, ?)`,
          [orderId, drinkName, quantity, price]
        );
      }

      // Commit transaction
      await connection.commit();

      // ============================================
      // C. RETURN SUCCESS RESPONSE
      // ============================================
      res.status(201).json({ 
        message: 'success', 
        orderId: orderId,
        status: 'completed',
        total_amount: totalAmount,
        items_count: items.length
      });

    } catch (error) {
      // Rollback transaction on error
      await connection.rollback();
      console.error('POST Order Error:', error);
      res.status(500).json({ error: 'Failed to place order' });
    } finally {
      // Always release the connection back to the pool
      connection.release();
    }
  }

  // ============================================
  // 4. METHOD NOT ALLOWED
  // ============================================
  else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}