import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Clock, CheckCircle, ChevronRight, XCircle } from 'lucide-react';
import './Orders.css';
import { Link } from 'react-router-dom';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please login to view your orders.');
          setLoading(false);
          return;
        }

        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/orders/my-orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data && response.data.success) {
          setOrders(response.data.data || []);
        } else {
          setError('Failed to fetch orders.');
        }
      } catch (err) {
        console.error(err);
        setError('An error occurred while fetching orders.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING': return <Clock className="status-icon pending" />;
      case 'DELIVERED': return <CheckCircle className="status-icon delivered" />;
      case 'CANCELLED': return <XCircle className="status-icon cancelled" />;
      default: return <Package className="status-icon default" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', { 
      day: 'numeric', month: 'short', year: 'numeric', 
      hour: 'numeric', minute: 'numeric', hour12: true 
    }).format(date);
  };

  if (loading) {
    return <div className="orders-container"><div className="loader">Loading your orders...</div></div>;
  }

  if (error) {
    return (
      <div className="orders-container">
        <div className="empty-orders glass-panel">
          <Package size={48} className="empty-icon" />
          <h2>Oops!</h2>
          <p>{error}</p>
          <Link to="/" className="action-btn">Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-container container fade-in">
      <div className="orders-header">
        <h1>My Orders</h1>
        <p>Track, return, or buy things again</p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders glass-panel">
          <Package size={64} className="empty-icon" />
          <h2>No orders yet</h2>
          <p>Looks like you haven't placed any orders. Start shopping from your local vendors today!</p>
          <Link to="/" className="action-btn">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card glass-panel">
              <div className="order-header">
                <div className="order-meta">
                  <div className="meta-item">
                    <span className="label">ORDER PLACED</span>
                    <span className="value">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="meta-item">
                    <span className="label">TOTAL</span>
                    <span className="value">₹{order.totalAmount?.toFixed(2)}</span>
                  </div>
                  <div className="meta-item">
                    <span className="label">ORDER #</span>
                    <span className="value">{order.orderNumber}</span>
                  </div>
                  {order.estimatedDeliveryTime && (
                    <div className="meta-item" style={{ background: '#ecfdf5', padding: '5px 12px', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
                      <span className="label" style={{ color: '#059669' }}>ESTIMATED DELIVERY</span>
                      <span className="value" style={{ color: '#059669', fontSize: '1.05rem' }}>
                        {new Date(order.estimatedDeliveryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  )}
                </div>
                <div className="order-status-badge">
                  {getStatusIcon(order.status)}
                  <span className={`status-text ${order.status?.toLowerCase()}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="order-items">
                {order.orderItems && order.orderItems.map((item) => (
                  <div key={item.id} className="order-item">
                    <img 
                      src={item.product?.imageUrl || 'https://via.placeholder.com/80'} 
                      alt={item.product?.name} 
                      className="item-image"
                    />
                    <div className="item-details">
                      <h4 className="item-name">{item.product?.name}</h4>
                      <p className="item-vendor">Sold by: {item.product?.vendorName || 'LocoKart Vendor'}</p>
                      <div className="item-price-qty">
                        <span className="item-price">₹{item.unitPrice?.toFixed(2)}</span>
                        <span className="item-qty">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <div className="item-actions">
                      <button className="secondary-btn">Track Package</button>
                      <button className="secondary-btn outline">Write a Review</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
