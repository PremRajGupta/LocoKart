import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Store, ArrowLeft, Clock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import './Home.css'; // Reusing some base styles

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/${id}`);
        if (response.data && response.data.success) {
          setProduct(response.data.data);
        } else {
          toast.error("Product not found");
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
        toast.error("Error fetching product details");
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [id]);

  const addToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login first to add items to your cart!");
      navigate('/login');
      return;
    }
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/cart/add`, { productId: product.id, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Item added to cart successfully!");
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      toast.error(`Error adding to cart: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  if (loading) return (
    <div className="loading-container">
        <div className="loader"></div>
        <p>Loading product details...</p>
    </div>
  );

  if (!product) return (
    <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
      <h2>Product not found</h2>
      <button onClick={() => navigate('/')} className="auth-action-btn primary" style={{ marginTop: '1rem' }}>Back to Home</button>
    </div>
  );

  return (
    <div className="container fade-up" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <button 
        onClick={() => navigate(-1)} 
        style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginBottom: '2rem', fontWeight: '500' }}
      >
        <ArrowLeft size={18} /> Back
      </button>

      <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
        {/* Left Side: Product Image */}
        <div style={{ flex: '1 1 400px', background: '#fff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <img 
                src={product.imageUrl} 
                alt={product.name} 
                style={{ width: '100%', height: 'auto', minHeight: '400px', objectFit: 'cover' }} 
            />
        </div>

        {/* Right Side: Product Details */}
        <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column' }}>
            <h1 style={{ fontSize: '2.5rem', margin: '0 0 1rem 0', color: '#0f172a' }}>{product.name}</h1>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary-color)', marginBottom: '0.5rem' }}>
                ₹{product.price.toFixed(2)}
            </div>
            
            {product.stockQuantity > 0 && product.stockQuantity < 5 && (
                <div style={{ color: '#ef4444', fontSize: '1rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
                    Hurry! Only {product.stockQuantity} left in stock.
                </div>
            )}
            {product.stockQuantity === 0 && (
                <div style={{ color: '#ef4444', fontSize: '1rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
                    Out of stock
                </div>
            )}
            {product.stockQuantity >= 5 && (
                <div style={{ marginBottom: '1.5rem' }}></div>
            )}

            <p style={{ color: '#475569', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                {product.description}
            </p>

            {/* Vendor Info Card */}
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#fff', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            {product.shopImageUrl ? (
                                <img src={product.shopImageUrl} alt={product.vendorName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <Store size={24} color="var(--primary-color)" />
                            )}
                        </div>
                        <div>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Sold by</p>
                            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>{product.vendorName}</h4>
                        </div>
                    </div>
                    <button 
                        onClick={() => navigate(`/shop/${product.shopId || product.vendorName}`)}
                        style={{ background: '#e2e8f0', color: '#334155', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
                    >
                        Visit Shop
                    </button>
                </div>
            </div>

            {/* Action Buttons */}
            {localStorage.getItem('role') !== 'ADMIN' && (
                <button 
                    onClick={addToCart}
                    disabled={product.stockQuantity === 0}
                    style={product.stockQuantity === 0 
                        ? { background: '#ccc', color: '#666', border: 'none', padding: '1rem', borderRadius: '12px', fontSize: '1.1rem', fontWeight: '700', cursor: 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }
                        : { background: 'var(--primary-color)', color: '#fff', border: 'none', padding: '1rem', borderRadius: '12px', fontSize: '1.1rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(37,99,235,0.2)' }
                    }
                >
                    <ShoppingCart size={20} /> {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            )}

            {/* Trust Badges */}
            <div style={{ display: 'flex', gap: '2rem', marginTop: '3rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontWeight: '500' }}>
                    <Clock size={20} /> Local Fast Delivery
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', fontWeight: '500' }}>
                    <ShieldCheck size={20} /> Verified Seller
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
