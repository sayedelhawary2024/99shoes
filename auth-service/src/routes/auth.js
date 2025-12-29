// ../auth-service/src/routes/auth.js - النسخة الكاملة المحدثة مع دعم اختيار فرع موجود عند إضافة تاجر
const express = require('express');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const router = express.Router();

// Middleware للتحقق من أن المستخدم هو admin فقط
const adminMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ msg: 'لا يوجد توكن، الوصول مرفوض' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ msg: 'غير مصرح لك بالوصول إلى هذا المسار - مطلوب دور admin' });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error('Admin middleware error:', err);
    res.status(401).json({ msg: 'توكن غير صالح' });
  }
};

// Signup (لـ merchant أو client فقط - عامة)
router.post('/signup', async (req, res) => {
  const { name, emailOrPhone, password, role } = req.body;
  if (!name || !emailOrPhone || !password || !role) {
    return res.status(400).json({ msg: 'جميع الحقول مطلوبة: الاسم، الإيميل/الهاتف، كلمة المرور، والدور' });
  }
  if (!['merchant', 'client'].includes(role)) {
    return res.status(400).json({ msg: 'الدور غير صالح. يجب أن يكون merchant أو client' });
  }
  try {
    let user = await User.findOne({ emailOrPhone });
    if (user) {
      return res.status(400).json({ msg: 'هذا البريد أو رقم الهاتف مسجل مسبقاً' });
    }
    user = new User({ name, emailOrPhone, password, role });
    await user.save();
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ token });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ msg: 'خطأ في الخادم. حاول مرة أخرى لاحقاً.' });
  }
});

// Login (لجميع الأدوار: admin, merchant, client)
router.post('/login', async (req, res) => {
  const { emailOrPhone, password } = req.body;
  if (!emailOrPhone || !password) {
    return res.status(400).json({ msg: 'البريد/الهاتف وكلمة المرور مطلوبان' });
  }
  try {
    const user = await User.findOne({ emailOrPhone });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ msg: 'بيانات الدخول غير صحيحة' });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ msg: 'خطأ في الخادم' });
  }
});

// === روتات إدارة التجار (للأدمن فقط) ===

// جلب جميع التجار (بدون populate لأن الفرع مرتبط من الطرف الآخر عبر merchantId)
router.get('/merchants', adminMiddleware, async (req, res) => {
  try {
    const merchants = await User.find({ role: 'merchant' }).select('-password');
    res.json(merchants);
  } catch (err) {
    console.error('Get merchants error:', err);
    res.status(500).json({ msg: 'خطأ في جلب التجار' });
  }
});

// إضافة تاجر جديد (مع دعم اختيار فرع موجود أو إنشاء تلقائي)
router.post('/create-merchant', adminMiddleware, async (req, res) => {
  const { name, emailOrPhone, password, branchId } = req.body;
  if (!name || !emailOrPhone || !password) {
    return res.status(400).json({ msg: 'الاسم، البريد/الهاتف، وكلمة المرور مطلوبان' });
  }
  try {
    // تحقق من عدم التكرار
    let user = await User.findOne({ emailOrPhone });
    if (user) {
      return res.status(400).json({ msg: 'هذا البريد أو رقم الهاتف مسجل مسبقاً' });
    }

    // إنشاء التاجر
    user = new User({
      name,
      emailOrPhone,
      password,
      role: 'merchant'
    });
    await user.save();

    if (branchId) {
      // حالة 1: ربط بفرع موجود
      try {
        // تحقق من الفرع
        const branchRes = await axios.get(`http://72.60.186.188:5001/api/branches/${branchId}`, {
          headers: { Authorization: req.headers.authorization }
        });
        if (branchRes.data.merchantId) {
          await User.deleteOne({ _id: user._id });
          return res.status(400).json({ msg: 'هذا الفرع مرتبط بتاجر آخر بالفعل' });
        }

        // ربط الفرع بالتاجر الجديد عن طريق تحديث merchantId
        await axios.put(`http://72.60.186.188:5001/api/branches/${branchId}`, {
          merchantId: user._id
        }, {
          headers: { Authorization: req.headers.authorization }
        });

      } catch (err) {
        await User.deleteOne({ _id: user._id });
        return res.status(400).json({ msg: 'فشل ربط الفرع المحدد أو غير موجود' });
      }
    } else {
      // حالة 2: إنشاء فرع تلقائي
      try {
        await axios.post(
          'http://72.60.186.188:5001/api/branches',
          {
            name: `${name} - الفرع الرئيسي`,
            address: 'سيتم تحديث العنوان لاحقًا من قبل التاجر',
            phone: '0000000000',
            whatsapp: '0000000000',
            merchantId: user._id
          },
          {
            headers: {
              Authorization: req.headers.authorization,
              'Content-Type': 'application/json'
            }
          }
        );
      } catch (branchErr) {
        console.error('فشل إنشاء الفرع التلقائي:', branchErr);
        await User.deleteOne({ _id: user._id });
        return res.status(500).json({ msg: 'تم إنشاء التاجر لكن فشل إنشاء الفرع التلقائي' });
      }
    }

    res.status(201).json({
      msg: 'تم إضافة التاجر بنجاح وربطه بفرع',
      merchant: user
    });
  } catch (err) {
    console.error('Create merchant error:', err);
    res.status(500).json({ msg: 'خطأ في إضافة التاجر' });
  }
});

// تعديل تاجر موجود
router.put('/merchants/:id', adminMiddleware, async (req, res) => {
  const { name, emailOrPhone, password } = req.body;
  const { id } = req.params;
  if (!name && !emailOrPhone && !password) {
    return res.status(400).json({ msg: 'يجب تقديم حقل واحد على الأقل للتعديل' });
  }
  try {
    const merchant = await User.findOne({ _id: id, role: 'merchant' });
    if (!merchant) {
      return res.status(404).json({ msg: 'التاجر غير موجود' });
    }
    if (name) merchant.name = name;
    if (emailOrPhone && emailOrPhone !== merchant.emailOrPhone) {
      const existing = await User.findOne({ emailOrPhone });
      if (existing) {
        return res.status(400).json({ msg: 'هذا البريد أو رقم الهاتف مستخدم من قبل مستخدم آخر' });
      }
      merchant.emailOrPhone = emailOrPhone;
    }
    if (password) merchant.password = password; // سيتم تشفيرها في pre-save
    await merchant.save();
    res.json({ msg: 'تم تعديل التاجر بنجاح', merchant });
  } catch (err) {
    console.error('Update merchant error:', err);
    res.status(500).json({ msg: 'خطأ في تعديل التاجر' });
  }
});

// حذف تاجر
router.delete('/merchants/:id', adminMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const merchant = await User.findOne({ _id: id, role: 'merchant' });
    if (!merchant) {
      return res.status(404).json({ msg: 'التاجر غير موجود' });
    }
    // إلغاء ربط أي فروع مرتبطة به (اختياري)
    try {
      await axios.put('http://72.60.186.188:5001/api/branches/reset-merchant', {
        merchantId: id
      }, {
        headers: { Authorization: req.headers.authorization }
      });
    } catch (branchErr) {
      console.error('فشل إلغاء ربط الفروع:', branchErr);
    }

    await User.deleteOne({ _id: id });
    res.json({ msg: 'تم حذف التاجر بنجاح' });
  } catch (err) {
    console.error('Delete merchant error:', err);
    res.status(500).json({ msg: 'خطأ في حذف التاجر' });
  }
});

module.exports = router;
