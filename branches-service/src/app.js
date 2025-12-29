// src/app.js
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const branchRoutes = require('./routes/branches');
const path = require('path');
require('dotenv').config();

connectDB();

const app = express();

// CORS نفس الإعدادات اللي عندك
const allowedOrigins = [
  'http://72.60.186.188:3000',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

app.use(express.json());

// مجلد الصور يبقى متاح عام
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// الروتس
app.use('/api/branches', branchRoutes);

const PORT = process.env.PORT || 5001; // بورت مختلف عن الـ auth

app.listen(PORT, () => {
  console.log(`Branches service running on port ${PORT}`);
});
