// src/components/UserProtectedRoute.js - حماية لأي مستخدم مسجل (عميل، تاجر، أدمن)
import React from 'react';
import { Route, Redirect } from 'react-router-dom';

const UserProtectedRoute = ({ component: Component, ...rest }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Redirect to="/login" />;
  }

  try {
    return <Route {...rest} render={(props) => <Component {...props} />} />;
  } catch (error) {
    localStorage.removeItem('token');
    return <Redirect to="/login" />;
  }
};

export default UserProtectedRoute;
