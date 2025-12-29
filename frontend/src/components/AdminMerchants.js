// src/components/AdminMerchants.js - النسخة الكاملة المحدثة والمحسنة
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from './Layout';
import { Link } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL || 'http://72.60.186.188:5000';
const BRANCHES_API_URL = process.env.REACT_APP_BRANCHES_API_URL || 'http://72.60.186.188:5001';

function AdminMerchants() {
  const [merchants, setMerchants] = useState([]);
  const [branches, setBranches] = useState([]); // لقائمة الفروع المتاحة (اختياري للربط اليدوي)
  const [loading, setLoading] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    emailOrPhone: '',
    password: '',
    branchId: '', // اختياري: ربط يدوي بفرع موجود
  });
  const [editMerchantId, setEditMerchantId] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteMerchantId, setDeleteMerchantId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // جلب التجار مع فروعها
  useEffect(() => {
    fetchMerchants();
  }, []);

  // جلب قائمة الفروع (للاختيار اليدوي عند الإضافة/التعديل - اختياري)
  useEffect(() => {
    fetchAllBranches();
  }, []);

  const fetchAllBranches = async () => {
    setLoadingBranches(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${BRANCHES_API_URL}/api/branches`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBranches(res.data);
    } catch (err) {
      console.error('فشل جلب الفروع:', err);
    } finally {
      setLoadingBranches(false);
    }
  };

  const fetchMerchants = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/auth/merchants`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // جلب فرع كل تاجر (بناءً على merchantId في Branch)
// داخل fetchMerchants، غيّر جزء جلب الفرع إلى:
const merchantsWithBranch = await Promise.all(
  res.data.map(async (merchant) => {
    try {
      const branchRes = await axios.get(`${BRANCHES_API_URL}/api/branches`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { merchantId: merchant._id } // استخدم query param
      });
      return {
        ...merchant,
        branch: branchRes.data[0] || null
      };
    } catch (err) {
      console.error('فشل جلب فرع التاجر:', err);
      return { ...merchant, branch: null };
    }
  })
);
      setMerchants(merchantsWithBranch);
    } catch (err) {
      setError('فشل جلب التجار: ' + (err.response?.data?.msg || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name || !formData.emailOrPhone || (!formData.password && !editMerchantId)) {
      setError('الاسم والبريد/الهاتف مطلوبان، وكلمة المرور مطلوبة عند الإضافة');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const data = {
        name: formData.name,
        emailOrPhone: formData.emailOrPhone,
      };

      if (formData.password) data.password = formData.password;
      if (formData.branchId) data.branchId = formData.branchId || null;

      if (editMerchantId) {
        await axios.put(`${API_URL}/api/auth/merchants/${editMerchantId}`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuccess('تم تعديل التاجر بنجاح');
      } else {
        const res = await axios.post(`${API_URL}/api/auth/create-merchant`, data, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuccess(
          res.data.msg ||
            'تم إضافة التاجر بنجاح. تم ربطه بفرع (تلقائي أو محدد). يمكنه الآن تسجيل الدخول وإدارة فرعه.'
        );
      }

      resetForm();
      fetchMerchants();
    } catch (err) {
      setError(err.response?.data?.msg || 'حدث خطأ في الخادم');
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/auth/merchants/${deleteMerchantId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccess('تم حذف التاجر بنجاح');
      setIsDeleteModalOpen(false);
      fetchMerchants();
    } catch (err) {
      setError(err.response?.data?.msg || 'فشل الحذف');
    }
  };

  const openEditModal = (merchant) => {
    setFormData({
      name: merchant.name,
      emailOrPhone: merchant.emailOrPhone,
      password: '',
      branchId: merchant.branch?._id || '',
    });
    setEditMerchantId(merchant._id);
  };

  const resetForm = () => {
    setFormData({ name: '', emailOrPhone: '', password: '', branchId: '' });
    setEditMerchantId(null);
    setError('');
    setSuccess('');
  };

  const openDeleteModal = (id) => {
    setDeleteMerchantId(id);
    setIsDeleteModalOpen(true);
  };

  return (
    <Layout>
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-cyan-500 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-2xl">
              إدارة التجار
            </h1>
            <p className="text-xl text-blue-100">
              إضافة، تعديل، حذف التجار - كل تاجر مرتبط بفرع واحد خاص به
            </p>
            <Link
              to="/dashboard"
              className="inline-block mt-8 px-8 py-4 bg-white text-blue-700 font-bold rounded-xl shadow-lg hover:bg-blue-100 transition"
            >
              العودة إلى الداشبورد
            </Link>
          </div>

          {/* نموذج الإضافة / التعديل */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-12">
            <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-8 py-8 text-center">
              <h2 className="text-3xl font-bold text-white">
                {editMerchantId ? 'تعديل تاجر موجود' : 'إضافة تاجر جديد'}
              </h2>
            </div>
            <div className="p-8">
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

              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3">الاسم الكامل</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-right text-lg"
                    placeholder="محمد أحمد"
                    required
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3">البريد أو رقم الهاتف</label>
                  <input
                    type="text"
                    value={formData.emailOrPhone}
                    onChange={(e) => setFormData({ ...formData, emailOrPhone: e.target.value })}
                    className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-right text-lg"
                    placeholder="example@domain.com أو 01012345678"
                    required
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3">
                    كلمة المرور {editMerchantId ? '(اختياري)' : '(مطلوبة)'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-right text-lg"
                    placeholder="••••••••"
                    required={!editMerchantId}
                  />
                </div>

                {/* اختيار فرع موجود (اختياري) */}
                <div className="md:col-span-3">
                  <label className="block text-lg font-medium text-gray-700 mb-3">
                    ربط بفرع موجود (اختياري - إذا ترك فارغًا سيُنشأ فرع تلقائي)
                  </label>
                  <select
                    value={formData.branchId}
                    onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                    className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition text-right text-lg"
                    disabled={loadingBranches}
                  >
                    <option value="">-- إنشاء فرع تلقائي جديد --</option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.name} ({branch.address})
                      </option>
                    ))}
                  </select>
                  {loadingBranches && <p className="text-sm text-gray-500 mt-2">جاري تحميل الفروع...</p>}
                </div>

                <div className="md:col-span-3 flex justify-start gap-6">
                  {editMerchantId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-8 py-4 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-xl transition shadow-lg"
                    >
                      إلغاء التعديل
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-8 py-4 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white font-bold rounded-xl transition transform hover:scale-105 shadow-2xl"
                  >
                    {editMerchantId ? 'حفظ التعديلات' : 'إضافة التاجر'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* قائمة التجار */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-700 to-cyan-600 px-8 py-8 text-center">
              <h2 className="text-3xl font-bold text-white">
                التجار الحاليين ({merchants.length})
              </h2>
            </div>
            <div className="p-8">
              {loading ? (
                <div className="text-center py-16">
                  <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
                  <p className="mt-6 text-xl text-gray-600">جاري تحميل التجار...</p>
                </div>
              ) : merchants.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-2xl text-gray-500">لا يوجد تجار مسجلين حالياً</p>
                  <p className="mt-4 text-lg text-gray-400">ابدأ بإضافة تاجر جديد من النموذج أعلاه</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {merchants.map((merchant) => (
                    <div
                      key={merchant._id}
                      className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-xl p-8 hover:shadow-2xl hover:-translate-y-3 transition-all duration-500"
                    >
                      <h3 className="text-2xl font-bold text-gray-900 mb-4 text-right">
                        {merchant.name}
                      </h3>
                      <div className="space-y-3 text-right text-gray-700">
                        <p>
                          <span className="font-semibold">البريد/الهاتف:</span><br />
                          <span className="text-lg">{merchant.emailOrPhone}</span>
                        </p>
                        <p className="text-sm text-gray-500">
                          تم التسجيل: {new Date(merchant.createdAt).toLocaleDateString('ar-EG')}
                        </p>

                        {/* عرض الفرع المرتبط */}
                        {merchant.branch ? (
                          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="font-semibold text-blue-800 mb-2">الفرع الخاص به:</p>
                            <p className="font-medium">{merchant.branch.name}</p>
                            <p className="text-sm text-gray-600">{merchant.branch.address}</p>
                            <p className="text-sm text-gray-600">
                              هاتف: {merchant.branch.phone} | واتساب: {merchant.branch.whatsapp}
                            </p>
                            <div className="mt-3">
                              <Link
                                to={`/admin/branches`} // أو صفحة تفاصيل الفرع
                                className="text-blue-600 hover:underline text-sm"
                              >
                                عرض / تعديل الفرع
                              </Link>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                            <p className="text-yellow-700 font-medium">
                              لم يتم ربط فرع لهذا التاجر بعد
                            </p>
                            <p className="text-sm text-yellow-600 mt-1">
                              يمكنك تعديله وربطه بفرع موجود أو سيُنشأ تلقائيًا عند تسجيل دخوله
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-8 flex justify-start gap-4">
                        <button
                          onClick={() => openDeleteModal(merchant._id)}
                          className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-lg"
                        >
                          حذف
                        </button>
                        <button
                          onClick={() => openEditModal(merchant)}
                          className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl transition shadow-lg"
                        >
                          تعديل
                        </button>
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
                هل أنت متأكد من حذف هذا التاجر؟<br />
                <strong className="text-red-600">سيتم حذف حسابه فقط</strong>. الفرع الخاص به (إن وجد) سيبقى موجودًا حتى تحذفه يدويًا.<br />
                هذا الإجراء <strong className="text-red-600">لا يمكن التراجع عنه</strong>.
              </p>
              <div className="flex justify-start gap-6">
                <button
                  onClick={handleDelete}
                  className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-lg"
                >
                  نعم، احذف التاجر
                </button>
                <button
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="px-8 py-4 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-xl transition shadow-lg"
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

export default AdminMerchants;
