// pages/api/upload.js
import { IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'brewedway-secret-key';

// ⚠️ IMPORTANT: We must disable the default body parser for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // 1. Check Auth
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  
  let userId;
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    userId = decoded.userId;
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // 2. Setup Upload Directory
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // 3. Parse the File using formidable
  const form = new IncomingForm({
    uploadDir,
    keepExtensions: true,
    maxFileSize: 5 * 1024 * 1024, // 5MB limit
    filename: (name, ext, part, form) => {
      // Create unique filename: user-ID-timestamp.ext
      return `user-${userId}-${Date.now()}${ext}`;
    }
  });

  try {
    // Parse the incoming request
    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) {
          reject(err);
          return;
        }
        resolve([fields, files]);
      });
    });

    // Handle both array and single file formats
    const file = files.file?.[0] || files.file;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Get the filename from the uploaded file
    const filename = path.basename(file.filepath || file.path);
    
    // 4. Save path to Database
    // We save the path relative to the public folder (e.g., "/uploads/file.jpg")
    const publicPath = `/uploads/${filename}`;

    await pool.query('UPDATE users SET image_url = ? WHERE id = ?', [publicPath, userId]);

    // 5. Return the new image URL
    res.status(200).json({ 
      message: 'success', 
      imageUrl: publicPath 
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed: ' + error.message });
  }
}