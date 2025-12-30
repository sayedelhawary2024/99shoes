// src/components/Dashboard.js - معدل لعرض جميع الفروع للجميع، مع روابط لعرض/إضافة المنتجات
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import Layout from './Layout';
const API_URL = process.env.REACT_APP_BRANCHES_API_URL || 'http://72.60.186.188:5001/api/branches';
function Dashboard() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [role, setRole] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserId(decoded.id);
        setRole(decoded.role);
      } catch (err) {
        console.error('فشل فك التوكن:', err);
      }
    }
    const fetchBranches = async () => {
      try {
        const res = await axios.get(API_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBranches(res.data);
      } catch (err) {
        alert('فشل تحميل الفروع: ' + (err.response?.data?.message || err.message));
      } finally {
        setLoading(false);
      }
    };
    fetchBranches();
  }, []);
  if (loading) {
    return (
      <Layout>
        <div dir="rtl" className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl p-12 text-center max-w-md w-full">
            <div className="inline-block animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-600 mx-auto mb-8"></div>
            <p className="text-3xl font-bold text-gray-800">جاري تحميل الفروع...</p>
            <p className="text-lg text-gray-600 mt-4">الرجاء الانتظار قليلاً</p>
          </div>
        </div>
      </Layout>
    );
  }
  return (
    <Layout>
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header مع نفس ستايل Login/Signup/Admin */}
          <div className="text-center mb-16">
            <h1 className="text-6xl font-bold text-white mb-6 drop-shadow-2xl">فروعنا</h1>
            <p className="text-2xl text-blue-100 max-w-4xl mx-auto">
              اكتشف أقرب فرع لك وتواصل معنا بسهولة عبر الهاتف أو الواتساب
            </p>
          </div>
          {/* حالة عدم وجود فروع */}
          {branches.length === 0 ? (
            <div className="text-center py-24">
              <div className="bg-white rounded-2xl shadow-2xl p-16 max-w-2xl mx-auto">
                <svg className="w-32 h-32 text-gray-400 mx-auto mb-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h-4m-6 0H5a2 2 0 110-4h14a2 2 0 110 4z" />
                </svg>
                <p className="text-4xl font-bold text-gray-800 mb-6">لا توجد فروع متاحة حالياً</p>
                <p className="text-xl text-gray-600">سنقوم بإضافة الفروع قريباً، تابعنا!</p>
              </div>
            </div>
          ) : (
            /* قائمة الفروع */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
              {branches.map((branch) => (
                <div
                  key={branch._id}
                  className="bg-white rounded-2xl shadow-2xl overflow-hidden hover:shadow-3xl hover:-translate-y-4 transition-all duration-500 transform"
                >
                  <div className="relative h-80">
                    <img
                      src={`http://72.60.186.188:5001${branch.image}`}
                      alt={branch.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                    <h3 className="absolute bottom-8 right-8 text-4xl font-extrabold text-white drop-shadow-2xl">
                      {branch.name}
                    </h3>
                  </div>
                  <div className="p-8 bg-gradient-to-b from-white to-gray-50">
                    {/* العنوان */}
                    <div className="flex items-start mb-8">
                      <svg className="w-8 h-8 ml-4 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="text-lg text-gray-800 leading-relaxed">{branch.address}</p>
                    </div>
                    {/* رقم الهاتف */}
                    <div className="flex items-center mb-8">
                      <svg className="w-8 h-8 ml-4 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <a
                        href={`tel:${branch.phone}`}
                        className="text-2xl font-bold text-blue-600 hover:text-blue-800 hover:underline transition"
                      >
                        {branch.phone}
                      </a>
                    </div>
                    {/* الواتساب */}
                    <div className="flex items-center mb-8">
                      <svg className="w-10 h-10 ml-4 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.984.998-3.648-.235-.374a9.86 9.86 0 01-1.515-5.29c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.088z"/>
                      </svg>
                      <a
                        href={`https://wa.me/${branch.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-2xl font-bold text-green-600 hover:text-green-700 hover:underline transition"
                      >
                        تواصل عبر واتساب
                      </a>
                    </div>
                    {/* روابط عرض وإضافة المنتجات */}
                    <div className="flex justify-between gap-4">
                      <Link
                        to={`/branches/${branch._id}/products`}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-lg flex-1 text-center"
                      >
                        عرض المنتجات
                      </Link>
                      {role === 'merchant' && branch.merchantId && branch.merchantId === userId && (
                        <Link
                          to={`/branches/${branch._id}/add-products`}
                          className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition shadow-lg flex-1 text-center"
                        >
                          إضافة منتجات
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
export default Dashboard;
