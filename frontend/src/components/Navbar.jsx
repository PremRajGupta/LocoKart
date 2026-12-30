import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, User, LogOut, Package, ShieldCheck, ChevronDown, Store, UserCircle, Bell, Search, MapPin, Clock, UserCog, Settings, Heart, HelpCircle } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('token') !== null;
  const userRole = localStorage.getItem('role');
  const fullName = localStorage.getItem('fullName') || 'User';

  const [pincode, setPincode] = useState(localStorage.getItem('userPincode') || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  
  // Notification State
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  const fetchNotifications = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data && res.data.success) {
        setNotifications(res.data.data);
        // Basic unread logic: if dropdown is closed, show dot if we have notifs
        if (!isNotifOpen && res.data.data.length > 0) {
            setUnreadNotifs(res.data.data.length);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchCartCount = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/cart`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data && res.data.success && res.data.data) {
          const items = res.data.data.items || [];
          const totalItems = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
          setCartCount(totalItems);
        } else {
          setCartCount(0);
        }
      } catch (e) {
        setCartCount(0);
      }
    } else {
      setCartCount(0);
    }
  };

  useEffect(() => {
    fetchCartCount();
    window.addEventListener('cartUpdated', fetchCartCount);
    return () => window.removeEventListener('cartUpdated', fetchCartCount);
  }, []); // Re-run on mount and listen to events

  // Auth Dropdown State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState('customer'); // 'customer' or 'owner'
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsAuthOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('fullName');
    setIsAuthOpen(false);
    navigate('/login');
  };

  const pincodeDebounceRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pincodeDebounceRef.current) clearTimeout(pincodeDebounceRef.current);
    };
  }, []);

  const handlePincodeChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(value);
    if (pincodeDebounceRef.current) clearTimeout(pincodeDebounceRef.current);

    if (value.length === 0 || value.length === 6) {
      pincodeDebounceRef.current = setTimeout(() => {
        if (value) {
          localStorage.setItem('userPincode', value);
        } else {
          localStorage.removeItem('userPincode');
        }
        window.dispatchEvent(new Event('pincodeChanged'));
      }, 250);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
        navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
        navigate('/');
    }
  };

  const closeDropdown = () => setIsAuthOpen(false);

  const handleNotifClick = () => {
    setIsNotifOpen(!isNotifOpen);
    if (!isNotifOpen) {
       setUnreadNotifs(0);
    }
  };

  const handleNotificationAction = async (notification) => {
    setIsNotifOpen(false);
    
    setNotifications(prev => prev.filter(n => n.id !== notification.id));
    if (unreadNotifs > 0) setUnreadNotifs(prev => prev - 1);
    
    navigate(notification.link);
    
    const token = localStorage.getItem('token');
    if (token) {
        try {
            await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/notifications/${notification.id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (err) {
            console.error("Failed to mark notification as read", err);
        }
    }
  };

  return (
    <>
      <nav className="navbar premium-light-glass">
        <div className="navbar-container container">
          
          {/* Left: Logo */}
          <div className="navbar-left">
            <Link to="/" className="navbar-logo">
              <Store className="logo-icon" size={28} /> 
              <span>LocoKart</span>
            </Link>
          </div>

          {userRole !== 'ADMIN' && (
            <div className="navbar-center">
              <form className="premium-search-form" onSubmit={handleSearchSubmit}>
                <div className="search-input-wrapper">
                    <input 
                      type="text"
                      placeholder="Search for products, brands and more..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="main-search-input"
                    />
                    <button type="submit" className="main-search-btn">
                        <Search size={20} />
                    </button>
                </div>
              </form>
            </div>
          )}
          
          {/* Right: Links, Notifications, Cart, Auth */}
          <div className="navbar-right">
            
            {userRole !== 'ADMIN' && (
              <div className="notif-menu-container" ref={notifRef} style={{ position: 'relative' }}>
                <button className="nav-icon-btn" onClick={handleNotifClick}>
                  <Bell size={22} />
                  {unreadNotifs > 0 && <span className="notification-badge">{unreadNotifs}</span>}
                </button>
                {isNotifOpen && (
                  <div className="auth-dropdown fade-in" style={{ right: '-80px', width: '320px', padding: '1rem', top: '45px' }}>
                    <h4 style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.8rem', marginBottom: '0.8rem', color: '#1e293b' }}>Notifications</h4>
                    {notifications.length === 0 ? (
                      <p style={{ fontSize: '0.9rem', color: '#64748b', textAlign: 'center', padding: '1rem 0' }}>No new notifications.</p>
                    ) : (
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem', maxHeight: '350px', overflowY: 'auto' }}>
                        {notifications.map(n => (
                          <li 
                            key={n.id} 
                            onClick={() => handleNotificationAction(n)}
                            style={{ fontSize: '0.9rem', color: '#334155', display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#f8fafc', padding: '0.8rem', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }}
                            onMouseOver={(e) => e.currentTarget.style.background = '#f1f5f9'}
                            onMouseOut={(e) => e.currentTarget.style.background = '#f8fafc'}
                          >
                            <span style={{ color: 'var(--primary-color)', marginTop: '2px' }}>•</span> 
                            <div>
                                <div style={{fontWeight: '500'}}>{n.message}</div>
                                <div style={{fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px'}}>{new Date(n.createdAt).toLocaleString()}</div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            {isAuthenticated ? (
              <>
                {userRole !== 'ADMIN' && (
                  <Link to="/cart" className="nav-icon-btn" title="Cart">
                    <ShoppingCart size={22} />
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                  </Link>
                )}

                <div className="auth-menu-container" ref={dropdownRef}>
                    <button 
                      className="nav-btn auth-trigger-btn logged-in"
                      onClick={() => setIsAuthOpen(!isAuthOpen)}
                    >
                      <User size={18} /> <span className="hide-mobile">{fullName.split(' ')[0]}</span> <ChevronDown size={16} />
                    </button>

                    {isAuthOpen && (
                      <div className="auth-dropdown fade-in">
                         <div className="auth-content">
                             {userRole === 'ADMIN' && (
                              <Link to="/dashboard" className="auth-action-btn primary" onClick={closeDropdown} style={{marginBottom: '10px'}}>
                                  <ShieldCheck size={18} style={{marginRight: '8px'}} /> Vendor Portal
                              </Link>
                             )}
                             
                             <Link to="/profile" className="auth-action-btn secondary" onClick={closeDropdown} style={{marginBottom: '10px', background: '#f8fafc', borderColor: '#e2e8f0', color: '#334155', display: 'flex', justifyContent: 'flex-start'}}>
                                 <UserCog size={18} style={{marginRight: '8px'}}/> My Profile
                             </Link>

                             {userRole !== 'ADMIN' && (
                              <>
                                <Link to="/orders" className="auth-action-btn secondary" onClick={closeDropdown} style={{marginBottom: '10px', background: '#f8fafc', borderColor: '#e2e8f0', color: '#334155', display: 'flex', justifyContent: 'flex-start'}}>
                                    <Package size={18} style={{marginRight: '8px'}}/> My Orders
                                </Link>
                                <Link to="/wishlist" className="auth-action-btn secondary" onClick={closeDropdown} style={{marginBottom: '10px', background: '#f8fafc', borderColor: '#e2e8f0', color: '#334155', display: 'flex', justifyContent: 'flex-start'}}>
                                    <Heart size={18} style={{marginRight: '8px'}}/> Wishlist
                                </Link>
                              </>
                             )}

                             <Link to="/settings" className="auth-action-btn secondary" onClick={closeDropdown} style={{marginBottom: '10px', background: '#f8fafc', borderColor: '#e2e8f0', color: '#334155', display: 'flex', justifyContent: 'flex-start'}}>
                                 <Settings size={18} style={{marginRight: '8px'}}/> Settings
                             </Link>
                             <Link to="/help" className="auth-action-btn secondary" onClick={closeDropdown} style={{marginBottom: '10px', background: '#f8fafc', borderColor: '#e2e8f0', color: '#334155', display: 'flex', justifyContent: 'flex-start'}}>
                                 <HelpCircle size={18} style={{marginRight: '8px'}}/> Help & Support
                             </Link>
                             <button onClick={handleLogout} className="auth-action-btn secondary logout-dropdown-btn">
                               <LogOut size={18} style={{marginRight: '8px'}}/> Logout
                             </button>
                         </div>
                      </div>
                    )}
                </div>
              </>
            ) : (
              <>
                <Link to="/cart" className="nav-icon-btn" title="Cart">
                  <ShoppingCart size={22} />
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </Link>

                <div className="auth-menu-container" ref={dropdownRef}>
                  <button 
                    className="nav-btn auth-trigger-btn"
                    onClick={() => setIsAuthOpen(!isAuthOpen)}
                  >
                    <User size={18} /> <span className="hide-mobile">Account</span> <ChevronDown size={16} />
                  </button>

                  {isAuthOpen && (
                    <div className="auth-dropdown fade-in">
                      <div className="auth-tabs">
                        <button 
                          className={`auth-tab ${authTab === 'customer' ? 'active' : ''}`}
                          onClick={() => setAuthTab('customer')}
                        >
                          <UserCircle size={18} /> Customer
                        </button>
                        <button 
                          className={`auth-tab ${authTab === 'owner' ? 'active' : ''}`}
                          onClick={() => setAuthTab('owner')}
                        >
                          <Store size={18} /> Shop Owner
                        </button>
                      </div>

                      <div className="auth-content">
                        {authTab === 'customer' ? (
                          <>
                            <p className="auth-desc">Login to track orders and save your delivery location.</p>
                            <Link to="/login" className="auth-action-btn primary" onClick={closeDropdown}>
                              Login as Customer
                            </Link>
                            <Link to="/register?type=customer" className="auth-action-link" onClick={closeDropdown}>
                              New customer? <span>Sign Up here</span>
                            </Link>
                          </>
                        ) : (
                          <>
                            <p className="auth-desc">Manage your local shop, add products, and track sales.</p>
                            <Link to="/admin-login" className="auth-action-btn secondary" onClick={closeDropdown}>
                              Login to Vendor Portal
                            </Link>
                            <Link to="/register?type=vendor" className="auth-action-link" onClick={closeDropdown}>
                              Want to sell? <span>Register your shop</span>
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Category Navigation Bar */}
      {userRole !== 'ADMIN' && (
        <div className="category-navbar">
          <div className="container category-nav-container">
            <div className="all-departments-btn">
              <Store size={18} />
              <span>All Departments</span>
              <ChevronDown size={16} />
            </div>
            
            <ul className="category-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/?q=electronics">Electronics</Link></li>
              <li><Link to="/?q=fashion">Fashion</Link></li>
              <li><Link to="/?q=grocery">Grocery</Link></li>
              <li><Link to="/?q=mobiles">Mobiles</Link></li>
              <li><Link to="/?q=home">Home & Kitchen</Link></li>
            </ul>

            <div className="pincode-selector">
              <MapPin size={16} />
              <input 
                type="text" 
                placeholder="Enter Pincode" 
                value={pincode}
                onChange={handlePincodeChange}
                maxLength="6"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
