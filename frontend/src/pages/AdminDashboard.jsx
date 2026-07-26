import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { PackagePlus, Trash2, Store, Pencil, Eye, EyeOff, Upload, Camera, PackageSearch, Clock, CheckCircle, Truck, Users, Shield, Settings, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import './Dashboard.css';

const AdminDashboard = () => {
  const initialEmail = localStorage.getItem('email');
  const initialIsSuperAdmin = initialEmail === 'admin@locokart.com';
  const [activeTab, setActiveTab] = useState(initialIsSuperAdmin ? 'vendors' : 'products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderFilter, setOrderFilter] = useState('ALL');
  
  const [paymentTimeFilter, setPaymentTimeFilter] = useState('ALL');
  const [paymentItemSearch, setPaymentItemSearch] = useState('');
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', stockQuantity: '', categoryId: 1, imageUrl: '', isActive: true });
  
  const [shopImage, setShopImage] = useState(localStorage.getItem('shopImageUrl') || null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  
  const [platformSettings, setPlatformSettings] = useState({ supportEmail: '', supportPhone: '', faqUrl: '', contactMessage: '' });
  const [savingSettings, setSavingSettings] = useState(false);
  
  const [banners, setBanners] = useState([
    { position: 'MAIN', subtitle: 'TOP TECH', title: 'MacBook Pro M3\nSupercharged.', description: 'Up to 20% Off on latest models', buttonText: 'Shop Now', imageUrl: 'https://plus.unsplash.com/premium_photo-1752230474021-5749c334925a?q=80&w=1170&auto=format&fit=crop', link: '/?q=macbook' },
    { position: 'SIDE_TOP', subtitle: 'AUDIO', title: 'Premium\nHeadphones', description: '', buttonText: 'Explore', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80', link: '/?q=headphones' },
    { position: 'SIDE_BOTTOM', subtitle: 'SMART WEARABLES', title: 'iWatch Series\nLatest Edition', description: '', buttonText: 'Grab Deal', imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&q=80', link: '/?q=watch' }
  ]);
  const [savingBanners, setSavingBanners] = useState(false);

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const fullName = localStorage.getItem('fullName') || 'Vendor';
  const shopName = localStorage.getItem('shopName') || 'My Shop';
  const email = localStorage.getItem('email');
  const isSuperAdmin = email === 'admin@locokart.com';

  if (role !== 'ADMIN') {
    return <div className="dashboard-container"><h1>Access Denied. Vendors Only.</h1></div>;
  }

  const [vendors, setVendors] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    fetchUsers('SHOPKEEPER');
    fetchUsers('CUSTOMER');
    fetchSettings();
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/banners`);
      if (response.data.success && response.data.data.length > 0) {
        setBanners(prev => prev.map(b => {
          const found = response.data.data.find(dbBanner => dbBanner.position === b.position);
          if (found) {
              return { ...b, ...found, link: found.link || b.link };
          }
          return b;
        }));
      }
    } catch (error) {
      console.error('Error fetching banners', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/settings`);
      if (response.data.success && response.data.data) {
        setPlatformSettings(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching settings', error);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/settings`, platformSettings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Platform Settings updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveBanner = async (e, position) => {
    e.preventDefault();
    setSavingBanners(true);
    try {
      const bannerData = banners.find(b => b.position === position);
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/banners`, bannerData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`${position} Banner updated successfully`);
    } catch (error) {
      toast.error(`Failed to update ${position} banner`);
    } finally {
      setSavingBanners(false);
    }
  };

  const fetchUsers = async (role) => {
    try {
      if (role === 'SHOPKEEPER') {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/vendors`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          setVendors(response.data.data.filter(v => v.email !== 'superadmin@locokart.com'));
        }
      } else {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/users?role=${role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          setCustomers(response.data.data.content);
        }
      }
    } catch (error) {
      console.error(`Error fetching ${role}s`, error);
    }
  };

  const handleToggleUserStatus = async (userId, role) => {
    try {
      if (role === 'SHOPKEEPER') {
        await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/vendors/${userId}/status`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/users/${userId}/status`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      toast.success(`${role === 'SHOPKEEPER' ? 'Vendor' : 'User'} status updated`);
      fetchUsers(role);
    } catch (error) {
      toast.error(`Error updating ${role === 'SHOPKEEPER' ? 'vendor' : 'user'} status`);
    }
  };

  const handleDeleteUser = async (userId, role) => {
    if (!window.confirm(`Are you sure you want to permanently delete this ${role}?`)) return;
    try {
      const url = role === 'SHOPKEEPER' 
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/vendors/${userId}`
        : `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/admin/users/${userId}`;
        
      await axios.delete(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("User deleted");
      fetchUsers(role);
    } catch (error) {
      toast.error("Error deleting user");
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/vendor`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success && response.data.data.content) {
        setProducts(response.data.data.content);
      }
    } catch (error) {
      console.error('Error fetching products', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/orders/vendor`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data && response.data.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching orders', error);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus, estimatedMinutes = null) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/orders/${orderId}/status`, { 
        status: newStatus,
        estimatedDeliveryMinutes: estimatedMinutes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(estimatedMinutes ? "Delivery time updated!" : "Order status updated!");
      fetchOrders();
    } catch (error) {
      toast.error(`Error updating status: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete/remove this order?")) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Order removed from dashboard.");
      fetchOrders();
    } catch (error) {
      toast.error(`Error deleting order: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadingImage(true);
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/upload-image`, formData, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      if (response.data.success) {
        setNewProduct({...newProduct, imageUrl: response.data.data});
      }
    } catch (error) {
      toast.error(`Error uploading image: ${error.response?.data?.message || error.message || "Server Error"}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchProducts(); // Refresh list
    } catch (error) {
      toast.error("Error deleting product");
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/${id}/toggle-status`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchProducts(); // Refresh list
    } catch (error) {
      toast.error("Error updating product status");
    }
  };

  const handleEditClick = (p) => {
    setNewProduct({
      name: p.name,
      description: p.description,
      price: p.price,
      stockQuantity: p.stockQuantity,
      categoryId: p.category ? p.category.id : 1,
      imageUrl: p.imageUrl,
      isActive: p.active
    });
    setEditingProductId(p.id);
    setShowAddForm(true);
    setActiveTab('products');
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/${editingProductId}`, newProduct, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products`, newProduct, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setShowAddForm(false);
      setEditingProductId(null);
      setNewProduct({ name: '', description: '', price: '', stockQuantity: '', categoryId: 1, imageUrl: '', isActive: true });
      fetchProducts();
    } catch (error) {
      toast.error(`Error saving product: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  const handleShopImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const uploadRes = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/upload-image`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}` 
        }
      });
      
      const newImageUrl = uploadRes.data.data;
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/shops/me/image`, { imageUrl: newImageUrl }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setShopImage(newImageUrl);
      localStorage.setItem('shopImageUrl', newImageUrl);
      toast.success('Shop photo updated successfully!');
    } catch (error) {
      toast.error(`Error uploading image: ${error.response?.data?.message || 'Failed to upload'}`);
    } finally {
      setUploadingImage(false);
    }
  };

  const visibleOrders = orders.filter(o => o.status !== 'ARCHIVED' && o.status !== 'ARCHIVED_CANCELLED');
  const activeOrdersCount = visibleOrders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length;
  const pendingOrdersCount = visibleOrders.filter(o => o.status === 'PENDING').length;
  const processingOrdersCount = visibleOrders.filter(o => o.status === 'PROCESSING').length;
  const shippedOrdersCount = visibleOrders.filter(o => o.status === 'SHIPPED').length;

  const filteredOrders = orderFilter === 'ALL' 
    ? visibleOrders 
    : visibleOrders.filter(o => o.status === orderFilter);

  const todayStr = new Date().toLocaleDateString();
  const todaysEarnings = orders
    .filter(o => new Date(o.createdAt).toLocaleDateString() === todayStr && o.status === 'ARCHIVED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  let completedOrders = orders.filter(o => o.status === 'ARCHIVED');
  
  if (paymentTimeFilter === '7DAYS') {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    completedOrders = completedOrders.filter(o => new Date(o.createdAt) >= sevenDaysAgo);
  } else if (paymentTimeFilter === 'THIS_MONTH') {
    const now = new Date();
    completedOrders = completedOrders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
    });
  } else if (paymentTimeFilter === 'LAST_MONTH') {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    completedOrders = completedOrders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= lastMonth && orderDate < thisMonth;
    });
  }

  const totalFilteredEarnings = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  
  const itemSales = {};
  completedOrders.forEach(order => {
    order.items.forEach(item => {
      if (paymentItemSearch && !item.productName.toLowerCase().includes(paymentItemSearch.toLowerCase())) {
        return; // skip if search doesn't match
      }
      if (!itemSales[item.productId]) {
        itemSales[item.productId] = { name: item.productName, image: item.productImageUrl, quantitySold: 0, totalEarned: 0 };
      }
      itemSales[item.productId].quantitySold += item.quantity;
      itemSales[item.productId].totalEarned += item.subtotal;
    });
  });
  const topSellingItems = Object.values(itemSales).sort((a, b) => b.quantitySold - a.quantitySold);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div 
            className="shop-avatar-container" 
            style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid white', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', flexShrink: 0 }}
          >
            {isSuperAdmin ? (
                <Shield size={40} color="#ef4444" />
            ) : shopImage ? (
                <img src={shopImage} alt="Shop" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
                <Store size={40} color="var(--accent-color)" />
            )}
            
            <div 
                className="avatar-overlay" 
                onClick={() => fileInputRef.current?.click()}
                style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, cursor: 'pointer', transition: 'opacity 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
            >
                <Camera size={24} color="white" />
            </div>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleShopImageUpload} 
                accept="image/*" 
                style={{ display: 'none' }} 
            />
          </div>

          <div>
            <h1 style={{ display: 'flex', alignItems: 'center' }}>
              {isSuperAdmin ? 'LocoKart Administration' : shopName}
              {uploadingImage && <span style={{ fontSize: '1rem', marginLeft: '10px', color: '#64748b' }}>Uploading...</span>}
            </h1>
            <p style={{ margin: '0.5rem 0 0 0' }}>
              Welcome back, <strong>{fullName}</strong>. 
              {isSuperAdmin ? ' Manage platform users, vendors and system settings here.' : ' Manage your inventory and orders here.'}
            </p>
          </div>
        </div>
        {!isSuperAdmin && (
          <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', padding: '0.8rem 1.5rem', borderRadius: '12px', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)', minWidth: '150px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.9 }}>Today's Earnings</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>₹{todaysEarnings.toFixed(2)}</span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', padding: '0 10px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="tab-buttons glass-panel" style={{ display: 'flex', flexWrap: 'wrap', background: 'rgba(255, 255, 255, 0.6)', borderRadius: '12px', padding: '6px', border: '1px solid var(--glass-border)' }}>
          {!isSuperAdmin && (
            <>
              <button 
                onClick={() => setActiveTab('products')} 
                style={{ padding: '8px 20px', background: activeTab === 'products' ? 'white' : 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'products' ? '600' : '500', color: activeTab === 'products' ? 'var(--primary-color)' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: activeTab === 'products' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
              >
                <PackagePlus size={18} /> Products
              </button>
              <button 
                onClick={() => setActiveTab('orders')} 
                style={{ padding: '8px 20px', background: activeTab === 'orders' ? 'white' : 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'orders' ? '600' : '500', color: activeTab === 'orders' ? 'var(--primary-color)' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', position: 'relative', boxShadow: activeTab === 'orders' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
              >
                <PackageSearch size={18} /> Orders
                {activeOrdersCount > 0 && (
                  <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ef4444', color: 'white', fontSize: '0.75rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold', boxShadow: '0 2px 4px rgba(239, 68, 68, 0.3)' }}>
                    {activeOrdersCount}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setActiveTab('payments')} 
                style={{ padding: '8px 20px', background: activeTab === 'payments' ? 'white' : 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'payments' ? '600' : '500', color: activeTab === 'payments' ? '#10b981' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: activeTab === 'payments' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
              >
                Payments
              </button>
            </>
          )}
          {isSuperAdmin && (
            <>
              <button 
                onClick={() => setActiveTab('vendors')} 
                style={{ padding: '8px 20px', background: activeTab === 'vendors' ? 'white' : 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'vendors' ? '600' : '500', color: activeTab === 'vendors' ? '#a855f7' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: activeTab === 'vendors' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
              >
                <Store size={18} /> Vendors
              </button>
              <button 
                onClick={() => setActiveTab('customers')} 
                style={{ padding: '8px 20px', background: activeTab === 'customers' ? 'white' : 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'customers' ? '600' : '500', color: activeTab === 'customers' ? '#ef4444' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: activeTab === 'customers' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
              >
                <Users size={18} /> Customers
              </button>
              <button 
                onClick={() => setActiveTab('settings')} 
                style={{ padding: '8px 20px', background: activeTab === 'settings' ? 'white' : 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'settings' ? '600' : '500', color: activeTab === 'settings' ? '#10b981' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: activeTab === 'settings' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
              >
                <Settings size={18} /> Settings
              </button>
              <button 
                onClick={() => setActiveTab('promotion')} 
                style={{ padding: '8px 20px', background: activeTab === 'promotion' ? 'white' : 'transparent', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'promotion' ? '600' : '500', color: activeTab === 'promotion' ? '#f59e0b' : '#64748b', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: activeTab === 'promotion' ? '0 2px 4px rgba(0,0,0,0.05)' : 'none' }}
              >
                <Sparkles size={18} /> Promotion
              </button>
            </>
          )}
        </div>
        
        {activeTab === 'products' && (
          <button className="action-btn" style={{ margin: 0, padding: '0 1.5rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)', whiteSpace: 'nowrap' }} onClick={() => {
            setShowAddForm(!showAddForm);
            if (showAddForm) {
              setEditingProductId(null);
              setNewProduct({ name: '', description: '', price: '', stockQuantity: '', categoryId: 1, imageUrl: '', isActive: true });
            }
          }}>
            {showAddForm ? 'Cancel' : <><PackagePlus size={18} /> Add New Item</>}
          </button>
        )}
      </div>

      {activeTab === 'products' && showAddForm && (
        <div className="dashboard-card glass-panel fade-in" style={{ marginBottom: '2rem' }}>
          <h3>{editingProductId ? 'Edit Item' : 'Add New Item'}</h3>
          <form onSubmit={handleAddProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <input type="text" placeholder="Item Name" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required className="form-input"/>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
              <div style={{display: 'flex', gap: '10px'}}>
                <input type="text" placeholder="Image URL (Link)" value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} required className="form-input" style={{flex: 1, marginBottom: 0}}/>
                <label className="action-btn" style={{margin: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: '130px', background: newProduct.imageUrl ? '#dcfce7' : '#f1f5f9', color: newProduct.imageUrl ? '#166534' : '#334155', border: newProduct.imageUrl ? '1px solid #86efac' : '1px solid #cbd5e1'}}>
                  {uploadingImage ? 'Uploading...' : (newProduct.imageUrl ? 'Uploaded ✓' : 'Upload Image')}
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{display: 'none'}} />
                </label>
              </div>
              {newProduct.imageUrl && (
                <div style={{display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0'}}>
                  <img src={newProduct.imageUrl} alt="Preview" style={{width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px'}} />
                  <span style={{fontSize: '0.85rem', color: '#64748b'}}>Image preview</span>
                </div>
              )}
            </div>
            <input type="number" placeholder="Price (₹)" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} required className="form-input"/>
            <input type="number" placeholder="Stock Quantity" value={newProduct.stockQuantity} onChange={e => setNewProduct({...newProduct, stockQuantity: e.target.value})} required className="form-input"/>
            <textarea placeholder="Description" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} required className="form-input" style={{gridColumn: '1 / span 2'}} rows="3"/>
            <button type="submit" className="action-btn" style={{gridColumn: '1 / span 2'}}>{editingProductId ? 'Update Item' : 'Publish Item to LocoKart'}</button>
          </form>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="dashboard-card glass-panel fade-in">
          <h3>Your Products</h3>
          {loading ? <p>Loading inventory...</p> : (
            <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr><td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>You haven't added any items yet.</td></tr>
                ) : (
                  products.map(p => (
                    <tr key={p.id}>
                      <td>
                        <img src={p.imageUrl || "https://via.placeholder.com/50"} alt={p.name} style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px'}} />
                      </td>
                      <td style={{fontWeight: '600'}}>{p.name}</td>
                      <td>₹{p.price.toFixed(2)}</td>
                      <td>{p.stockQuantity} units</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <label className="switch" title="Toggle Active Status">
                            <input type="checkbox" checked={!!p.active} onChange={() => handleToggleStatus(p.id)} />
                            <span className="slider round"></span>
                          </label>
                          <span style={{ 
                            fontSize: '0.85rem', 
                            fontWeight: '600',
                            color: p.active ? '#166534' : '#991b1b'
                          }}>
                            {p.active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <button className="action-btn" onClick={() => handleEditClick(p)} title="Edit Item" style={{marginRight: '8px', padding: '0.4rem', backgroundColor: 'transparent', color: 'var(--primary-color)', border: '1px solid var(--primary-color)'}}>
                          <Pencil size={18} />
                        </button>
                        <button className="delete-btn" onClick={() => handleDelete(p.id)} title="Remove Item">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="dashboard-card glass-panel fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Customer Orders</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <div 
                onClick={() => setOrderFilter('ALL')}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', background: orderFilter === 'ALL' ? '#334155' : '#f1f5f9', padding: '6px 12px', borderRadius: '8px', color: orderFilter === 'ALL' ? '#fff' : '#334155', fontWeight: 'bold', border: '1px solid #334155', transition: 'all 0.2s' }}>
                 <PackageSearch size={16} /> {visibleOrders.length} All
              </div>
              <div 
                onClick={() => setOrderFilter(orderFilter === 'PENDING' ? 'ALL' : 'PENDING')}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', background: orderFilter === 'PENDING' ? '#d97706' : '#fef3c7', padding: '6px 12px', borderRadius: '8px', color: orderFilter === 'PENDING' ? '#fff' : '#d97706', fontWeight: 'bold', border: '1px solid #d97706', transition: 'all 0.2s' }}>
                 <Clock size={16} /> {pendingOrdersCount} Pending
              </div>
              <div 
                onClick={() => setOrderFilter(orderFilter === 'PROCESSING' ? 'ALL' : 'PROCESSING')}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', background: orderFilter === 'PROCESSING' ? '#0284c7' : '#e0f2fe', padding: '6px 12px', borderRadius: '8px', color: orderFilter === 'PROCESSING' ? '#fff' : '#0284c7', fontWeight: 'bold', border: '1px solid #0284c7', transition: 'all 0.2s' }}>
                 <PackageSearch size={16} /> {processingOrdersCount} Processing
              </div>
              <div 
                onClick={() => setOrderFilter(orderFilter === 'SHIPPED' ? 'ALL' : 'SHIPPED')}
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', background: orderFilter === 'SHIPPED' ? '#4f46e5' : '#e0e7ff', padding: '6px 12px', borderRadius: '8px', color: orderFilter === 'SHIPPED' ? '#fff' : '#4f46e5', fontWeight: 'bold', border: '1px solid #4f46e5', transition: 'all 0.2s' }}>
                 <Truck size={16} /> {shippedOrdersCount} Shipped
              </div>
            </div>
          </div>

          {ordersLoading ? <p>Loading orders...</p> : (
            orders.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                <PackageSearch size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>No orders yet. They will appear here when customers buy your products.</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
                <PackageSearch size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>No orders found for the selected status.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {filteredOrders.map(order => (
                  <div key={order.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                    
                    {/* Order Header */}
                    <div style={{ background: '#f8fafc', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0' }}>
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#0f172a' }}>Order #{order.orderNumber}</div>
                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                          Placed: {new Date(order.createdAt).toLocaleString()}
                          {order.estimatedDeliveryTime && (
                            <span style={{ marginLeft: '10px', color: '#059669', fontWeight: 'bold' }}>
                              ETA: {new Date(order.estimatedDeliveryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--primary-color)' }}>
                          ₹{order.totalAmount.toFixed(2)}
                        </span>
                        
                        {order.status === 'DELIVERED' ? (
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            style={{ padding: '6px 12px', borderRadius: '6px', backgroundColor: '#10b981', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                            title="Mark as Done and Remove"
                          >
                            <CheckCircle size={16} /> Done
                          </button>
                        ) : order.status === 'CANCELLED' ? (
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            style={{ padding: '6px 12px', borderRadius: '6px', backgroundColor: '#ef4444', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                            title="Delete Cancelled Order"
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                        ) : (
                          <select 
                            onChange={(e) => {
                              if (e.target.value) {
                                handleUpdateOrderStatus(order.id, order.status, parseInt(e.target.value));
                                e.target.value = "";
                              }
                            }}
                            style={{ 
                              padding: '6px 12px', 
                              borderRadius: '6px', 
                              border: '1px solid #cbd5e1',
                              fontWeight: '600',
                              backgroundColor: '#f1f5f9',
                              color: '#334155',
                              outline: 'none',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="">Set ETA</option>
                            <option value="10">10 mins</option>
                            <option value="15">15 mins</option>
                            <option value="30">30 mins</option>
                            <option value="60">1 hour</option>
                          </select>
                        )}

                        <select 
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          style={{ 
                            padding: '6px 12px', 
                            borderRadius: '6px', 
                            border: '1px solid #cbd5e1',
                            fontWeight: '600',
                            backgroundColor: order.status === 'PENDING' ? '#fef3c7' : 
                                            order.status === 'SHIPPED' ? '#dbeafe' : 
                                            order.status === 'DELIVERED' ? '#d1fae5' : '#f1f5f9',
                            color: order.status === 'PENDING' ? '#d97706' : 
                                   order.status === 'SHIPPED' ? '#1d4ed8' : 
                                   order.status === 'DELIVERED' ? '#059669' : '#334155',
                            outline: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </div>
                    </div>

                    {/* Order Details Body */}
                    <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: '2rem' }}>
                      {/* Customer Info */}
                      <div>
                        <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px', marginBottom: '12px' }}>Customer Details</h4>
                        <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '8px' }}>
                          <p style={{ margin: '0 0 8px 0', fontWeight: '600', color: '#1e293b' }}>{order.customerName}</p>
                          <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: '#475569' }}>📞 {order.customerPhone}</p>
                          <p style={{ margin: '0 0 8px 0', fontSize: '0.9rem', color: '#475569' }}>📍 {order.deliveryAddress}</p>
                          <p style={{ margin: '0', fontSize: '0.9rem', color: '#475569' }}><strong>Pincode:</strong> {order.deliveryPincode}</p>
                          {order.mapLocation && (
                            <a href={order.mapLocation} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '10px', fontSize: '0.85rem', color: '#3b82f6', textDecoration: 'none', fontWeight: '500' }}>
                              🔗 View Map Location
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Items Info */}
                      <div>
                        <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px', marginBottom: '12px' }}>Order Items ({order.items.length})</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {order.items.map(item => (
                            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                              <img src={item.productImageUrl || "https://via.placeholder.com/40"} alt={item.productName} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: '600', fontSize: '0.95rem', color: '#1e293b' }}>{item.productName}</div>
                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>₹{item.unitPrice.toFixed(2)} × {item.quantity}</div>
                              </div>
                              <div style={{ fontWeight: 'bold', color: '#0f172a' }}>
                                ₹{item.subtotal.toFixed(2)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Payment Summary */}
                      <div>
                        <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.5px', marginBottom: '12px' }}>Payment Summary</h4>
                        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>
                            <span>Total Items:</span>
                            <strong>{order.items.reduce((acc, item) => acc + item.quantity, 0)}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.9rem', color: '#475569' }}>
                            <span>Item Total:</span>
                            <strong>₹{order.totalAmount.toFixed(2)}</strong>
                          </div>
                          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 'bold', color: '#0f172a' }}>
                            <span>Earnings:</span>
                            <span style={{ color: 'var(--primary-color)' }}>₹{order.totalAmount.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="dashboard-card glass-panel fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3>Earnings & Payments</h3>
            <div style={{ background: '#f1f5f9', padding: '8px 16px', borderRadius: '8px', fontWeight: 'bold', color: '#0f172a' }}>
              Selected Period Earnings: <span style={{ color: '#10b981' }}>₹{totalFilteredEarnings.toFixed(2)}</span>
            </div>
          </div>
          
          {/* Filters */}
          <div style={{ display: 'flex', gap: '15px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
              <PackageSearch size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input 
                type="text" 
                placeholder="Search items by name..." 
                value={paymentItemSearch}
                onChange={(e) => setPaymentItemSearch(e.target.value)}
                style={{ padding: '8px 12px 8px 32px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', width: '100%', fontSize: '0.9rem' }}
              />
            </div>
            <select 
              value={paymentTimeFilter} 
              onChange={(e) => setPaymentTimeFilter(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', backgroundColor: '#f8fafc', color: '#334155', fontWeight: '500', minWidth: '150px', cursor: 'pointer' }}
            >
              <option value="ALL">All Time</option>
              <option value="7DAYS">Last 7 Days</option>
              <option value="THIS_MONTH">This Month</option>
              <option value="LAST_MONTH">Last Month</option>
            </select>
          </div>

          <h4 style={{ marginBottom: '1rem', color: '#475569' }}>Product Sales Summary</h4>
          {topSellingItems.length === 0 ? (
            <p style={{ color: '#64748b' }}>No completed orders yet to show earnings.</p>
          ) : (
            <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity Sold</th>
                  <th>Total Earned</th>
                </tr>
              </thead>
              <tbody>
                {topSellingItems.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' }}>
                      <img src={item.image || "https://via.placeholder.com/40"} alt={item.name} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                      {item.name}
                    </td>
                    <td>{item.quantitySold} units</td>
                    <td style={{ fontWeight: 'bold', color: '#10b981' }}>₹{item.totalEarned.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'vendors' && (
        <div className="dashboard-card glass-panel fade-in">
          <h3>Manage Vendors</h3>
          <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Shop Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Total Items</th>
                <th>Out of Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vendors.length === 0 ? (
                <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No vendors found.</td></tr>
              ) : (
                vendors.map(v => (
                  <tr key={v.id}>
                    <td style={{fontWeight: '600'}}>{v.fullName}</td>
                    <td style={{color: '#64748b', fontWeight: '500'}}>{v.shopName || 'N/A'}</td>
                    <td>{v.email}</td>
                    <td>{v.phoneNumber || 'N/A'}</td>
                    <td style={{fontWeight: 'bold', color: '#334155'}}>{v.totalItems || 0}</td>
                    <td style={{fontWeight: 'bold', color: v.outOfStockItems > 0 ? '#ef4444' : '#10b981'}}>{v.outOfStockItems || 0}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label className="switch" title="Toggle Active Status">
                          <input type="checkbox" checked={!!v.active} onChange={() => handleToggleUserStatus(v.id, 'SHOPKEEPER')} />
                          <span className="slider round"></span>
                        </label>
                        <span style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: '600',
                          color: v.active ? '#166534' : '#991b1b'
                        }}>
                          {v.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <button className="delete-btn" onClick={() => handleDeleteUser(v.id, 'SHOPKEEPER')} title="Delete Vendor">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="dashboard-card glass-panel fade-in">
          <h3>Manage Customers</h3>
          <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No customers found.</td></tr>
              ) : (
                customers.map(c => (
                  <tr key={c.id}>
                    <td style={{fontWeight: '600'}}>{c.fullName}</td>
                    <td>{c.email}</td>
                    <td>{c.phoneNumber || 'N/A'}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label className="switch" title="Toggle Active Status">
                          <input type="checkbox" checked={!!c.active} onChange={() => handleToggleUserStatus(c.id, 'CUSTOMER')} />
                          <span className="slider round"></span>
                        </label>
                        <span style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: '600',
                          color: c.active ? '#166534' : '#991b1b'
                        }}>
                          {c.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <button className="delete-btn" onClick={() => handleDeleteUser(c.id, 'CUSTOMER')} title="Delete Customer">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {activeTab === 'settings' && isSuperAdmin && (
        <div className="dashboard-card glass-panel fade-in">
          <h3>Platform Settings</h3>
          <p style={{ color: '#64748b', marginBottom: '2rem' }}>Update contact information shown on the Help & Support page.</p>
          <form onSubmit={handleSaveSettings} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', maxWidth: '600px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#334155' }}>Support Email</label>
              <input type="email" value={platformSettings.supportEmail} onChange={e => setPlatformSettings({...platformSettings, supportEmail: e.target.value})} required className="form-input" style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#334155' }}>Support Phone</label>
              <input type="text" value={platformSettings.supportPhone} onChange={e => setPlatformSettings({...platformSettings, supportPhone: e.target.value})} required className="form-input" style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#334155' }}>FAQ URL / Link</label>
              <input type="text" value={platformSettings.faqUrl} onChange={e => setPlatformSettings({...platformSettings, faqUrl: e.target.value})} className="form-input" style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#334155' }}>Contact Message</label>
              <textarea value={platformSettings.contactMessage} onChange={e => setPlatformSettings({...platformSettings, contactMessage: e.target.value})} className="form-input" style={{ width: '100%', minHeight: '80px', resize: 'vertical' }} placeholder="Drop us an email and we'll get back to you within 24 hours." />
            </div>
            <button type="submit" className="action-btn" style={{ width: 'auto', padding: '0.8rem 2rem' }} disabled={savingSettings}>
              {savingSettings ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'promotion' && isSuperAdmin && (
        <div className="dashboard-card glass-panel fade-in">

          <h3>Promotional Banners</h3>
          <p style={{ color: '#64748b', marginBottom: '2rem' }}>Update the banners shown on the Home page.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
            {banners.map((banner, index) => (
              <div key={banner.position} style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
                <h4 style={{ marginBottom: '1rem', color: '#0f172a' }}>
                  {banner.position === 'MAIN' ? 'Main Hero Banner (Left)' : 
                   banner.position === 'SIDE_TOP' ? 'Top Side Banner (Right)' : 
                   'Bottom Side Banner (Right)'}
                </h4>
                <form onSubmit={(e) => handleSaveBanner(e, banner.position)} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Image URL</label>
                    <input 
                      type="text" 
                      value={banner.imageUrl || ''} 
                      onChange={(e) => {
                        const newBanners = [...banners];
                        newBanners[index].imageUrl = e.target.value;
                        setBanners(newBanners);
                      }} 
                      className="form-input" 
                      placeholder="https://..." 
                      required 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Subtitle (e.g. Top Tech)</label>
                    <input 
                      type="text" 
                      value={banner.subtitle || ''} 
                      onChange={(e) => {
                        const newBanners = [...banners];
                        newBanners[index].subtitle = e.target.value;
                        setBanners(newBanners);
                      }} 
                      className="form-input" 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Title</label>
                    <input 
                      type="text" 
                      value={banner.title || ''} 
                      onChange={(e) => {
                        const newBanners = [...banners];
                        newBanners[index].title = e.target.value;
                        setBanners(newBanners);
                      }} 
                      className="form-input" 
                      required
                    />
                  </div>
                  {banner.position === 'MAIN' && (
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Description</label>
                      <input 
                        type="text" 
                        value={banner.description || ''} 
                        onChange={(e) => {
                          const newBanners = [...banners];
                          newBanners[index].description = e.target.value;
                          setBanners(newBanners);
                        }} 
                        className="form-input" 
                      />
                    </div>
                  )}
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Button Text</label>
                    <input 
                      type="text" 
                      value={banner.buttonText || ''} 
                      onChange={(e) => {
                        const newBanners = [...banners];
                        newBanners[index].buttonText = e.target.value;
                        setBanners(newBanners);
                      }} 
                      className="form-input" 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.85rem', fontWeight: '500' }}>Redirect Link (URL or /path)</label>
                    <input 
                      type="text" 
                      value={banner.link || ''} 
                      onChange={(e) => {
                        const newBanners = [...banners];
                        newBanners[index].link = e.target.value;
                        setBanners(newBanners);
                      }} 
                      className="form-input" 
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                    <button type="submit" className="action-btn" disabled={savingBanners}>
                      {savingBanners ? 'Saving...' : 'Save Banner'}
                    </button>
                  </div>
                </form>
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
