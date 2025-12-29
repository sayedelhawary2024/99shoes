// src/db.js
const mongoose = require('mongoose');

const connectDB = () => {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Branches DB connected'))
    .catch(err => console.log('DB connection error:', err));
};

module.exports = connectDB;
