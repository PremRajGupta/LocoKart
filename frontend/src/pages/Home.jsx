import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Clock, MapPin, Store, ArrowRight, Monitor, Smartphone, Shirt, ShoppingBasket, Sparkles, Home as HomeIcon, Gamepad2, Dumbbell } from 'lucide-react';
import toast from 'react-hot-toast';
import './Home.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8081';
const PRODUCTS_CACHE_PREFIX = 'locokart_products_v1_';
const BANNERS_CACHE_KEY = 'locokart_banners_v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes stale-while-revalidate

const readCache = (key) => {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.ts !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeCache = (key, data) => {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore storage quota errors
  }
};

const Home = () => {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('q') || '';
  const initialPincode = localStorage.getItem('userPincode') || '';
  const initialCacheKey = `${PRODUCTS_CACHE_PREFIX}${keyword}_${initialPincode}`;
  const cachedProducts = readCache(initialCacheKey);
  const cachedBanners = readCache(BANNERS_CACHE_KEY);

  const [products, setProducts] = useState(cachedProducts?.data || []);
  const [banners, setBanners] = useState(cachedBanners?.data || []);
  const [loading, setLoading] = useState(!cachedProducts?.data?.length);
  const [fetchError, setFetchError] = useState(false);
  const navigate = useNavigate();
  
  // Deal of the Day Timer
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = midnight - now;

      if (diff <= 0) return "00 : 00 : 00";

      const h = Math.floor((diff / (1000 * 60 * 60)) % 24).toString().padStart(2, '0');
      const m = Math.floor((diff / 1000 / 60) % 60).toString().padStart(2, '0');
      const s = Math.floor((diff / 1000) % 60).toString().padStart(2, '0');
      
      return `${h} : ${m} : ${s}`;
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const cached = readCache(BANNERS_CACHE_KEY);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS && Array.isArray(cached.data)) {
      return;
    }
    const fetchBanners = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/banners`, { timeout: 15000 });
        if (response.data.success && Array.isArray(response.data.data)) {
          setBanners(response.data.data);
          writeCache(BANNERS_CACHE_KEY, response.data.data);
        }
      } catch (error) {
        console.error("Error fetching banners", error);
      }
    };
    fetchBanners();
  }, []);

  // Pincode State
  const [inputPincode, setInputPincode] = useState(initialPincode);
  const [activePincode, setActivePincode] = useState(initialPincode);

  useEffect(() => {
    let cancelled = false;
    const storedPincode = localStorage.getItem('userPincode') || '';
    setInputPincode(storedPincode);
    setActivePincode(storedPincode);

    const fetchProducts = async (pincodeValue) => {
      const cacheKey = `${PRODUCTS_CACHE_PREFIX}${keyword}_${pincodeValue}`;
      const cached = readCache(cacheKey);
      const hasCached = Array.isArray(cached?.data) && cached.data.length > 0;

      if (hasCached) {
        setProducts(cached.data);
        setLoading(false);
        setFetchError(false);
      } else {
        setLoading(true);
        setFetchError(false);
      }

      try {
        let url;
        if (keyword || pincodeValue) {
          url = `${API_BASE}/api/products/search?page=0&size=60`;
          if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
          if (pincodeValue) url += `&pincode=${encodeURIComponent(pincodeValue)}`;
        } else {
          url = `${API_BASE}/api/products?page=0&size=60`;
        }

        const response = await axios.get(url, { timeout: 25000 });
        if (cancelled) return;

        const content = response.data?.data?.content;
        if (response.data?.success && Array.isArray(content)) {
          setProducts(content);
          setFetchError(false);
          if (content.length > 0) {
            writeCache(cacheKey, content);
          }
        } else {
          if (!hasCached) setProducts([]);
        }
      } catch (error) {
        if (cancelled) return;
        console.error("Error fetching products", error);
        if (!hasCached) {
          setFetchError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProducts(storedPincode);

    const handlePincodeChange = () => {
      const newPin = localStorage.getItem('userPincode') || '';
      setActivePincode(newPin);
      setInputPincode(newPin);
      fetchProducts(newPin);
    };

    window.addEventListener('pincodeChanged', handlePincodeChange);
    return () => {
      cancelled = true;
      window.removeEventListener('pincodeChanged', handlePincodeChange);
    };
  }, [keyword]);

  const submitPincode = (e) => {
    e.preventDefault();
    if(inputPincode.trim().length > 0) {
        localStorage.setItem('userPincode', inputPincode.trim());
        window.dispatchEvent(new Event('pincodeChanged'));
    } else {
        localStorage.removeItem('userPincode');
        window.dispatchEvent(new Event('pincodeChanged'));
    }
  };

  const addToCart = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("Please login first to add items to your cart!");
      navigate('/login');
      return;
    }
    try {
      await axios.post(`${API_BASE}/api/cart/add`, { productId, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Item added to cart successfully!");
      // Dispatch an event so Navbar can update the cart count if it listens to it
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      toast.error(`Error adding to cart: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  // Group products by shop
  const groupedProducts = products.reduce((acc, product) => {
    const shopId = product.shopId || product.vendorName;
    if (!acc[shopId]) {
      acc[shopId] = {
        shopId: shopId,
        vendorName: product.vendorName,
        products: []
      };
    }
    if (acc[shopId].products.length < 5) {
      acc[shopId].products.push(product);
    }
    return acc;
  }, {});

  const shops = Object.values(groupedProducts);

  const getBanner = (position) => banners.find(b => b.position === position) || {};
  const mainBanner = getBanner('MAIN');
  const topBanner = getBanner('SIDE_TOP');
  const bottomBanner = getBanner('SIDE_BOTTOM');

  return (
    <div className="home-wrapper">
      {!keyword && (
        <>
          {/* Premium Banners Grid Section — renders immediately without blocking on products API */}
          <section className="container hero-banners-section fade-up">
            <div className="banners-grid">
              <div className="main-banner">
                <div className="banner-content">
                  <span className="banner-subtitle">{mainBanner.subtitle || 'Top Tech'}</span>
                  <h2>{mainBanner.title || <><span style={{whiteSpace: 'pre-line'}}>MacBook Pro M3</span><br />Supercharged.</>}</h2>
                  <p>{mainBanner.description || 'Up to 20% Off on latest models'}</p>
                  <button className="shop-now-btn" onClick={() => navigate(mainBanner.link || '/?q=macbook')}>{mainBanner.buttonText || 'Shop Now'}</button>
                </div>
                <img src={mainBanner.imageUrl || "https://plus.unsplash.com/premium_photo-1752230474021-5749c334925a?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"} alt="Main Banner" className="banner-img-bg" fetchPriority="high" decoding="async" />
              </div>
              <div className="side-banners">
                <div className="small-banner banner-blue">
                  <div className="banner-content">
                    <span className="banner-subtitle">{topBanner.subtitle || 'Audio'}</span>
                    <h3>{topBanner.title || <><span style={{whiteSpace: 'pre-line'}}>Premium</span><br />Headphones</>}</h3>
                    <button className="shop-now-btn small" onClick={() => navigate(topBanner.link || '/?q=headphones')}>{topBanner.buttonText || 'Explore'}</button>
                  </div>
                  <img src={topBanner.imageUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80"} alt="Top Side Banner" className="banner-img-right" decoding="async" />
                </div>
                <div className="small-banner banner-dark">
                  <div className="banner-content">
                    <span className="banner-subtitle">{bottomBanner.subtitle || 'Smart Wearables'}</span>
                    <h3>{bottomBanner.title || <><span style={{whiteSpace: 'pre-line'}}>iWatch Series</span><br />Latest Edition</>}</h3>
                    <button className="shop-now-btn small" onClick={() => navigate(bottomBanner.link || '/?q=watch')}>{bottomBanner.buttonText || 'Grab Deal'}</button>
                  </div>
                  <img src={bottomBanner.imageUrl || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&q=80"} alt="Bottom Side Banner" className="banner-img-right" decoding="async" />
                </div>
              </div>
            </div>
          </section>


          {/* Deal Of The Day */}
          <section className="container deal-of-day-section fade-up" style={{ animationDelay: '0.1s' }}>
            <div className="dod-header">
              <h2>Deal Of The Day</h2>
              <span className="timer-badge">Ends in: {timeLeft}</span>
            </div>
          </section>
        </>
      )}

      {/* Unified Product Grid Section */}
      <section className="products-section container fade-up" style={{ animationDelay: '0.15s' }}>
        <div className="section-header">
          <h2 className="section-title">{keyword ? `Search Results for "${keyword}"` : `Top Picks Near You`}</h2>
        </div>

        {loading ? (
          <div className="shop-group">
            <div className="shop-header">
              <div className="skeleton skeleton-title"></div>
              <div className="skeleton skeleton-btn-sm"></div>
            </div>
            <div className="product-grid">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div key={idx} className="premium-product-card skeleton-card">
                  <div className="skeleton skeleton-img"></div>
                  <div className="card-details">
                    <div className="skeleton skeleton-line"></div>
                    <div className="skeleton skeleton-line short"></div>
                    <div className="skeleton skeleton-line price"></div>
                    <div className="skeleton skeleton-btn"></div>
                  </div>
                </div>
              ))}
            </div>
            <p className="skeleton-caption">Finding local vendors near {activePincode || 'you'}...</p>
          </div>
        ) : fetchError ? (
          <div className="empty-products-state">
            <p>Server is waking up or temporarily unreachable. Please try again.</p>
            <button className="shop-now-btn small" onClick={() => window.dispatchEvent(new Event('pincodeChanged'))}>
              Retry
            </button>
          </div>
        ) : shops.length === 0 ? (
          <div className="empty-products-state">
            <p>No products found{activePincode ? ` for pincode ${activePincode}` : ''}.</p>
          </div>
        ) : (
          shops.map(shop => (
            <div key={shop.shopId} className="shop-group">
              <div className="shop-header">
                <h3 className="shop-title">
                  <Store size={22} className="shop-icon" /> {shop.vendorName}
                </h3>
                <button className="view-all-btn" onClick={() => navigate(`/shop/${shop.shopId}`)}>
                  See All <ArrowRight size={16} />
                </button>
              </div>
              
              <div className="product-grid">
                {shop.products.slice(0, 5).map(product => (
                  <div key={product.id} className="premium-product-card">
                    <div className="card-image-box" onClick={() => navigate(`/product/${product.id}`)} style={{ cursor: 'pointer' }}>
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="card-image-img"
                        loading="lazy"
                        decoding="async"
                      />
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
                        
                        <div className={`stock-warning ${product.stockQuantity === 0 ? 'out-of-stock' : ''}`}>
                          {product.stockQuantity === 0 
                            ? 'Out of stock' 
                            : (product.stockQuantity > 0 && product.stockQuantity < 5 
                                ? `Only ${product.stockQuantity} left!` 
                                : '\u00A0')}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default Home;
