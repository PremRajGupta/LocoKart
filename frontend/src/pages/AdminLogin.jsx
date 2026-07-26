import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Store } from 'lucide-react';
import toast from 'react-hot-toast';
import './Auth.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const emailLower = email.toLowerCase();
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/auth/admin/login`, { email: emailLower, password });
      if (response.data.success && response.data.data && response.data.data.token) {
        const { token, role, fullName, shopName, shopImageUrl } = response.data.data;
        if (role === 'CUSTOMER') {
          toast.error('You are a Customer. Please use the Customer Login.');
          return;
        }
        if (role !== 'ADMIN') {
          toast.error('Access Denied. Invalid role.');
          return;
        }
        localStorage.setItem('token', token);
        localStorage.setItem('role', role);
        localStorage.setItem('fullName', fullName);
        localStorage.setItem('email', email); // Save email for super admin check
        if (shopName) {
            localStorage.setItem('shopName', shopName);
        }
        if (shopImageUrl) {
            localStorage.setItem('shopImageUrl', shopImageUrl);
        }
        toast.success(`Welcome to Vendor Portal, ${fullName}!`);
        navigate('/dashboard');
      } else {
        toast.error('Vendor Login failed.');
      }
    } catch (error) {
      toast.error('Access Denied. Please check your credentials.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-panel vendor-auth-card">
        <div className="auth-header-icon">
          <Store size={48} strokeWidth={1.5} />
        </div>
        <h2>Vendor Portal</h2>
        <p>Login to manage your shop</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Vendor Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="password-wrapper">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
              <div className="password-toggle-icon" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
            <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--primary-color)', textDecoration: 'none' }}>Forgot Password?</Link>
          </div>
          <button type="submit" className="auth-submit-btn">Login to Shop</button>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Don't have an account? </span>
            <Link to="/register?type=vendor" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}>
              Sign up
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              &larr; Back to Home
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
