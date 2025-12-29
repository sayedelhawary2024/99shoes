// src/components/Signup.js

import React, { useState } from 'react';
import axios from 'axios';

const Signup = () => {
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!name || !emailOrPhone || !password) {
      setError('جميع الحقول مطلوبة');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/signup`,
        {
          name,
          emailOrPhone,
          password,
          role: 'client', // ثابت للعملاء فقط
        }
      );

      console.log('Token:', res.data.token);
      setSuccess('تم إنشاء الحساب بنجاح! يمكنك تسجيل الدخول الآن.');
      // اختياري: إعادة توجيه تلقائي بعد 3 ثواني
      // setTimeout(() => { window.location.href = '/login'; }, 3000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.msg) {
        setError(err.response.data.msg);
      } else {
        setError('حدث خطأ في الخادم. حاول مرة أخرى لاحقًا.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header مع gradient */}
          <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-8 py-10 text-center">
            <h2 className="text-4xl font-bold text-white">إنشاء حساب جديد</h2>
            <p className="mt-2 text-blue-100">انضم إلينا كعميل اليوم</p>
          </div>

          <div className="px-8 pb-10 pt-8">
            {error && (
              <div className="mb-6 bg-red-50 border-r-4 border-red-500 text-red-700 px-4 py-3 rounded-lg text-right">
                <p className="font-medium">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border-r-4 border-green-500 text-green-700 px-4 py-3 rounded-lg text-right">
                <p className="font-medium">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  الاسم الكامل
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-right"
                  placeholder="أحمد محمد"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="emailOrPhone" className="block text-sm font-medium text-gray-700 mb-2">
                  البريد الإلكتروني أو رقم الهاتف
                </label>
                <input
                  id="emailOrPhone"
                  type="text"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-right"
                  placeholder="example@domain.com أو 01012345678"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  كلمة المرور
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-right"
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 disabled:opacity-70 text-white font-bold py-4 rounded-xl transition duration-300 transform hover:scale-105 shadow-lg"
              >
                {loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
              </button>
            </form>

            <p className="mt-8 text-center text-gray-600">
              لديك حساب بالفعل؟{' '}
              <a href="/login" className="text-blue-600 hover:text-blue-800 font-semibold hover:underline transition">
                تسجيل الدخول
              </a>
            </p>

            <p className="mt-4 text-center text-sm text-gray-500">
              (التجار يتم إضافتهم من قبل الإدارة فقط)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
