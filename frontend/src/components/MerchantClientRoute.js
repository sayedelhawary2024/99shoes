// src/components/MerchantClientRoute.js - روت محمي للتاجر والعميل فقط
import React from 'react';
import { Route, Redirect } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // الصيغة الصحيحة للإصدارات الجديدة

const MerchantClientRoute = ({ component: Component, ...rest }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Redirect to="/login" />;
  }

  try {
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000;

    // تحقق من انتهاء التوكن
    if (decoded.exp < currentTime) {
      localStorage.removeItem('token');
      return <Redirect to="/login" />;
    }

    // السماح فقط لـ merchant أو client
    if (decoded.role === 'merchant' || decoded.role === 'client') {
      return <Route {...rest} render={(props) => <Component {...props} />} />;
    }

    // لو admin → يروح لصفحة الأدمن
    if (decoded.role === 'admin') {
      return <Redirect to="/admin/merchants" />;
    }

    // أي دور تاني → للوجين
    return <Redirect to="/login" />;
  } catch (err) {
    localStorage.removeItem('token');
    return <Redirect to="/login" />;
  }
};

export default MerchantClientRoute;
