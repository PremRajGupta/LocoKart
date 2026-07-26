import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Clock, CheckCircle, XCircle, Store } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const CustomerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const [currentTime, setCurrentTime] = useState(new Date().getTime());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date().getTime());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const fetchOrders = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/orders/customer`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data && response.data.success) {
                    setOrders(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch orders:", error);
                toast.error("Failed to load your orders");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [navigate]);

    const getStatusColor = (status) => {
        if (status === 'Delivered Successful') return { bg: '#dcfce7', text: '#166534', icon: <CheckCircle size={16} /> };
        switch(status) {
            case 'PENDING': return { bg: '#fef3c7', text: '#d97706', icon: <Clock size={16} /> };
            case 'PROCESSING': return { bg: '#e0e7ff', text: '#4338ca', icon: <Clock size={16} /> };
            case 'SHIPPED': return { bg: '#dbeafe', text: '#1d4ed8', icon: <Package size={16} /> };
            case 'DELIVERED': return { bg: '#d1fae5', text: '#059669', icon: <CheckCircle size={16} /> };
            case 'CANCELLED': return { bg: '#fee2e2', text: '#dc2626', icon: <XCircle size={16} /> };
            default: return { bg: '#f1f5f9', text: '#475569', icon: <Clock size={16} /> };
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="loader"></div>
            <p>Loading your orders...</p>
        </div>
    );

    const visibleOrders = orders.filter(order => {
        if (order.status === 'ARCHIVED') {
            const updatedTime = new Date(order.updatedAt).getTime();
            return (currentTime - updatedTime) <= 60000;
        }
        return true;
    });

    return (
        <div className="container fade-up" style={{ paddingTop: '2rem', paddingBottom: '4rem', maxWidth: '900px', margin: '0 auto' }}>
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem', color: '#0f172a' }}>
                <Package size={32} color="var(--primary-color)" /> My Orders
            </h1>

            {visibleOrders.length === 0 ? (
                <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: '16px' }}>
                    <Package size={64} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                    <h2 style={{ color: '#475569' }}>No orders yet</h2>
                    <p style={{ color: '#64748b', marginTop: '0.5rem', marginBottom: '2rem' }}>You haven't placed any orders. Start exploring local shops!</p>
                    <button onClick={() => navigate('/')} className="action-btn" style={{ textDecoration: 'none', padding: '0.8rem 2rem' }}>
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {visibleOrders.map(order => {
                        const displayStatus = order.status === 'ARCHIVED_CANCELLED' ? 'CANCELLED' : 
                                              order.status === 'ARCHIVED' ? 'Delivered Successful' : order.status;
                        const statusStyle = getStatusColor(displayStatus);

                        let remainingSeconds = 0;
                        if (order.status === 'ARCHIVED') {
                            const updatedTime = new Date(order.updatedAt).getTime();
                            remainingSeconds = Math.max(0, Math.floor((60000 - (currentTime - updatedTime)) / 1000));
                        }
                        return (
                            <div key={order.id} className="glass-panel" style={{ padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                                    <div>
                                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '4px' }}>Order #{order.orderNumber}</p>
                                        <p style={{ color: '#475569', fontSize: '0.85rem' }}>Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                                        {order.estimatedDeliveryTime && (
                                            <p style={{ color: '#059669', fontSize: '0.9rem', fontWeight: '700', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <Clock size={14} /> ETA: {new Date(order.estimatedDeliveryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </p>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: statusStyle.bg, color: statusStyle.text, padding: '0.4rem 0.8rem', borderRadius: '50px', fontWeight: '600', fontSize: '0.9rem' }}>
                                        {statusStyle.icon} {displayStatus}
                                        {order.status === 'ARCHIVED' && remainingSeconds > 0 && (
                                            <span style={{ marginLeft: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                                (Deleting in {remainingSeconds}s)
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '1rem' }}>
                                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1e293b', marginBottom: '0.8rem' }}>
                                        <Store size={18} /> {order.shopName}
                                    </h4>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                        {order.items.map(item => (
                                            <div key={item.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                                <img src={item.productImageUrl || "https://via.placeholder.com/60"} alt={item.productName} style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                                                <div style={{ flex: 1 }}>
                                                    <h5 style={{ margin: 0, fontSize: '1rem', color: '#334155' }}>{item.productName}</h5>
                                                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Qty: {item.quantity} × ₹{item.unitPrice.toFixed(2)}</p>
                                                </div>
                                                <div style={{ fontWeight: '600', color: '#0f172a' }}>
                                                    ₹{item.subtotal.toFixed(2)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '1rem', borderRadius: '8px', marginTop: '1rem' }}>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                                        <strong>Deliver to:</strong> {order.deliveryAddress} - {order.deliveryPincode}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--primary-color)' }}>
                                            Total: ₹{order.totalAmount.toFixed(2)}
                                        </div>
                                        {displayStatus === 'CANCELLED' && (
                                            <button 
                                                onClick={() => navigate(`/shop/${order.shopId}`)}
                                                className="action-btn"
                                                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', margin: 0 }}
                                            >
                                                Order again
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CustomerOrders;
