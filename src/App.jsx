import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useAuthStore from './store/authStore';

// Layout
import Layout from './components/layout/Layout';
import ScrollToTop from './components/ScrollToTop';

// Pages
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CategoryPage from './pages/CategoryPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import OrdersPage from './pages/OrdersPage';
import FavoritesPage from './pages/FavoritesPage';
import StaticPage from './pages/StaticPage';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders from './pages/admin/AdminOrders';
import AdminBanners from './pages/admin/AdminBanners';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSettings from './pages/admin/AdminSettings';
import AdminAttributes from './pages/admin/AdminAttributes';
import AdminCampaigns from './pages/admin/AdminCampaigns';
import AdminPages from './pages/admin/AdminPages';
import AdminBlog from './pages/admin/AdminBlog';
import AdminSiteContent from './pages/admin/AdminSiteContent';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  const { fetchUser, isAuthenticated } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchUser();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Layout><HomePage /></Layout>} />
          <Route path="/urunler" element={<Layout><ProductsPage /></Layout>} />
          <Route path="/urun/:slug" element={<Layout><ProductDetailPage /></Layout>} />
          <Route path="/kategori/:slug" element={<Layout><CategoryPage /></Layout>} />
          <Route path="/sepet" element={<Layout><CartPage /></Layout>} />
          <Route path="/odeme" element={<Layout><CheckoutPage /></Layout>} />
          
          {/* Auth Routes - No Header/Footer */}
          <Route path="/giris" element={<LoginPage />} />
          <Route path="/kayit" element={<RegisterPage />} />
          
          {/* Protected Routes */}
          <Route path="/hesabim" element={<Layout><ProfilePage /></Layout>} />
          <Route path="/siparislerim" element={<Layout><OrdersPage /></Layout>} />
          <Route path="/favorilerim" element={<Layout><FavoritesPage /></Layout>} />
          
          {/* Static Pages & Blog */}
          <Route path="/sayfa/:slug" element={<Layout><StaticPage /></Layout>} />
          <Route path="/blog" element={<Layout><BlogPage /></Layout>} />
          <Route path="/blog/:slug" element={<Layout><BlogDetailPage /></Layout>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="urunler" element={<AdminProducts />} />
            <Route path="urunler/ekle" element={<AdminProductForm />} />
            <Route path="urunler/:id" element={<AdminProductForm />} />
            <Route path="kategoriler" element={<AdminCategories />} />
            <Route path="siparisler" element={<AdminOrders />} />
            <Route path="bannerlar" element={<AdminBanners />} />
            <Route path="kullanicilar" element={<AdminUsers />} />
            <Route path="ozellikler" element={<AdminAttributes />} />
            <Route path="kampanyalar" element={<AdminCampaigns />} />
            <Route path="sayfalar" element={<AdminPages />} />
            <Route path="blog" element={<AdminBlog />} />
            <Route path="icerikler" element={<AdminSiteContent />} />
            <Route path="ayarlar" element={<AdminSettings />} />
          </Route>
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
