// ../branches-service/src/routes/branches.js - النسخة الكاملة المحدثة والمتوافقة مع النظام الجديد
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

const {
  createBranch,
  getBranches,
  getBranchById,
  updateBranch,
  deleteBranch
} = require('../controllers/branchController');

const { protect } = require('../middleware/authMiddleware');

// إعداد multer لحفظ الصور في مجلد uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'src/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// جلب كل الفروع (مخصص حسب دور المستخدم: Admin يشوف الكل، Merchant فرعه فقط، Client الكل للعرض)
router.get('/', protect, getBranches);

// جلب فرع معين بالـ ID (مفيد للتحقق من الملكية أو عرض تفاصيل)
router.get('/:id', protect, getBranchById);

// إضافة فرع جديد
// - الأدمن يقدر يضيف فرع لأي تاجر أو بدون تاجر
// - التاجر يقدر يضيف فرعه الأول فقط (سيتم التحقق داخل الـ controller)
router.post('/', protect, upload.single('image'), createBranch);

// تعديل فرع موجود
// - الأدمن يعدل أي فرع
// - التاجر يعدل فرعه الخاص فقط (التحقق داخل الـ controller)
router.put('/:id', protect, upload.single('image'), updateBranch);

// حذف فرع
// - الأدمن يحذف أي فرع
// - التاجر يحذف فرعه الخاص فقط (التحقق داخل الـ controller)
router.delete('/:id', protect, deleteBranch);

module.exports = router;
