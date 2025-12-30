// src/components/BranchProducts.js - صفحة عرض منتجات الفرع (معدلة لعرض الاسم، النوع، المقاسات، السعر، الوصف بتصميم احترافي)
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Layout from './Layout';

const PRODUCTS_API_URL = process.env.REACT_APP_PRODUCTS_API_URL || 'http://72.60.186.188:5002/api/products';

function BranchProducts() {
  const { id } = useParams(); // ID الفرع
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [branchName, setBranchName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem('token');
        // جلب اسم الفرع
        const branchRes = await axios.get(`http://72.60.186.188:5001/api/branches/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBranchName(branchRes.data.name);

        // جلب المنتجات
        const productsRes = await axios.get(`${PRODUCTS_API_URL}?branchId=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProducts(productsRes.data);
      } catch (err) {
        setError('فشل تحميل المنتجات: ' + (err.response?.data?.message || err.message));
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md w-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <p className="text-xl font-bold text-gray-800">جاري تحميل المنتجات...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md w-full">
            <p className="text-xl font-bold text-red-600">{error}</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold text-white text-center mb-12 drop-shadow-2xl">منتجات فرع {branchName}</h1>

          {products.length === 0 ? (
            <div className="text-center py-24">
              <div className="bg-white rounded-2xl shadow-2xl p-16 max-w-2xl mx-auto">
                <svg className="w-32 h-32 text-gray-400 mx-auto mb-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h-4m-6 0H5a2 2 0 110-4h14a2 2 0 110 4z" />
                </svg>
                <p className="text-4xl font-bold text-gray-800 mb-6">لا توجد منتجات متاحة حالياً</p>
                <p className="text-xl text-gray-600">سنقوم بإضافة المنتجات قريباً!</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl shadow-2xl overflow-hidden hover:shadow-3xl hover:-translate-y-2 transition-all duration-300"
                >
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">{product.name}</h2>
                    <p className="text-lg text-gray-600 mb-2"><span className="font-semibold">النوع:</span> {product.type}</p>
                    <p className="text-lg text-gray-600 mb-2"><span className="font-semibold">السعر:</span> {product.price} جنيه</p>
                    <p className="text-lg text-gray-600 mb-4"><span className="font-semibold">الوصف:</span> {product.description}</p>
                    <div>
                      <span className="block text-lg font-semibold text-gray-700 mb-2">المقاسات المتاحة:</span>
                      <div className="flex flex-wrap gap-2">
                        {product.sizes.sort((a, b) => a - b).map((size) => (
                          <span key={size} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            {size}
                          </span>
                        ))}
                      </div>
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

export default BranchProducts;

