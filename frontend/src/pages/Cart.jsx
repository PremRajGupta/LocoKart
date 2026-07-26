import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag, MapPin, Map as MapIcon, X, Search } from 'lucide-react';

import toast from 'react-hot-toast';
import './Home.css'; // Reusing some styles

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [deliveryDetails, setDeliveryDetails] = useState({
    deliveryAddress: '',
    landmark: '',
    deliveryPincode: '',
    customerPhone: '',
    mapLocation: ''
  });
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const fetchCart = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setCart(response.data.data);
      }
      
      // Try to pre-fill user details if available
      try {
          const userRes = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/auth/me`, {
              headers: { Authorization: `Bearer ${token}` }
          });
          if(userRes.data && userRes.data.success) {
              const u = userRes.data.data;
              setDeliveryDetails({
                  deliveryAddress: u.address || '',
                  deliveryPincode: u.pincode || '',
                  customerPhone: u.phoneNumber || '',
                  mapLocation: u.shopLocation || ''
              });
          }
      } catch (e) {
          // Ignore, just don't pre-fill
      }
    } catch (error) {
      console.error('Error fetching cart', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleUpdateQuantity = async (productId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;

    try {
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/cart/update/${productId}`, { quantity: newQuantity }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCart();
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      toast.error(`Error updating quantity: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/cart/remove/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCart();
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      toast.error(`Error removing item: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  const handleCheckout = async () => {
    if (!deliveryDetails.deliveryAddress || !deliveryDetails.deliveryPincode || !deliveryDetails.customerPhone || !deliveryDetails.landmark) {
        toast.error("Please fill in all mandatory details (Phone, Pincode, Address, Landmark) to checkout");
        return;
    }

    if (!/^\d{10}$/.test(deliveryDetails.customerPhone)) {
        toast.error("Phone number must be exactly 10 digits");
        return;
    }

    if (!/^\d{6}$/.test(deliveryDetails.deliveryPincode)) {
        toast.error("Pincode must be exactly 6 digits");
        return;
    }
    
    setIsProcessing(true);
    try {
        const payload = {
            ...deliveryDetails,
            deliveryAddress: deliveryDetails.landmark 
                ? `${deliveryDetails.deliveryAddress} (Landmark: ${deliveryDetails.landmark})`
                : deliveryDetails.deliveryAddress
        };
        
        await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/orders/checkout`, payload, {
            headers: { Authorization: `Bearer ${token}` }
        });
        toast.success("Order placed successfully! Redirecting...");
        window.dispatchEvent(new Event('cartUpdated'));
        setTimeout(() => {
            navigate('/orders');
        }, 1500);
    } catch (error) {
        toast.error(`Checkout failed: ${error.response?.data?.message || 'Server error'}`);
        setIsProcessing(false);
    }
  };



  if (!token) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>You are not logged in</h2>
        <p style={{ margin: '1rem 0' }}>Please log in to view your cart.</p>
        <Link to="/login" className="action-btn" style={{ textDecoration: 'none' }}>Login Now</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading your cart...</p>
      </div>
    );
  }

  const hasItems = cart && cart.items && cart.items.length > 0;

  return (
    <div className="container" style={{ padding: '2rem 0', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-light)', textDecoration: 'none' }}>
          <ArrowLeft size={20} /> Back to Shopping
        </Link>
      </div>

      <h1 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <ShoppingBag size={32} color="var(--primary-color)" /> Your Shopping Cart
      </h1>

      {!hasItems ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: '16px' }}>
          <ShoppingBag size={64} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
          <h2 style={{ color: '#475569' }}>Your cart is empty</h2>
          <p style={{ color: '#64748b', marginTop: '0.5rem', marginBottom: '2rem' }}>Looks like you haven't added anything to your cart yet.</p>
          <Link to="/" className="action-btn" style={{ textDecoration: 'none', padding: '0.8rem 2rem' }}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-grid" style={{ alignItems: 'start' }}>
          {/* Cart Items List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {cart.items.map((item) => (
              <div key={item.id} className="glass-panel" style={{ display: 'flex', gap: '1.5rem', padding: '1.5rem', borderRadius: '12px', alignItems: 'center' }}>
                <img 
                  src={item.product.imageUrl || "https://via.placeholder.com/100"} 
                  alt={item.product.name} 
                  style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }}
                />
                
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>{item.product.name}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Sold by: {item.product.vendorName || 'LocoKart Vendor'}</p>
                  
                  {item.product.stockQuantity > 0 && item.product.stockQuantity < 5 && (
                      <div style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                          Only {item.product.stockQuantity} left!
                      </div>
                  )}

                  <h4 style={{ color: 'var(--primary-color)', fontSize: '1.2rem' }}>₹{item.product.price.toFixed(2)}</h4>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.3rem' }}>
                    <button 
                      onClick={() => handleUpdateQuantity(item.product.id, item.quantity, -1)}
                      style={{ background: 'none', border: 'none', cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer', color: '#64748b', padding: '0.2rem', opacity: item.quantity <= 1 ? 0.5 : 1 }}
                      disabled={item.quantity <= 1}
                    >
                      <Minus size={16} />
                    </button>
                    <span style={{ fontWeight: '600', minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                    <button 
                      onClick={() => handleUpdateQuantity(item.product.id, item.quantity, 1)}
                      style={{ background: 'none', border: 'none', cursor: item.quantity >= item.product.stockQuantity ? 'not-allowed' : 'pointer', color: '#64748b', padding: '0.2rem', opacity: item.quantity >= item.product.stockQuantity ? 0.5 : 1 }}
                      disabled={item.quantity >= item.product.stockQuantity}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <button 
                    onClick={() => handleRemoveItem(item.product.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.9rem', fontWeight: '500' }}
                  >
                    <Trash2 size={16} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', position: 'sticky', top: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>Order Summary</h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: '#475569' }}>
              <span>Items ({cart.items.reduce((sum, item) => sum + item.quantity, 0)}):</span>
              <span>₹{cart.totalAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: '#475569' }}>
              <span>Delivery Fee:</span>
              <span style={{ color: '#10b981' }}>FREE</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px dashed #cbd5e1', fontWeight: '700', fontSize: '1.2rem' }}>
              <span>Total:</span>
              <span style={{ color: 'var(--primary-color)' }}>₹{cart.totalAmount.toFixed(2)}</span>
            </div>

            <div style={{ marginTop: '2rem' }}>
                <h4 style={{ marginBottom: '1rem', color: '#1e293b' }}>Delivery Details</h4>
                <input 
                    type="text" 
                    placeholder="Phone Number (10 digits) *" 
                    value={deliveryDetails.customerPhone}
                    onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length <= 10) setDeliveryDetails({...deliveryDetails, customerPhone: val});
                    }}
                    style={{ width: '100%', padding: '0.8rem', marginBottom: '0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <input 
                    type="text" 
                    placeholder="Pincode (6 digits) *" 
                    value={deliveryDetails.deliveryPincode}
                    onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length <= 6) setDeliveryDetails({...deliveryDetails, deliveryPincode: val});
                    }}
                    style={{ width: '100%', padding: '0.8rem', marginBottom: '0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <textarea 
                    placeholder="Full Delivery Address *" 
                    value={deliveryDetails.deliveryAddress}
                    onChange={(e) => setDeliveryDetails({...deliveryDetails, deliveryAddress: e.target.value})}
                    style={{ width: '100%', padding: '0.8rem', marginBottom: '0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', minHeight: '80px', resize: 'vertical' }}
                />
                <input 
                    type="text" 
                    placeholder="Nearby Landmark (e.g. Near Nimt Hospital) *" 
                    value={deliveryDetails.landmark}
                    onChange={(e) => setDeliveryDetails({...deliveryDetails, landmark: e.target.value})}
                    style={{ width: '100%', padding: '0.8rem', marginBottom: '0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <input 
                    type="text" 
                    placeholder="Google Map Link (Optional)" 
                    value={deliveryDetails.mapLocation}
                    onChange={(e) => setDeliveryDetails({...deliveryDetails, mapLocation: e.target.value})}
                    style={{ width: '100%', padding: '0.8rem', marginBottom: '1.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
            </div>

            <button 
                className="action-btn" 
                style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', opacity: isProcessing ? 0.7 : 1 }} 
                onClick={handleCheckout}
                disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Proceed to Checkout'}
            </button>
          </div>
        </div>
      )}


    </div>
  );
};

export default Cart;
