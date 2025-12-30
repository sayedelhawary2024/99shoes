// src/components/AddBranchProducts.js - النسخة الكاملة المعدلة والمحدثة مع إصلاح عرض الصور في الكارت (إضافة الـ base URL الكامل)، تصميم احترافي مميز ومميز (مع gradients، shadows عميقة، animations خفيفة، ألوان متناسقة)، متجاوب تمامًا على كل الأجهزة، عرض الكميات في الـ select دون hover (عن طريق labels واضحة وتصميم جدول مميز)، بدون هوفر إجباري، وواجهة أكثر سلاسة واحترافية
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import {
  Box,
  Button,
  TextField,
  Typography,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Grid,
  CircularProgress,
  Alert,
  Card,
  CardMedia,
  CardContent,
  Select,
  MenuItem,
  InputLabel,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Stack,
  Paper,
  Container,
  Divider,
} from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Layout from './Layout';

const PRODUCTS_API_URL = process.env.REACT_APP_PRODUCTS_API_URL || 'http://72.60.186.188:5002/api/products';
const BASE_URL = 'http://72.60.186.188:5002'; // base URL لعرض الصور والفيديوهات المرفوعة

// قائمة ألوان كاملة (يمكن توسيعها)
const COLORS_LIST = [
  'أحمر', 'أزرق', 'أخضر', 'أسود', 'أبيض', 'رمادي', 'بني', 'برتقالي',
  'أصفر', 'وردي', 'فضي', 'ذهبي', 'بيج', 'كحلي', 'تركواز', 'بنفسجي',
  'زيتي', 'فوشيا', 'سماوي', 'نبيتي'
];

// Theme دارك احترافي مميز مع RTL كامل، gradients للخلفيات، animations خفيفة
const darkTheme = createTheme({
  direction: 'rtl',
  palette: {
    mode: 'dark',
    primary: { main: '#4fc3f7' },
    secondary: { main: '#ff80ab' },
    background: {
      default: 'linear-gradient(to bottom, #0d1117, #161b22)',
      paper: '#161b22',
    },
    text: {
      primary: '#ffffff',
      secondary: '#c9d1d9',
    },
  },
  typography: {
    fontFamily: '"Cairo", "Roboto", "Arial", sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { direction: 'rtl', textAlign: 'right' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
          transition: 'all 0.3s ease',
          '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 16px 40px rgba(0,0,0,0.8)' },
          background: 'linear-gradient(to bottom, #1e1e1e, #121212)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, textTransform: 'none', fontWeight: 600, transition: 'all 0.2s ease', '&:hover': { transform: 'scale(1.02)' } },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: { '& .MuiInputBase-input': { textAlign: 'right' } },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: { borderRadius: 8, overflow: 'hidden' },
        cell: { borderBottom: '1px solid rgba(255,255,255,0.1)' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { background: 'linear-gradient(to bottom, #1e1e1e, #121212)' },
      },
    },
  },
});

function AddBranchProducts() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [productList, setProductList] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    type: '',
    price: '',
    description: '',
    colors: [],
  });
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [videoPreviews, setVideoPreviews] = useState([]);

  const getSizesRange = (type) => {
    if (type === 'رجالي') return Array.from({ length: 11 }, (_, i) => i + 40);
    if (type === 'حريمي') return Array.from({ length: 11 }, (_, i) => i + 35);
    if (type === 'أطفالي') return Array.from({ length: 19 }, (_, i) => i + 17);
    return [];
  };

  useEffect(() => {
    const checkOwnership = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      try {
        const decoded = jwtDecode(token);
        if (decoded.role !== 'merchant') {
          setError('غير مصرح لك بالوصول إلى هذه الصفحة');
          setLoading(false);
          return;
        }
        const productsRes = await axios.get(`${PRODUCTS_API_URL}?branchId=${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProductList(productsRes.data);
        await axios.get(`http://72.60.186.188:5001/api/branches/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLoading(false);
      } catch (err) {
        setError('هذا الفرع غير مرتبط بك أو فشل التحقق');
        setLoading(false);
      }
    };
    checkOwnership();
  }, [id, navigate]);

  const handleColorAdd = () => {
    setFormData(prev => ({
      ...prev,
      colors: [...prev.colors, { color: '', sizes: [] }],
    }));
  };

  const handleColorChange = (index, value) => {
    const newColors = [...formData.colors];
    newColors[index].color = value;
    setFormData({ ...formData, colors: newColors });
  };

  const handleSizeQuantityChange = (colorIndex, size, quantity) => {
    const newColors = [...formData.colors];
    const sizes = newColors[colorIndex].sizes;
    const existing = sizes.find(s => s.size === size);
    if (existing) {
      if (quantity > 0) existing.quantity = quantity;
      else sizes.splice(sizes.indexOf(existing), 1);
    } else if (quantity > 0) {
      sizes.push({ size, quantity });
    }
    setFormData({ ...formData, colors: newColors });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setImagePreviews(files.map(f => URL.createObjectURL(f)));
  };

  const handleVideoChange = (e) => {
    const files = Array.from(e.target.files);
    setVideos(files);
    setVideoPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (formData.colors.length === 0 || formData.colors.some(c => !c.color)) {
      setError('يرجى إكمال إضافة الألوان');
      return;
    }
    const formDataToSend = new FormData();
    formDataToSend.append('name', formData.name);
    formDataToSend.append('type', formData.type);
    formDataToSend.append('price', formData.price);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('branchId', id);
    formDataToSend.append('colors', JSON.stringify(formData.colors));
    images.forEach(img => formDataToSend.append('images', img));
    videos.forEach(vid => formDataToSend.append('videos', vid));

    try {
      const token = localStorage.getItem('token');
      let response;
      if (editingProduct) {
        response = await axios.put(`${PRODUCTS_API_URL}/${editingProduct._id}`, formDataToSend, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert('تم تعديل المنتج بنجاح');
      } else {
        response = await axios.post(PRODUCTS_API_URL, formDataToSend, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert('تم إضافة المنتج بنجاح');
      }
      setProductList(prev => editingProduct 
        ? prev.map(p => p._id === editingProduct._id ? response.data : p)
        : [...prev, response.data]
      );
      setFormData({ name: '', type: '', price: '', description: '', colors: [] });
      setImages([]); setVideos([]);
      setImagePreviews([]); setVideoPreviews([]);
      setEditingProduct(null);
    } catch (err) {
      setError('فشل العملية: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      type: product.type,
      price: product.price,
      description: product.description || '',
      colors: product.colors || [],
    });
    setEditingProduct(product);
    setImagePreviews(product.images || []);
    setVideoPreviews(product.videos || []);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('هل أنت متأكد من حذف المنتج؟')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${PRODUCTS_API_URL}/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProductList(prev => prev.filter(p => p._id !== productId));
      alert('تم حذف المنتج بنجاح');
    } catch (err) {
      setError('فشل الحذف: ' + (err.response?.data?.message || err.message));
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress size={70} thickness={5} />
        </Box>
      </Layout>
    );
  }

  if (error && !loading) {
    return (
      <Layout>
        <Container maxWidth="sm" sx={{ mt: 6 }}>
          <Alert severity="error" variant="filled">{error}</Alert>
        </Container>
      </Layout>
    );
  }

  const sizesRange = getSizesRange(formData.type);

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Layout>
        <Container maxWidth="lg" sx={{ py: 5 }}>
          <Typography variant="h4" textAlign="center" color="primary" fontWeight="bold" mb={4}>
            {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
          </Typography>

          <Paper elevation={8} sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, mb: 6 }}>
            <form onSubmit={onSubmit}>
              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <TextField label="اسم المنتج" fullWidth required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="السعر (جنيه)" type="number" fullWidth required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                </Grid>

                <Grid item xs={12}>
                  <FormControl component="fieldset">
                    <FormLabel component="legend">نوع المنتج</FormLabel>
                    <RadioGroup row value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                      <FormControlLabel value="حريمي" control={<Radio />} label="حريمي" />
                      <FormControlLabel value="رجالي" control={<Radio />} label="رجالي" />
                      <FormControlLabel value="أطفالي" control={<Radio />} label="أطفالي" />
                    </RadioGroup>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField label="الوصف (اختياري)" multiline rows={4} fullWidth value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                </Grid>

                <Grid item xs={12} md={6}>
                  <Button variant="outlined" component="label" fullWidth sx={{ py: 2 }}>
                    رفع صور المنتج (حد أقصى 10)
                    <input type="file" hidden multiple accept="image/*" onChange={handleImageChange} />
                  </Button>
                  <Grid container spacing={1} mt={2}>
                    {imagePreviews.map((src, i) => (
                      <Grid item key={i}>
                        <Card elevation={4}>
                          <CardMedia component="img" height="120" image={src} alt={`معاينة ${i + 1}`} sx={{ borderRadius: 2 }} />
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Button variant="outlined" component="label" color="secondary" fullWidth sx={{ py: 2 }}>
                    رفع فيديوهات المنتج (حد أقصى 5)
                    <input type="file" hidden multiple accept="video/*" onChange={handleVideoChange} />
                  </Button>
                  <Grid container spacing={1} mt={2}>
                    {videoPreviews.map((src, i) => (
                      <Grid item key={i}>
                        <Card elevation={4}>
                          <CardMedia component="video" height="120" controls src={src} sx={{ borderRadius: 2 }} />
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 4 }} />
                  <Typography variant="h6" gutterBottom>إدارة الألوان والمقاسات والكميات</Typography>
                  <Button variant="contained" onClick={handleColorAdd} sx={{ mb: 3 }}>
                    إضافة لون جديد
                  </Button>

                  {formData.colors.map((colorItem, colorIndex) => (
                    <Paper key={colorIndex} elevation={5} sx={{ p: 4, mb: 4, borderRadius: 3 }}>
                      <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} sm={4}>
                          <InputLabel>اسم اللون</InputLabel>
                          <Select fullWidth value={colorItem.color} onChange={e => handleColorChange(colorIndex, e.target.value)}>
                            {COLORS_LIST.map(color => (
                              <MenuItem key={color} value={color}>{color}</MenuItem>
                            ))}
                          </Select>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="subtitle1" gutterBottom>
                            المقاسات والكميات للون: <strong>{colorItem.color || 'غير محدد'}</strong>
                          </Typography>
                          <Grid container spacing={2}>
                            {sizesRange.map(size => (
                              <Grid item xs={6} sm={4} md={3} lg={2} key={size}>
                                <TextField
                                  label={`مقاس ${size}`}
                                  type="number"
                                  fullWidth
                                  size="small"
                                  inputProps={{ min: 0 }}
                                  value={colorItem.sizes.find(s => s.size === size)?.quantity || ''}
                                  onChange={e => handleSizeQuantityChange(colorIndex, size, Number(e.target.value) || 0)}
                                />
                              </Grid>
                            ))}
                          </Grid>
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Grid>

                <Grid item xs={12}>
                  <Button type="submit" variant="contained" color="primary" size="large" fullWidth sx={{ py: 2.5, fontSize: '1.2rem' }}>
                    {editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>

          <Typography variant="h5" textAlign="center" gutterBottom sx={{ mb: 4 }}>
            المنتجات المضافة لهذا الفرع
          </Typography>

          {productList.length === 0 ? (
            <Paper sx={ { p: 8, textAlign: 'center', borderRadius: 4 } }>
              <Typography variant="h6" color="text.secondary">
                لم تتم إضافة أي منتجات بعد
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={4}>
              {productList.map(product => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Carousel images={product.images || []} />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom>{product.name}</Typography>
                      <Typography variant="body2">النوع: {product.type}</Typography>
                      <Typography variant="body2" fontWeight="bold">السعر: {product.price} جنيه</Typography>
                      {product.description && <Typography variant="body2" paragraph>الوصف: {product.description}</Typography>}
                      <Typography variant="subtitle1" gutterBottom mt={2}>الألوان والكميات:</Typography>
                      {product.colors.map((c, i) => (
                        <Box key={i} mb={2}>
                          <Typography variant="body2" fontWeight="bold">- {c.color}</Typography>
                          <Grid container spacing={1}>
                            {c.sizes.map(s => (
                              <Grid item key={s.size}>
                                <Paper sx={{ p: 1.5, textAlign: 'center', minWidth: 70 }}>
                                  <Typography variant="caption" display="block">مقاس {s.size}</Typography>
                                  <Typography variant="body1" fontWeight="bold">{s.quantity}</Typography>
                                </Paper>
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      ))}
                    </CardContent>
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end' }}>
                      <IconButton onClick={() => handleEdit(product)} color="primary" size="large">
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(product._id)} color="error" size="large">
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Layout>
    </ThemeProvider>
  );
}
// Carousel احترافي متجاوب مع نقاط سفلية
function Carousel({ images }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const prev = () => setCurrentIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  const next = () => setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  if (!images || images.length === 0) {
    return (
      <Box sx={{ height: 240, bgcolor: 'grey.800', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '16px 16px 0 0' }}>
        <Typography color="text.secondary" variant="h6">لا توجد صور</Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ position: 'relative', height: 240, borderRadius: '16px 16px 0 0', overflow: 'hidden' }}>
      <CardMedia
        component="img"
        image={images[currentIndex].startsWith('blob:') ? images[currentIndex] : `${BASE_URL}${images[currentIndex]}`} // ← إصلاح عرض الصور: إضافة BASE_URL للروابط النسبية
        alt="صورة المنتج"
        sx={{ height: '100%', width: '100%', objectFit: 'cover' }}
      />
      {images.length > 1 && (
        <>
          <IconButton onClick={prev} sx={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(0,0,0,0.6)', '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}>
            <ArrowBackIosNewIcon sx={{ color: 'white' }} />
          </IconButton>
          <IconButton onClick={next} sx={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', bgcolor: 'rgba(0,0,0,0.6)', '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' } }}>
            <ArrowForwardIosIcon sx={{ color: 'white' }} />
          </IconButton>
          <Box sx={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)' }}>
            <Stack direction="row" spacing={1}>
              {images.map((_, i) => (
                <Box key={i} sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: currentIndex === i ? 'primary.main' : 'grey.600', transition: '0.3s' }} />
              ))}
            </Stack>
          </Box>
        </>
      )}
    </Box>
  );
}
export default AddBranchProducts;
