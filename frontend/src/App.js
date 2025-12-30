// src/App.js - محدث لـ React Router v6
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import AdminBranches from './components/AdminBranches';
import AdminMerchants from './components/AdminMerchants';
import BranchProducts from './components/BranchProducts';
import AddBranchProducts from './components/AddBranchProducts';

import AuthRoute from './components/AuthRoute';         // للصفحات التي تحتاج تسجيل دخول عادي (merchant)
import ProtectedRoute from './components/ProtectedRoute'; // للصفحات الخاصة بالأدمن فقط

function App() {
  return (
    <Router>
      <Routes>
        {/* الصفحات العامة - لا تحتاج تسجيل دخول */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* الصفحات المحمية للمستخدمين المسجلين (merchant) */}
        <Route element={<AuthRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/" element={<Dashboard />} /> {/* الصفحة الرئيسية بعد اللوجن */}

          {/* صفحات الفرع والمنتجات - تحتاج تسجيل دخول merchant */}
          <Route path="/branches/:id/products" element={<BranchProducts />} />
          <Route path="/branches/:id/add-products" element={<AddBranchProducts />} />
        </Route>

        {/* الصفحات الخاصة بالأدمن فقط - تحتاج صلاحية admin */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin/branches" element={<AdminBranches />} />
          <Route path="/admin/merchants" element={<AdminMerchants />} />
        </Route>

        {/* أي مسار غير موجود → إعادة توجيه إلى login */}
        <Route path="*" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
