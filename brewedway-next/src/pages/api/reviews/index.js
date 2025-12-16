// src/pages/api/reviews/index.js - UPDATED WITH DRINK DETAILS
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  // ============================================
  // GET: Retrieve All Reviews (PUBLIC - No Auth Required)
  // ============================================
  if (req.method === 'GET') {
    try {
      const { product_id, user_id, order_id, min_rating } = req.query;

      // Build dynamic query
      let query = `
        SELECT 
          r.*,
          u.name as user_name,
          u.image_url as user_image,
          o.id as order_id,
          o.total_amount
        FROM reviews r
        LEFT JOIN users u ON r.user_id = u.id
        LEFT JOIN orders o ON r.order_id = o.id
        WHERE 1=1
      `;
      const params = [];

      if (product_id) {
        query += ' AND r.product_id = ?';
        params.push(product_id);
      }

      if (user_id) {
        query += ' AND r.user_id = ?';
        params.push(user_id);
      }

      if (order_id) {
        query += ' AND r.order_id = ?';
        params.push(order_id);
      }

      if (min_rating) {
        query += ' AND r.rating >= ?';
        params.push(parseInt(min_rating));
      }

      query += ' ORDER BY r.created_at DESC';

      const [reviews] = await pool.query(query, params);

      // ============================================
      // NEW: Fetch drink details for each review
      // ============================================
      for (let review of reviews) {
        if (review.order_id) {
          // Get order items for this order
          const [orderItems] = await pool.query(
            'SELECT drink_name FROM order_items WHERE order_id = ? LIMIT 1',
            [review.order_id]
          );

          if (orderItems.length > 0) {
            // Parse drink name to extract details
            // Expected format: "Hot Espresso" or "Iced Latte"
            const drinkName = orderItems[0].drink_name || '';
            
            // Try to extract drink details from drink_name
            // You can enhance this parsing logic based on your naming convention
            const drinkDetails = parseDrinkName(drinkName);
            
            review.drink_details = drinkDetails;
          }
        }
      }

      // Calculate average rating if product_id is specified
      let averageRating = null;
      if (product_id) {
        const [avgResult] = await pool.query(
          'SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews FROM reviews WHERE product_id = ?',
          [product_id]
        );
        averageRating = {
          average: parseFloat(avgResult[0].avg_rating || 0).toFixed(1),
          total: avgResult[0].total_reviews
        };
      }

      res.status(200).json({
        message: 'success',
        data: reviews,
        count: reviews.length,
        ...(averageRating && { statistics: averageRating })
      });

    } catch (error) {
      console.error('GET Reviews Error:', error);
      res.status(500).json({ error: 'Failed to retrieve reviews' });
    }
  }

  // ============================================
  // POST: Create New Review (Authenticated)
  // ============================================
  else if (req.method === 'POST') {
    // Verify authentication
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

    // Validate request body
    const { 
      order_id, 
      product_id, 
      rating, 
      comment, 
      drink_details,
      is_trending_drink,
      celebrity_name,
      drink_name
    } = req.body;

    if (!rating) {
      return res.status(400).json({ error: 'Rating is required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (!order_id && !product_id) {
      return res.status(400).json({ error: 'Either order_id or product_id is required' });
    }

    try {
      // Verify order belongs to user (if order_id provided)
      if (order_id) {
        const [orders] = await pool.query(
          'SELECT * FROM orders WHERE id = ? AND user_id = ?',
          [order_id, userId]
        );
        if (orders.length === 0) {
          return res.status(403).json({ error: 'Order not found or unauthorized' });
        }
      }

      // Check if user already reviewed this product/order
      let checkQuery = 'SELECT * FROM reviews WHERE user_id = ?';
      const checkParams = [userId];

      if (order_id) {
        checkQuery += ' AND order_id = ?';
        checkParams.push(order_id);
      }
      if (product_id) {
        checkQuery += ' AND product_id = ?';
        checkParams.push(product_id);
      }

      const [existing] = await pool.query(checkQuery, checkParams);
      if (existing.length > 0) {
        return res.status(400).json({ error: 'You have already reviewed this item' });
      }

      // NEW: Store drink_details as JSON if provided
      const drinkDetailsJson = drink_details ? JSON.stringify(drink_details) : null;

      // Insert review with trending drink information
      const query = `
        INSERT INTO reviews 
        (user_id, order_id, product_id, rating, comment, drink_details, is_trending_drink, celebrity_name, drink_name)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const [result] = await pool.query(query, [
        userId,
        order_id || null,
        product_id || null,
        parseInt(rating),
        comment || null,
        drinkDetailsJson,
        is_trending_drink ? 1 : 0,
        celebrity_name || null,
        drink_name || null
      ]);

      // Get user info for response
      const [users] = await pool.query(
        'SELECT name, image_url FROM users WHERE id = ?',
        [userId]
      );

      res.status(201).json({
        message: 'Review created successfully',
        data: {
          id: result.insertId,
          user_id: userId,
          user_name: users[0].name,
          order_id: order_id || null,
          product_id: product_id || null,
          rating: parseInt(rating),
          comment: comment || null,
          drink_details: drink_details || null,
          created_at: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('POST Review Error:', error);
      res.status(500).json({ error: 'Failed to create review' });
    }
  }

  // ============================================
  // Method Not Allowed
  // ============================================
  else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}

// ============================================
// Helper Function: Parse Drink Name
// ============================================
function parseDrinkName(drinkName) {
  // Basic parsing - enhance based on your drink naming convention
  const details = {
    base: null,
    temperature: null,
    size: 'medium',
    milk: 'whole',
    sweetness: 50,
    syrups: [],
    toppings: []
  };

  if (!drinkName) return details;

  const lowerName = drinkName.toLowerCase();

  // Temperature
  if (lowerName.includes('hot')) {
    details.temperature = 'Hot';
  } else if (lowerName.includes('iced') || lowerName.includes('cold')) {
    details.temperature = 'Iced';
  }

  // Base
  if (lowerName.includes('espresso')) details.base = 'Espresso';
  else if (lowerName.includes('americano')) details.base = 'Americano';
  else if (lowerName.includes('latte')) details.base = 'Latte';
  else if (lowerName.includes('cappuccino')) details.base = 'Cappuccino';
  else if (lowerName.includes('mocha')) details.base = 'Mocha';
  else if (lowerName.includes('frappe')) details.base = 'Frappe';
  else if (lowerName.includes('matcha')) details.base = 'Matcha';
  else if (lowerName.includes('tea')) details.base = 'Tea';

  // Milk
  if (lowerName.includes('oat')) details.milk = 'Oat Milk';
  else if (lowerName.includes('almond')) details.milk = 'Almond Milk';
  else if (lowerName.includes('soy')) details.milk = 'Soy Milk';
  else if (lowerName.includes('skim')) details.milk = 'Skim Milk';

  // Syrups
  if (lowerName.includes('vanilla')) details.syrups.push('Vanilla');
  if (lowerName.includes('caramel')) details.syrups.push('Caramel');
  if (lowerName.includes('hazelnut')) details.syrups.push('Hazelnut');

  // Toppings
  if (lowerName.includes('whipped')) details.toppings.push('Whipped Cream');
  if (lowerName.includes('chocolate')) details.toppings.push('Chocolate Drizzle');

  return details;
}