// src/components/Navbar.js
import React, { useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const history = useHistory();
  const location = useLocation();

  // جلب التوكن وفك الـ payload
  const token = localStorage.getItem('token');
  let userName = 'مستخدم';
  let userRole = 'client';
  let roleArabic = 'عميل';

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      userName = payload.name || payload.emailOrPhone || 'مستخدم';
      userRole = payload.role || 'client';
      if (userRole === 'admin') roleArabic = 'مدير النظام';
      else if (userRole === 'merchant') roleArabic = 'تاجر';
      else roleArabic = 'عميل';
    } catch (e) {
      console.error('خطأ في فك التوكن');
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    history.push('/login');
  };

  const isActive = (path) => location.pathname.startsWith(path);
  const isAdmin = userRole === 'admin';

  return (
    <nav dir="rtl" className="bg-gradient-to-r from-blue-700 to-cyan-600 shadow-2xl fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* زر الهامبرجر للموبايل - على اليمين */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white hover:text-blue-100 focus:outline-none p-2 rounded-lg transition"
              aria-label="فتح القائمة"
            >
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
                />
              </svg>
            </button>
          </div>

          {/* الروابط الرئيسية - ديسكتوب (يمين) */}
          <div className="hidden md:flex items-center space-x-8 space-x-reverse">
            <button
              onClick={() => history.push('/')}
              className={`text-white font-semibold text-lg px-6 py-3 rounded-xl transition duration-300 ${
                isActive('/') && !isActive('/admin')
                  ? 'bg-white/30 shadow-lg scale-105'
                  : 'hover:bg-white/20 hover:scale-105'
              }`}
            >
              الرئيسية
            </button>

            {isAdmin && (
              <>
                <button
                  onClick={() => history.push('/admin/branches')}
                  className={`text-white font-semibold text-lg px-6 py-3 rounded-xl transition duration-300 ${
                    isActive('/admin/branches')
                      ? 'bg-white/30 shadow-lg scale-105'
                      : 'hover:bg-white/20 hover:scale-105'
                  }`}
                >
                  إدارة الفروع
                </button>

                <button
                  onClick={() => history.push('/admin/merchants')}
                  className={`text-white font-semibold text-lg px-6 py-3 rounded-xl transition duration-300 ${
                    isActive('/admin/merchants')
                      ? 'bg-white/30 shadow-lg scale-105'
                      : 'hover:bg-white/20 hover:scale-105'
                  }`}
                >
                  إدارة التجار
                </button>
              </>
            )}
          </div>

          {/* اللوجو في الوسط - ديسكتوب فقط */}
          <div className="absolute left-1/2 transform -translate-x-1/2 hidden md:block">
            <h1 className="text-4xl font-extrabold text-white drop-shadow-2xl tracking-wider">
              نظام الفروع
            </h1>
          </div>

          {/* معلومات المستخدم وتسجيل الخروج - يسار */}
          <div className="flex items-center space-x-6 space-x-reverse">
            <div className="hidden md:block text-right">
              <p className="text-white text-lg">
                مرحباً، <span className="font-bold">{userName}</span>
              </p>
              <p className="text-blue-100 text-sm">{roleArabic}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-4 rounded-xl shadow-xl transition duration-300 transform hover:scale-105"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>

      {/* القائمة على الموبايل */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-gradient-to-b from-blue-800 to-blue-900 shadow-2xl">
          <div className="px-6 py-8 space-y-6">
            {/* اللوجو في الموبايل */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-extrabold text-white drop-shadow-2xl">
                نظام الفروع
              </h1>
            </div>

            {/* معلومات المستخدم */}
            <div className="text-center bg-white/10 rounded-xl py-4 px-6">
              <p className="text-white text-xl">
                مرحباً، <strong>{userName}</strong>
              </p>
              <p className="text-blue-200 text-lg mt-1">{roleArabic}</p>
            </div>

            {/* الروابط */}
            <div className="space-y-4">
              <button
                onClick={() => {
                  history.push('/');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-right py-4 px-6 rounded-xl text-white font-semibold text-lg transition duration-300 ${
                  isActive('/') && !isActive('/admin')
                    ? 'bg-white/30 shadow-lg'
                    : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                الرئيسية
              </button>

              {isAdmin && (
                <>
                  <button
                    onClick={() => {
                      history.push('/admin/branches');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-right py-4 px-6 rounded-xl text-white font-semibold text-lg transition duration-300 ${
                      isActive('/admin/branches')
                        ? 'bg-white/30 shadow-lg'
                        : 'bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    إدارة الفروع
                  </button>

                  <button
                    onClick={() => {
                      history.push('/admin/merchants');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-right py-4 px-6 rounded-xl text-white font-semibold text-lg transition duration-300 ${
                      isActive('/admin/merchants')
                        ? 'bg-white/30 shadow-lg'
                        : 'bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    إدارة التجار
                  </button>
                </>
              )}

              <button
                onClick={handleLogout}
                className="w-full text-right py-4 px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-lg shadow-lg transition duration-300"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
