import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Store, Clock, Eye, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import './Home.css'; // Reuse styles from Home

const ShopProducts = () => {
  const { shopId } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shopName, setShopName] = useState('');
  const [shopImageUrl, setShopImageUrl] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchShopProducts = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/shop/${shopId}?page=0&size=50`);
        if (response.data && response.data.success && response.data.data && response.data.data.content) {
          setProducts(response.data.data.content);
          if (response.data.data.content.length > 0) {
            setShopName(response.data.data.content[0].vendorName);
            setShopImageUrl(response.data.data.content[0].shopImageUrl);
          } else {
            setShopName('Shop');
          }
        }
      } catch (error) {
        console.error("Error fetching shop products:", error);
        
        // Fallback: If shopId is a string (e.g. from cached data or missing shopId), fetch all and filter locally
        if (isNaN(shopId)) {
           try {
             // Fetch all products to filter locally
             const fallbackRes = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products?page=0&size=500`);
             if (fallbackRes.data && fallbackRes.data.success && fallbackRes.data.data && fallbackRes.data.data.content) {
                // Filter to match the exact vendor name
                const filtered = fallbackRes.data.data.content.filter(p => p.vendorName === shopId);
                setProducts(filtered);
                setShopName(shopId);
                return;
             }
           } catch (e) {
             console.error("Fallback fetch failed:", e);
           }
        }

        setShopName(isNaN(shopId) ? shopId : 'Shop');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchShopProducts();
  }, [shopId]);

  const addToCart = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login first to add items to your cart!");
      navigate('/login');
      return;
    }
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/cart/add`, { productId, quantity: 1 }, {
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
        <p>Loading shop deals...</p>
    </div>
  );

  return (
    <div className="home-wrapper container" style={{ paddingTop: '2rem' }}>
      <button 
        onClick={() => navigate('/')} 
        style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginBottom: '2rem', fontWeight: '500' }}
      >
        <ArrowLeft size={18} /> Back to Home
      </button>

      <div className="shop-header" style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '2rem', padding: '2rem', background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)', borderRadius: '16px' }}>
        <div style={{ width: '80px', height: '80px', background: 'white', borderRadius: '50%', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
            {shopImageUrl ? (
                <img src={shopImageUrl} alt={shopName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
                <Store size={40} color="var(--primary-color)" />
            )}
        </div>
        <div>
            <h1 style={{ margin: 0, color: '#1e293b', fontSize: '2rem' }}>{shopName}</h1>
            <p style={{ margin: '0.5rem 0 0 0', color: '#64748b' }}>All deals & products from this vendor</p>
        </div>
      </div>
      
      <section className="products-section fade-up" style={{ padding: 0 }}>
        {products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
                <h3>No active products found for this shop.</h3>
            </div>
        ) : (
            <div className="product-grid">
              {products.map(product => (
                <div key={product.id} className="premium-product-card">
                  <div className="card-image-box" onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                    <div className="card-image" style={{ backgroundImage: `url(${product.imageUrl})` }}></div>
                    <div className="premium-badge">
                       <Clock size={12} /> {product.deliveryTime || '30 mins'}
                    </div>
                  </div>
                  <div className="card-details">
                    <h3 className="product-name" title={product.name}>{product.name}</h3>
                    
                    <div className="rating-box">
                       ★★★★☆ <span className="rating-count">(4.5)</span>
                    </div>

                    <div className="vendor-info">
                        Sold by: <span>{product.vendorName}</span>
                    </div>
                    
                    <div className="card-bottom">
                      <div className="price-block">
                        <span className="current-price">₹{product.price.toFixed(2)}</span>
                        <span className="old-price">₹{(product.price * 1.2).toFixed(2)}</span>
                      </div>
                      
                      {localStorage.getItem('role') !== 'ADMIN' && (
                        <button 
                          className="premium-add-btn" 
                          onClick={() => addToCart(product.id)}
                          disabled={product.stockQuantity === 0}
                        >
                          Add To Cart
                        </button>
                      )}
                    </div>
                    {product.stockQuantity > 0 && product.stockQuantity < 5 && (
                        <div className="stock-warning">Only {product.stockQuantity} left!</div>
                    )}
                    {product.stockQuantity === 0 && (
                        <div className="stock-warning out-of-stock">Out of stock</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
        )}
      </section>
    </div>
  );
};

export default ShopProducts;
