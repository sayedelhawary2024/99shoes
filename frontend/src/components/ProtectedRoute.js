// src/components/ProtectedRoute.js - محدث لـ React Router v6 (للأدمن فقط)
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const ProtectedRoute = () => {
  const token = localStorage.getItem('token');

  // إذا لم يكن هناك توكن → إعادة توجيه إلى تسجيل الدخول
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);

    // تحقق اختياري من انتهاء صلاحية التوكن
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return <Navigate to="/login" replace />;
    }

    // تحقق من الدور: يجب أن يكون admin
    if (decoded.role !== 'admin') {
      // يمكنك تغيير التوجيه إلى /dashboard إذا كان merchant عادي
      return <Navigate to="/login" replace />;
      // أو: return <Navigate to="/dashboard" replace />;
    }

    // إذا كان admin وكل شيء سليم → اعرض الصفحات الفرعية (المحمية)
    return <Outlet />;

  } catch (error) {
    // في حالة توكن تالف أو غير صالح
    localStorage.removeItem('token');
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;
