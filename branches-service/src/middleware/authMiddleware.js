const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = decoded; // إضافة بيانات اليوزر (id, role, etc.)

      next();
    } catch (error) {
      return res.status(401).json({ message: 'غير مصرح - التوكن غير صالح' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'غير مصرح - لا يوجد توكن' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'ممنوع - هذه الصلاحية للأدمن فقط' });
  }
};

module.exports = { protect, adminOnly };
