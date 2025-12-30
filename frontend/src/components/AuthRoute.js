// src/components/AuthRoute.js - محدث لـ React Router v6
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const AuthRoute = () => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = jwtDecode(token);

    // تحقق اختياري من انتهاء صلاحية التوكن
    if (decoded.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return <Navigate to="/login" replace />;
    }
  } catch (error) {
    localStorage.removeItem('token');
    return <Navigate to="/login" replace />;
  }

  // إذا كان التوكن صالحاً، اعرض الصفحات الفرعية (المحمية)
  return <Outlet />;
};

export default AuthRoute;
