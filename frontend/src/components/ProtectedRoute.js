// src/components/ProtectedRoute.js
import React from 'react';
import { Route, Redirect } from 'react-router-dom';

const ProtectedRoute = ({ component: Component, ...rest }) => {
  const token = localStorage.getItem('token');

  // لو مفيش توكن → رجع للـ login
  if (!token) {
    return <Redirect to="/login" />;
  }

  try {
    // فك التوكن عشان نتحقق من الـ role
    const payload = JSON.parse(atob(token.split('.')[1]));
    const role = payload.role;

    // لو الـ role مش admin → ممنوع
    if (role !== 'admin') {
      return <Redirect to="/login" />;
    }

    // لو كل حاجة تمام → اعرض الصفحة
    return <Route {...rest} render={(props) => <Component {...props} />} />;
  } catch (error) {
    // لو التوكن تالف أو منتهي → امسحه ورجع للـ login
    localStorage.removeItem('token');
    return <Redirect to="/login" />;
  }
};

export default ProtectedRoute;
