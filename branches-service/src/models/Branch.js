// ../branches-service/src/models/Branch.js - النسخة الكاملة المعدلة والمحدثة
const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'اسم الفرع مطلوب'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'العنوان مطلوب'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'رقم التليفون مطلوب']
  },
  whatsapp: {
    type: String,
    required: [true, 'رقم الواتساب مطلوب']
  },
  image: {
    type: String,
    required: false, // لم نعد نجبر الصورة لأن الفرع التلقائي قد لا يحتوي على صورة في البداية
    default: '/uploads/default-branch.jpg' // صورة افتراضية عند عدم رفع صورة
  },
  merchantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // يشير إلى جدول User في auth-service (التاجر صاحب الفرع)
    default: null,
    index: true // لتحسين أداء البحث حسب التاجر
  }
}, {
  timestamps: true // createdAt و updatedAt تلقائيًا
});

// فهرس إضافي لتسريع البحث عن فروع تاجر معين
branchSchema.index({ merchantId: 1 });

module.exports = mongoose.model('Branch', branchSchema);
