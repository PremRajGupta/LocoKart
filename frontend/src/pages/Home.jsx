import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Clock, MapPin, Store, ArrowRight, Monitor, Smartphone, Shirt, ShoppingBasket, Sparkles, Home as HomeIcon, Gamepad2, Dumbbell } from 'lucide-react';
import toast from 'react-hot-toast';
import './Home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('q') || '';
  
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
    const fetchBanners = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/banners`);
        if (response.data.success) {
          setBanners(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching banners", error);
      }
    };
    fetchBanners();
  }, []);

  // Pincode State
  const [inputPincode, setInputPincode] = useState('');
  const [activePincode, setActivePincode] = useState('');

  useEffect(() => {
    // Initialize pincode from storage
    const storedPincode = localStorage.getItem('userPincode') || '';
    setInputPincode(storedPincode);
    setActivePincode(storedPincode);

    const fetchProducts = async () => {
      try {
        const pincode = localStorage.getItem('userPincode') || '';
        const timestamp = new Date().getTime();
        let url;
        if (keyword || pincode) {
            url = `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/search?page=0&size=500&t=${timestamp}`;
            if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
            if (pincode) url += `&pincode=${encodeURIComponent(pincode)}`;
        } else {
            url = `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products?page=0&size=500&t=${timestamp}`;
        }
            
        const response = await axios.get(url);
        
        if(response.data && response.data.success && response.data.data && response.data.data.content && response.data.data.content.length > 0) {
            setProducts(response.data.data.content);
        } else {
            throw new Error("No real data yet or empty result for pincode");
        }
      } catch (error) {
        console.log("Using fallback mock multi-vendor data.");
        
        const isLocal = !!localStorage.getItem('userPincode');
        
        // Mock General Products Data
        
      } finally {
        setLoading(false);
      }
    };
    
    fetchProducts();

    const handlePincodeChange = () => {
      setLoading(true);
      const newPin = localStorage.getItem('userPincode');
      setActivePincode(newPin);
      fetchProducts();
    };

    window.addEventListener('pincodeChanged', handlePincodeChange);
    return () => window.removeEventListener('pincodeChanged', handlePincodeChange);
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
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/cart/add`, { productId, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Item added to cart successfully!");
      // Dispatch an event so Navbar can update the cart count if it listens to it
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      toast.error(`Error adding to cart: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  if (loading) return (
    <div className="loading-container">
        <div className="loader"></div>
        <p>Finding local vendors near {activePincode || 'you'}...</p>
    </div>
  );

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
          {/* Premium Banners Grid Section */}
          <section className="container hero-banners-section fade-up">
            <div className="banners-grid">
              <div className="main-banner">
                <div className="banner-content">
                  <span className="banner-subtitle">{mainBanner.subtitle || 'Top Tech'}</span>
                  <h2>{mainBanner.title || <><span style={{whiteSpace: 'pre-line'}}>MacBook Pro M3</span><br />Supercharged.</>}</h2>
                  <p>{mainBanner.description || 'Up to 20% Off on latest models'}</p>
                  <button className="shop-now-btn" onClick={() => navigate(mainBanner.link || '/?q=macbook')}>{mainBanner.buttonText || 'Shop Now'}</button>
                </div>
                <img src={mainBanner.imageUrl || "https://plus.unsplash.com/premium_photo-1752230474021-5749c334925a?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"} alt="Main Banner" className="banner-img-bg" />
              </div>
              <div className="side-banners">
                <div className="small-banner banner-blue">
                  <div className="banner-content">
                    <span className="banner-subtitle">{topBanner.subtitle || 'Audio'}</span>
                    <h3>{topBanner.title || <><span style={{whiteSpace: 'pre-line'}}>Premium</span><br />Headphones</>}</h3>
                    <button className="shop-now-btn small" onClick={() => navigate(topBanner.link || '/?q=headphones')}>{topBanner.buttonText || 'Explore'}</button>
                  </div>
                  <img src={topBanner.imageUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80"} alt="Top Side Banner" className="banner-img-right" />
                </div>
                <div className="small-banner banner-dark">
                  <div className="banner-content">
                    <span className="banner-subtitle">{bottomBanner.subtitle || 'Smart Wearables'}</span>
                    <h3>{bottomBanner.title || <><span style={{whiteSpace: 'pre-line'}}>iWatch Series</span><br />Latest Edition</>}</h3>
                    <button className="shop-now-btn small" onClick={() => navigate(bottomBanner.link || '/?q=watch')}>{bottomBanner.buttonText || 'Grab Deal'}</button>
                  </div>
                  <img src={bottomBanner.imageUrl || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&q=80"} alt="Bottom Side Banner" className="banner-img-right" />
                </div>
              </div>
            </div>
          </section>


          {/* Deal Of The Day */}
          <section className="container deal-of-day-section fade-up" style={{ animationDelay: '0.2s' }}>
            <div className="dod-header">
              <h2>Deal Of The Day</h2>
              <span className="timer-badge">Ends in: {timeLeft}</span>
            </div>
          </section>
        </>
      )}

      {/* Unified Product Grid Section */}
      <section className="products-section container fade-up" style={{ animationDelay: '0.3s' }}>
        <div className="section-header">
          <h2 className="section-title">{keyword ? `Search Results for "${keyword}"` : `Top Picks Near You`}</h2>
        </div>
        
        {shops.map(shop => (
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
        ))}
      </section>
    </div>
  );
};

export default Home;
