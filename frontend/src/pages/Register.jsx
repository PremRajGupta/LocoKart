import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { UserCircle, Store, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import './Auth.css';

const Register = () => {
  const [isVendor, setIsVendor] = useState(false);
  const [formData, setFormData] = useState({ 
    fullName: '', 
    email: '', 
    password: '', 
    phoneNumber: '',
    shopName: '',
    pincode: '',
    address: '',
    shopLocation: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('type') === 'vendor') {
      setIsVendor(true);
    } else if (params.get('type') === 'customer') {
      setIsVendor(false);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isVendor 
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/auth/admin/register` 
        : `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/auth/register`;

      const submissionData = {
        ...formData,
        email: formData.email.toLowerCase()
      };

      await axios.post(endpoint, submissionData);
      toast.success('Registration successful! Please login.');
      setTimeout(() => {
        navigate(isVendor ? '/admin-login' : '/login');
      }, 1500);
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(`Registration failed: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-panel" style={{ maxWidth: isVendor ? '500px' : '400px' }}>
        
        <div className="auth-toggle-group">
          <button 
            className={`auth-toggle-btn ${!isVendor ? 'active' : ''}`}
            onClick={() => setIsVendor(false)}
            type="button"
          >
            <UserCircle size={18}/> Customer
          </button>
          <button 
            className={`auth-toggle-btn ${isVendor ? 'active' : ''}`}
            onClick={() => setIsVendor(true)}
            type="button"
          >
            <Store size={18}/> Shop Owner
          </button>
        </div>

        <h2>{isVendor ? 'Register Your Shop' : 'Create Account'}</h2>
        <p>{isVendor ? 'Start selling your products locally' : 'Join us to start shopping locally'}</p>
        
        <form onSubmit={handleSubmit}>
          {/* Common Fields */}
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" name="fullName" onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input 
              type="tel" 
              name="phoneNumber"
              value={formData.phoneNumber} 
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                if (val.length <= 10) {
                  setFormData({...formData, phoneNumber: val});
                }
              }} 
              required 
              maxLength="10"
              placeholder="10-digit mobile number"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="password-wrapper">
              <input 
                type={showPassword ? "text" : "password"} 
                name="password" 
                onChange={handleChange} 
                required 
              />
              <div className="password-toggle-icon" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </div>
            </div>
          </div>

          {/* Vendor Specific Fields */}
          {isVendor && (
            <div className="vendor-fields fade-in">
              <div className="form-group">
                <label>Shop Name</label>
                <input type="text" name="shopName" onChange={handleChange} required={isVendor} />
              </div>
            </div>
          )}

          {/* Location Fields (Common for both) */}
          <div className="location-fields fade-in">
            <div className="form-group">
              <label>{isVendor ? 'Shop Pincode (Where you deliver)' : 'Delivery Pincode'}</label>
              <input type="text" name="pincode" onChange={handleChange} required maxLength="6" />
            </div>
            
            {isVendor && (
              <>
                <div className="form-group">
                  <label>Full Shop Address</label>
                  <textarea 
                     name="address" 
                     onChange={handleChange} 
                     required 
                     rows="3"
                     style={{width: '100%', borderRadius: '8px', padding: '0.8rem', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-primary)'}}
                  ></textarea>
                </div>
                <div className="form-group">
                  <label>Shop Google Maps Link (Optional)</label>
                  <input type="text" name="shopLocation" onChange={handleChange} />
                </div>
              </>
            )}
          </div>

          <button type="submit" className="auth-submit-btn">
            {isVendor ? 'Open Shop Account' : 'Register Account'}
          </button>
          
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              &larr; Back to Home
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
