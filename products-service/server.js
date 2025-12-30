// products-service/server.js - النسخة الكاملة المعدلة والمحدثة لدعم الألوان + مقاسات + كميات لكل لون، مع validation كامل، logs واضحة، واتصال آمن بـ MongoDB
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// اتصال بـ MongoDB مع خيارات محسنة لتجنب timeout و logs واضحة
console.log('جاري الاتصال بـ MongoDB على:', process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10, // لتحسين الأداء
})
  .then(() => {
    console.log('✅ تم الاتصال بنجاح بقاعدة البيانات products_db');
  })
  .catch((err) => {
    console.error('❌ فشل الاتصال بـ MongoDB:', err.message);
    console.error('تأكد إن خدمة mongo شغالة وإن الـ URI صحيح. جرب docker logs mongo');
    process.exit(1);
  });

// إنشاء مجلد الرفع إذا مش موجود
const uploadDir = path.join(__dirname, 'uploads/products');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('تم إنشاء مجلد الرفع:', uploadDir);
}

// إعداد Multer لتخزين الملفات
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// نموذج المنتج - محدث لدعم الألوان مع مقاسات وكميات
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['حريمي', 'رجالي', 'أطفالي'], required: true },
  price: { type: Number, required: true },
  description: { type: String },
  branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
  images: [{ type: String }], // روابط الصور
  videos: [{ type: String }], // روابط الفيديوهات
  colors: [
    {
      color: { type: String, required: true },
      sizes: [
        {
          size: { type: Number, min: 17, max: 50, required: true },
          quantity: { type: Number, min: 0, required: true }
        }
      ]
    }
  ]
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

// Middleware التحقق من التوكن
const authenticate = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'غير مصرح: توكن مفقود أو غير صالح' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('خطأ في التحقق من التوكن:', err.message);
    res.status(401).json({ message: 'توكن غير صالح أو منتهي الصلاحية' });
  }
};

// عرض الملفات المرفوعة
app.use('/uploads/products', express.static(uploadDir));

// إضافة أو تعديل منتج
app.post('/api/products', authenticate, (req, res, next) => {
  upload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'videos', maxCount: 5 }
  ])(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      console.error('Multer error:', err);
      return res.status(400).json({ message: 'خطأ في رفع الملفات', error: err.message });
    } else if (err) {
      console.error('Unknown upload error:', err);
      return res.status(500).json({ message: 'خطأ غير متوقع أثناء الرفع', error: err.message });
    }
    next();
  });
}, async (req, res) => {
  if (req.user.role !== 'merchant') {
    return res.status(403).json({ message: 'غير مصرح: يجب أن تكون تاجر' });
  }

  try {
    console.log('req.body:', req.body);
    console.log('req.files:', req.files);

    const { name, type, price, description, branchId, colors } = req.body;

    if (!name || !type || !price || !branchId) {
      return res.status(400).json({ message: 'الحقول الأساسية مطلوبة: name, type, price, branchId' });
    }

    let parsedColors = [];
    if (colors) {
      try {
        parsedColors = JSON.parse(colors);
        if (!Array.isArray(parsedColors)) {
          return res.status(400).json({ message: 'حقل colors يجب أن يكون مصفوفة' });
        }
        // validation لكل لون
        for (const colorItem of parsedColors) {
          if (!colorItem.color || !Array.isArray(colorItem.sizes)) {
            return res.status(400).json({ message: 'كل لون يجب أن يحتوي على color و sizes مصفوفة' });
          }
          for (const sizeItem of colorItem.sizes) {
            if (!sizeItem.size || sizeItem.quantity === undefined) {
              return res.status(400).json({ message: 'كل مقاس يجب أن يحتوي على size و quantity' });
            }
          }
        }
      } catch (parseErr) {
        return res.status(400).json({ message: 'حقل colors يجب أن يكون JSON صالح' });
      }
    } else {
      return res.status(400).json({ message: 'يجب إضافة لون واحد على الأقل مع مقاساته' });
    }

    const images = req.files?.images 
      ? req.files.images.map(file => `/uploads/products/${file.filename}`)
      : [];

    const videos = req.files?.videos 
      ? req.files.videos.map(file => `/uploads/products/${file.filename}`)
      : [];

    const product = new Product({
      name,
      type,
      price: Number(price),
      description,
      branchId,
      colors: parsedColors,
      images,
      videos
    });

    await product.save();
    console.log('تم إضافة المنتج بنجاح:', product._id);
    res.status(201).json(product);
  } catch (err) {
    console.error('خطأ في إضافة المنتج:', err);
    res.status(400).json({
      message: 'فشل إضافة المنتج',
      error: err.message || 'خطأ غير معروف'
    });
  }
});

// تعديل منتج موجود (PUT)
app.put('/api/products/:id', authenticate, (req, res, next) => {
  upload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'videos', maxCount: 5 }
  ])(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: 'خطأ في رفع الملفات', error: err.message });
    } else if (err) {
      return res.status(500).json({ message: 'خطأ غير متوقع أثناء الرفع', error: err.message });
    }
    next();
  });
}, async (req, res) => {
  if (req.user.role !== 'merchant') {
    return res.status(403).json({ message: 'غير مصرح' });
  }

  try {
    const productId = req.params.id;
    const updates = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'المنتج غير موجود' });
    }

    // تحقق من ملكية الفرع (اختياري، لكن موصى به)
    if (product.branchId.toString() !== updates.branchId) {
      return res.status(403).json({ message: 'غير مصرح بتعديل هذا المنتج' });
    }

    if (updates.colors) {
      updates.colors = JSON.parse(updates.colors);
    }

    if (req.files?.images) {
      updates.images = req.files.images.map(file => `/uploads/products/${file.filename}`);
    }
    if (req.files?.videos) {
      updates.videos = req.files.videos.map(file => `/uploads/products/${file.filename}`);
    }

    Object.assign(product, updates);
    await product.save();

    res.json(product);
  } catch (err) {
    console.error('خطأ في تعديل المنتج:', err);
    res.status(400).json({ message: 'فشل تعديل المنتج', error: err.message });
  }
});

// حذف منتج
app.delete('/api/products/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'merchant') {
    return res.status(403).json({ message: 'غير مصرح' });
  }

  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'المنتج غير موجود' });
    }
    res.json({ message: 'تم حذف المنتج بنجاح' });
  } catch (err) {
    console.error('خطأ في حذف المنتج:', err);
    res.status(500).json({ message: 'فشل حذف المنتج' });
  }
});

// جلب المنتجات
app.get('/api/products', authenticate, async (req, res) => {
  const { branchId } = req.query;
  if (!branchId) {
    return res.status(400).json({ message: 'branchId مطلوب' });
  }
  try {
    const products = await Product.find({ branchId });
    res.json(products);
  } catch (err) {
    console.error('خطأ في جلب المنتجات:', err);
    res.status(500).json({ message: 'فشل جلب المنتجات', error: err.message });
  }
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`Products service running on port ${PORT}`);
  console.log(`مجلد الرفع: ${uploadDir}`);
});
