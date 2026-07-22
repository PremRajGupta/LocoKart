import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  const location = useLocation();
  const isAuthenticated = localStorage.getItem('token') !== null;

  return (
    <footer className="main-footer">
      <div className="container footer-content">
        <div className="footer-left">
          <p>&copy; {new Date().getFullYear()} LocoKart. All rights reserved.</p>
        </div>
        {!isAuthenticated && (
          <div className="footer-right">
            <Link to="/super-admin-login" className="admin-login-btn">
              <ShieldCheck size={18} />
              Admin Login
            </Link>
          </div>
        )}
      </div>
    </footer>
  );
};

export default Footer;
