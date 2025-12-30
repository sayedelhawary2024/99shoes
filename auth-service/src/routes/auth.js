// auth-service/src/routes/auth.js - النسخة النهائية الكاملة والصحيحة
const express = require('express');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const router = express.Router();

// عنوان branches-service داخل Docker network (يفضل ده عن الـ IP)
const BRANCHES_SERVICE_URL = process.env.BRANCHES_SERVICE_URL || 'http://branches-service:5001';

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

// Login (لجميع الأدوار)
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

// جلب جميع التجار
router.get('/merchants', adminMiddleware, async (req, res) => {
  try {
    const merchants = await User.find({ role: 'merchant' }).select('-password');
    res.json(merchants);
  } catch (err) {
    console.error('Get merchants error:', err);
    res.status(500).json({ msg: 'خطأ في جلب التجار' });
  }
});

// إضافة تاجر جديد (مع دعم ربط فرع موجود أو إنشاء تلقائي)
router.post('/create-merchant', adminMiddleware, async (req, res) => {
  const { name, emailOrPhone, password, branchId } = req.body;
  if (!name || !emailOrPhone || !password) {
    return res.status(400).json({ msg: 'الاسم، البريد/الهاتف، وكلمة المرور مطلوبان' });
  }

  try {
    let user = await User.findOne({ emailOrPhone });
    if (user) {
      return res.status(400).json({ msg: 'هذا البريد أو رقم الهاتف مسجل مسبقاً' });
    }

    user = new User({ name, emailOrPhone, password, role: 'merchant' });
    await user.save();

    let branchMsg = '';
    let branchLinked = false;

    if (branchId) {
      try {
        const branchRes = await axios.get(`${BRANCHES_SERVICE_URL}/api/branches/${branchId}`, {
          headers: { Authorization: req.headers.authorization }
        });
        const branch = branchRes.data;

        if (branch.merchantId) {
          branchMsg = 'الفرع المختار مرتبط بتاجر آخر. تم إنشاء فرع تلقائي بدلاً منه.';
        } else {
          await axios.put(`${BRANCHES_SERVICE_URL}/api/branches/${branchId}`, {
            merchantId: user._id
          }, {
            headers: {
              Authorization: req.headers.authorization,
              'Content-Type': 'application/json'
            }
          });
          branchLinked = true;
          branchMsg = 'تم ربط التاجر بالفرع المختار بنجاح.';
        }
      } catch (err) {
        console.error('فشل ربط الفرع المختار:', err.response?.data || err.message);
        branchMsg = 'فشل ربط الفرع المختار. تم إنشاء فرع تلقائي.';
      }
    }

    if (!branchLinked) {
      try {
        await axios.post(`${BRANCHES_SERVICE_URL}/api/branches`, {
          name: `${name} - الفرع الرئيسي`,
          address: 'سيتم تحديث العنوان لاحقًا من قبل التاجر',
          phone: '0000000000',
          whatsapp: '0000000000',
          merchantId: user._id
        }, {
          headers: {
            Authorization: req.headers.authorization,
            'Content-Type': 'application/json'
          }
        });
        branchMsg = branchMsg || 'تم إنشاء فرع تلقائي بنجاح.';
      } catch (err) {
        console.error('فشل إنشاء الفرع التلقائي:', err.response?.data || err.message);
        branchMsg = branchMsg || 'فشل إنشاء الفرع التلقائي. يمكن للتاجر إنشاؤه يدويًا لاحقًا.';
      }
    }

    res.status(201).json({
      msg: `تم إضافة التاجر بنجاح. ${branchMsg}`,
      merchant: user
    });
  } catch (err) {
    console.error('Create merchant error:', err);
    res.status(500).json({ msg: 'خطأ في إضافة التاجر' });
  }
});

// تعديل تاجر موجود (مع دعم تغيير الفرع)
router.put('/merchants/:id', adminMiddleware, async (req, res) => {
  const { name, emailOrPhone, password, branchId } = req.body;
  const { id } = req.params;

  if (!name && !emailOrPhone && !password && branchId === undefined) {
    return res.status(400).json({ msg: 'يجب تقديم حقل واحد على الأقل للتعديل' });
  }

  try {
    const merchant = await User.findOne({ _id: id, role: 'merchant' });
    if (!merchant) {
      return res.status(404).json({ msg: 'التاجر غير موجود' });
    }

    // تحديث البيانات الأساسية
    if (name) merchant.name = name;
    if (emailOrPhone && emailOrPhone !== merchant.emailOrPhone) {
      const existing = await User.findOne({ emailOrPhone });
      if (existing) {
        return res.status(400).json({ msg: 'هذا البريد أو رقم الهاتف مستخدم من قبل مستخدم آخر' });
      }
      merchant.emailOrPhone = emailOrPhone;
    }
    if (password) merchant.password = password; // سيُشفر في pre-save

    // إذا تم إرسال branchId (حتى لو فارغ للإزالة)
    if (branchId !== undefined) {
      try {
        // جلب الفرع الحالي للتاجر
        const currentRes = await axios.get(`${BRANCHES_SERVICE_URL}/api/branches`, {
          headers: { Authorization: req.headers.authorization },
          params: { merchantId: id }
        });
        const currentBranch = currentRes.data[0];

        // إلغاء ربط الفرع القديم
        if (currentBranch) {
          await axios.put(`${BRANCHES_SERVICE_URL}/api/branches/${currentBranch._id}`, {
            merchantId: null
          }, {
            headers: {
              Authorization: req.headers.authorization,
              'Content-Type': 'application/json'
            }
          });
        }

        // ربط فرع جديد إذا تم اختياره
        if (branchId) {
          const newBranchRes = await axios.get(`${BRANCHES_SERVICE_URL}/api/branches/${branchId}`, {
            headers: { Authorization: req.headers.authorization }
          });
          const newBranch = newBranchRes.data;

          if (newBranch.merchantId) {
            return res.status(400).json({ msg: 'الفرع الجديد مرتبط بتاجر آخر' });
          }

          await axios.put(`${BRANCHES_SERVICE_URL}/api/branches/${branchId}`, {
            merchantId: id
          }, {
            headers: {
              Authorization: req.headers.authorization,
              'Content-Type': 'application/json'
            }
          });
        }
      } catch (err) {
        console.error('خطأ في تعديل ربط الفرع:', err.response?.data || err.message);
        return res.status(500).json({ msg: 'خطأ في تحديث ربط الفرع' });
      }
    }

    await merchant.save();
    res.json({ msg: 'تم تعديل التاجر بنجاح', merchant });
  } catch (err) {
    console.error('Update merchant error:', err);
    res.status(500).json({ msg: 'خطأ في تعديل التاجر' });
  }
});

// حذف تاجر (مع إلغاء ربط أي فروع مرتبطة به)
router.delete('/merchants/:id', adminMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const merchant = await User.findOne({ _id: id, role: 'merchant' });
    if (!merchant) {
      return res.status(404).json({ msg: 'التاجر غير موجود' });
    }

    // إلغاء ربط جميع الفروع المرتبطة بهذا التاجر
    try {
      const branchesRes = await axios.get(`${BRANCHES_SERVICE_URL}/api/branches`, {
        headers: { Authorization: req.headers.authorization },
        params: { merchantId: id }
      });
      const branches = branchesRes.data;
      for (const branch of branches) {
        await axios.put(`${BRANCHES_SERVICE_URL}/api/branches/${branch._id}`, {
          merchantId: null
        }, {
          headers: {
            Authorization: req.headers.authorization,
            'Content-Type': 'application/json'
          }
        });
      }
    } catch (err) {
      console.error('فشل إلغاء ربط الفروع عند الحذف:', err.response?.data || err.message);
      // لا نوقف الحذف بسبب فشل إلغاء الربط
    }

    await User.deleteOne({ _id: id });
    res.json({ msg: 'تم حذف التاجر بنجاح' });
  } catch (err) {
    console.error('Delete merchant error:', err);
    res.status(500).json({ msg: 'خطأ في حذف التاجر' });
  }
});

module.exports = router;
