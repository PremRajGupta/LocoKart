import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import { Toaster } from 'react-hot-toast';

// Lazy-load secondary routes so the initial bundle stays small (especially AdminDashboard & Firebase)
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Cart = lazy(() => import('./pages/Cart'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const SuperAdminLogin = lazy(() => import('./pages/SuperAdminLogin'));
const ShopProducts = lazy(() => import('./pages/ShopProducts'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const CustomerOrders = lazy(() => import('./pages/CustomerOrders'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Help = lazy(() => import('./pages/Help'));

const RouteFallback = () => (
  <div className="loading-container">
    <div className="loader"></div>
    <p>Loading...</p>
  </div>
);

function App() {
  return (
    <Router>
      <Toaster position="top-center" />
      <Navbar />
      <main className="page-wrapper container" style={{ minHeight: '80vh' }}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop/:shopId" element={<ShopProducts />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={<CustomerOrders />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/help" element={<Help />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/super-admin" element={<SuperAdminLogin />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={<AdminDashboard />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/super-admin-login" element={<SuperAdminLogin />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </Router>
  );
}

export default App;
