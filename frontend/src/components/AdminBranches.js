// src/components/AdminBranches.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from './Layout'; // تأكد من وجود ملف Layout للـ Admin Dashboard

const API_URL = process.env.REACT_APP_BRANCHES_API_URL || 'http://72.60.186.188:5001/api/branches';

function AdminBranches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    whatsapp: '',
    image: null,
  });
  const [editBranchId, setEditBranchId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteBranchId, setDeleteBranchId] = useState(null);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBranches(res.data);
    } catch (err) {
      alert('فشل جلب الفروع: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.image && !editBranchId) {
      return alert('الصورة مطلوبة عند إضافة فرع جديد');
    }

    const data = new FormData();
    data.append('name', formData.name);
    data.append('address', formData.address);
    data.append('phone', formData.phone);
    data.append('whatsapp', formData.whatsapp);
    if (formData.image) data.append('image', formData.image);

    try {
      const token = localStorage.getItem('token');

      if (editBranchId) {
        await axios.put(`${API_URL}/${editBranchId}`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert('تم تعديل الفرع بنجاح');
      } else {
        await axios.post(API_URL, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert('تم إضافة الفرع بنجاح');
      }

      resetForm();
      fetchBranches();
    } catch (err) {
      alert('خطأ: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/${deleteBranchId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('تم حذف الفرع بنجاح');
      setIsDeleteModalOpen(false);
      fetchBranches();
    } catch (err) {
      alert('خطأ في الحذف: ' + (err.response?.data?.message || err.message));
    }
  };

  const openEditModal = (branch) => {
    setFormData({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
      whatsapp: branch.whatsapp,
      image: null,
    });
    setEditBranchId(branch._id);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      phone: '',
      whatsapp: '',
      image: null,
    });
    setEditBranchId(null);
  };

  const openDeleteModal = (id) => {
    setDeleteBranchId(id);
    setIsDeleteModalOpen(true);
  };

  return (
    <Layout>
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header مع نفس ستايل Login/Signup */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4">إدارة الفروع</h1>
            <p className="text-blue-100 text-xl">إضافة وتعديل وحذف فروع المتجر</p>
          </div>

          {/* نموذج الإضافة / التعديل */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-12">
            <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-8 py-8 text-center">
              <h2 className="text-3xl font-bold text-white">
                {editBranchId ? 'تعديل فرع موجود' : 'إضافة فرع جديد'}
              </h2>
            </div>

            <div className="p-8">
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسم الفرع
                  </label>
                  <input
                    type="text"
                    placeholder="اسم الفرع"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-right"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    العنوان الكامل
                  </label>
                  <input
                    type="text"
                    placeholder="العنوان الكامل"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-right"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم التليفون
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: 0123456789"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-right"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم الواتساب
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: 0123456789"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 text-right"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    صورة الفرع {editBranchId ? '(اختياري عند التعديل)' : '(مطلوبة)'}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                    required={!editBranchId}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer transition"
                  />
                </div>

                <div className="md:col-span-2 flex justify-start gap-6">
                  {editBranchId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-8 py-4 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-xl transition duration-300 shadow-lg"
                    >
                      إلغاء التعديل
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-8 py-4 bg-gradient-to-r from-blue-700 to-cyan-600 hover:from-blue-800 hover:to-cyan-700 text-white font-bold rounded-xl transition duration-300 transform hover:scale-105 shadow-lg"
                  >
                    {editBranchId ? 'حفظ التعديلات' : 'إضافة الفرع'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* قائمة الفروع */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-8 py-8 text-center">
              <h2 className="text-3xl font-bold text-white">
                الفروع الحالية ({branches.length})
              </h2>
            </div>

            <div className="p-8">
              {loading ? (
                <div className="text-center py-16">
                  <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
                  <p className="mt-6 text-xl text-gray-600">جاري تحميل الفروع...</p>
                </div>
              ) : branches.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-2xl text-gray-500">لا توجد فروع مسجلة حالياً</p>
                  <p className="mt-4 text-lg text-gray-400">ابدأ بإضافة فرع جديد من النموذج أعلاه</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {branches.map((branch) => (
                    <div
                      key={branch._id}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl hover:-translate-y-3 transition-all duration-500"
                    >
                      <img
                        src={`http://72.60.186.188:5001${branch.image}`}
                        alt={branch.name}
                        className="w-full h-64 object-cover"
                      />
                      <div className="p-6">
                        <h3 className="text-2xl font-bold text-gray-900 mb-4 text-right">
                          {branch.name}
                        </h3>
                        <div className="space-y-3 text-right text-gray-700">
                          <p>
                            <span className="font-semibold">العنوان:</span> {branch.address}
                          </p>
                          <p>
                            <span className="font-semibold">تليفون:</span>{' '}
                            <a href={`tel:${branch.phone}`} className="text-blue-600 hover:underline">
                              {branch.phone}
                            </a>
                          </p>
                          <p>
                            <span className="font-semibold">واتساب:</span>{' '}
                            <a
                              href={`https://wa.me/${branch.whatsapp.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-600 hover:underline"
                            >
                              {branch.whatsapp}
                            </a>
                          </p>
                        </div>
                        <div className="mt-8 flex justify-start gap-4">
                          <button
                            onClick={() => openDeleteModal(branch._id)}
                            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition duration-300 shadow-lg"
                          >
                            حذف
                          </button>
                          <button
                            onClick={() => openEditModal(branch)}
                            className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl transition duration-300 shadow-lg"
                          >
                            تعديل
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* مودال تأكيد الحذف */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
              <h3 className="text-3xl font-bold text-gray-900 mb-6 text-right">تأكيد الحذف</h3>
              <p className="text-lg text-gray-600 mb-10 text-right">
                هل أنت متأكد من حذف هذا الفرع؟ هذا الإجراء <strong className="text-red-600">لا يمكن التراجع عنه</strong>.
              </p>
              <div className="flex justify-start gap-6">
                <button
                  onClick={handleDelete}
                  className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition duration-300 shadow-lg"
                >
                  نعم، احذف
                </button>
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-8 py-4 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-xl transition duration-300 shadow-lg"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default AdminBranches;
