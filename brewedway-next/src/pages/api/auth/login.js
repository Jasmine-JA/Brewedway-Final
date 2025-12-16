// src/pages/api/auth/login.js
import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'brewedway-secret-key';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, password } = req.body;

  try {
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'User not found', field: 'email' });
    }

    const user = users[0];
    // FIX: Use 'password' column (not password_hash)
    const match = await bcrypt.compare(password, user.password);
    
    if (!match) {
      return res.status(401).json({ error: 'Incorrect password', field: 'password' });
    }

    // Generate Token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({ 
      message: 'success',
      token,
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role, 
        image: user.image_url 
      }
    });

  } catch (error) {
    console.error('Login API Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}