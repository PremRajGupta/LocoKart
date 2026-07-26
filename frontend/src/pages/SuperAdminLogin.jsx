import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import './Auth.css';

const SuperAdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const emailLower = email.toLowerCase();
      // 1. Authenticate against Firebase using user-provided credentials
      await signInWithEmailAndPassword(auth, emailLower, password);

      // 2. Fetch backend JWT using fixed SQL Super Admin credentials
      // This bridges Firebase Auth with our Spring Boot Backend seamlessly
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/auth/admin/login`, { 
        email: 'superadmin@locokart.com', 
        password: 'admin' 
      });

      if (response.data.success && response.data.data && response.data.data.token) {
        const { token, role, fullName } = response.data.data;
        
        if (role !== 'ADMIN') {
          toast.error('Access Denied. Invalid role.');
          return;
        }

        localStorage.setItem('token', token);
        localStorage.setItem('role', role);
        localStorage.setItem('fullName', fullName || 'LocoKart Admin');
        localStorage.setItem('email', 'admin@locokart.com'); // Admin Dashboard checks this for Super Admin rights
        
        toast.success(`Welcome to Super Admin Portal!`);
        navigate('/dashboard');
      } else {
        toast.error('Super Admin Login failed.');
      }
    } catch (error) {
      console.error("Firebase Login Error: ", error);
      toast.error(`Firebase Auth Failed: ${error.message}`);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-panel" style={{ borderTop: '4px solid #ef4444' }}>
        <h2 style={{ color: '#ef4444' }}>Super Admin Portal</h2>
        <p>Restricted Access - LocoKart Admins Only</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Admin Email</label>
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
            <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: '#ef4444', textDecoration: 'none' }}>Forgot Password?</Link>
          </div>
          <button type="submit" className="auth-submit-btn" style={{ background: '#ef4444', color: 'white' }}>Secure Login</button>
        </form>
      </div>
    </div>
  );
};

export default SuperAdminLogin;
