// ../branches-service/src/controllers/branchController.js - النسخة الكاملة المحدثة مع عرض جميع الفروع للتاجر أيضًا
const Branch = require('../models/Branch');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// جلب فرع واحد بالـ ID (للتحقق من الوجود أو العرض)
exports.getBranchById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'معرف الفرع غير صالح' });
    }
    const branch = await Branch.findById(id);
    if (!branch) {
      return res.status(404).json({ message: 'الفرع غير موجود' });
    }
    res.json(branch);
  } catch (error) {
    console.error('Get branch by ID error:', error);
    res.status(500).json({ message: 'خطأ في السيرفر', error: error.message });
  }
};

// إضافة فرع جديد
exports.createBranch = async (req, res) => {
  try {
    const { name, address, phone, whatsapp, merchantId } = req.body;
    // التحقق من الحقول الأساسية
    if (!name || !address || !phone || !whatsapp) {
      return res.status(400).json({ message: 'اسم الفرع، العنوان، التليفون، والواتساب مطلوبة' });
    }
    // تحديد الصورة: إما مرفوعة أو افتراضية
    let image = '/uploads/default-branch.jpg';
    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }
    // تحديد merchantId بناءً على الدور
    let finalMerchantId = null;
    if (req.user.role === 'merchant') {
      // التاجر: يمكنه إنشاء فرع واحد فقط
      const existingBranch = await Branch.findOne({ merchantId: req.user._id });
      if (existingBranch) {
        return res.status(400).json({ message: 'لديك فرع بالفعل. يرجى تعديله بدلاً من إنشاء جديد.' });
      }
      finalMerchantId = req.user._id;
    } else if (req.user.role === 'admin') {
      // الأدمن يمكنه تحديد merchantId اختياريًا
      if (merchantId) {
        if (!mongoose.Types.ObjectId.isValid(merchantId)) {
          return res.status(400).json({ message: 'معرف التاجر غير صالح' });
        }
        finalMerchantId = merchantId;
      }
    } else {
      // أدوار أخرى (مثل client) لا يمكنها إنشاء فروع
      return res.status(403).json({ message: 'غير مصرح لك بإضافة فرع' });
    }
    const branch = new Branch({
      name,
      address,
      phone,
      whatsapp,
      image,
      merchantId: finalMerchantId
    });
    await branch.save();
    res.status(201).json({ message: 'تم إضافة الفرع بنجاح', branch });
  } catch (error) {
    console.error('Create branch error:', error);
    res.status(500).json({ message: 'خطأ في السيرفر', error: error.message });
  }
};

// جلب جميع الفروع (مخصص حسب دور المستخدم - التاجر الآن يرى الكل مثل العميل والأدمن)
exports.getBranches = async (req, res) => {
  try {
    let query = {};
    // دعم فلتر merchantId من query params
    if (req.query.merchantId) {
      if (req.query.merchantId === 'null') {
        query.merchantId = null; // فلتر خاص للفروع غير المرتبطة
      } else {
        query.merchantId = req.query.merchantId;
      }
    }
    let branches;
    if (req.user.role === 'admin' || req.user.role === 'merchant') {
      branches = await Branch.find(query).sort({ createdAt: -1 }); // يرى الكل مع merchantId
    } else {
      branches = await Branch.find({})
        .select('name address phone whatsapp image createdAt') // العميل يرى بدون merchantId
        .sort({ createdAt: -1 });
    }
    res.json(branches);
  } catch (error) {
    console.error('Get branches error:', error);
    res.status(500).json({ message: 'خطأ في السيرفر', error: error.message });
  }
};

// تعديل فرع موجود
exports.updateBranch = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, phone, whatsapp } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'معرف الفرع غير صالح' });
    }
    const branch = await Branch.findById(id);
    if (!branch) {
      return res.status(404).json({ message: 'الفرع غير موجود' });
    }
    // التحقق من الصلاحية: الأدمن يعدل أي فرع، التاجر يعدل فرعه فقط
    if (req.user.role !== 'admin') {
      if (!branch.merchantId || branch.merchantId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'غير مصرح لك بتعديل هذا الفرع' });
      }
    }
    // تحديث الحقول النصية إذا وجدت
    if (name) branch.name = name;
    if (address) branch.address = address;
    if (phone) branch.phone = phone;
    if (whatsapp) branch.whatsapp = whatsapp;
    // تحديث الصورة إذا تم رفع صورة جديدة
    if (req.file) {
      // حذف الصورة القديمة إذا لم تكن الافتراضية
      if (branch.image && branch.image !== '/uploads/default-branch.jpg') {
        const oldImagePath = path.join(__dirname, '..', branch.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      branch.image = `/uploads/${req.file.filename}`;
    }
    await branch.save();
    res.json({ message: 'تم تعديل الفرع بنجاح', branch });
  } catch (error) {
    console.error('Update branch error:', error);
    res.status(500).json({ message: 'خطأ في السيرفر', error: error.message });
  }
};

// حذف فرع
exports.deleteBranch = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'معرف الفرع غير صالح' });
    }
    const branch = await Branch.findById(id);
    if (!branch) {
      return res.status(404).json({ message: 'الفرع غير موجود' });
    }
    // التحقق من الصلاحية
    if (req.user.role !== 'admin') {
      if (!branch.merchantId || branch.merchantId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'غير مصرح لك بحذف هذا الفرع' });
      }
    }
    // حذف الصورة من الديسك إذا لم تكن افتراضية
    if (branch.image && branch.image !== '/uploads/default-branch.jpg') {
      const imagePath = path.join(__dirname, '..', branch.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    await Branch.findByIdAndDelete(id);
    res.json({ message: 'تم حذف الفرع بنجاح' });
  } catch (error) {
    console.error('Delete branch error:', error);
    res.status(500).json({ message: 'خطأ في السيرفر', error: error.message });
  }
};
