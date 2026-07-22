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
        const response = await axios.get('http://localhost:8081/api/banners');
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
            url = `http://localhost:8081/api/products/search?page=0&size=500&t=${timestamp}`;
            if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
            if (pincode) url += `&pincode=${encodeURIComponent(pincode)}`;
        } else {
            url = `http://localhost:8081/api/products?page=0&size=500&t=${timestamp}`;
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
        setProducts([
          { id: 1, name: 'Fresh Apples (1kg)', price: 3.50, imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6fac6?w=500&q=80', description: 'Freshly picked red apples.', vendorName: 'City Fresh Mart', shopId: 101, deliveryTime: isLocal ? '15 mins' : '1-2 days' },
          { id: 2, name: 'Wireless Mouse', price: 25.00, imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80', description: 'Ergonomic wireless mouse.', vendorName: 'Tech Hub', shopId: 102, deliveryTime: isLocal ? '30 mins' : '2-3 days' },
          { id: 3, name: 'A4 Notebook Set', price: 12.00, imageUrl: 'https://images.unsplash.com/photo-1531346878377-a541e4a0ecce?w=500&q=80', description: 'Pack of 3 ruled notebooks.', vendorName: 'Paper Crafters', shopId: 103, deliveryTime: isLocal ? '20 mins' : '1-2 days' },
          { id: 4, name: 'Running Shoes', price: 89.99, imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80', description: 'Comfortable sports shoes.', vendorName: 'Fit Gear', shopId: 104, deliveryTime: isLocal ? '45 mins' : '2-3 days' },
          { id: 5, name: 'Organic Honey', price: 8.50, imageUrl: 'https://images.unsplash.com/photo-1587049352847-4d4b1ed74dd0?w=500&q=80', description: 'Pure organic forest honey.', vendorName: 'City Fresh Mart', shopId: 101, deliveryTime: isLocal ? '10 mins' : '1-2 days' },
          { id: 6, name: 'USB-C Cable', price: 9.99, imageUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&q=80', description: 'Fast charging USB-C braided cable.', vendorName: 'Tech Hub', shopId: 102, deliveryTime: isLocal ? '20 mins' : '1-2 days' }
        ]);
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
      await axios.post('http://localhost:8081/api/cart/add', { productId, quantity: 1 }, {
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
                  <button className="shop-now-btn">{mainBanner.buttonText || 'Shop Now'}</button>
                </div>
                <img src={mainBanner.imageUrl || "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80"} alt="Main Banner" className="banner-img-bg" />
              </div>
              <div className="side-banners">
                <div className="small-banner banner-blue">
                  <div className="banner-content">
                    <span className="banner-subtitle">{topBanner.subtitle || 'Audio'}</span>
                    <h3>{topBanner.title || <><span style={{whiteSpace: 'pre-line'}}>Premium</span><br />Headphones</>}</h3>
                    <button className="shop-now-btn small">{topBanner.buttonText || 'Explore'}</button>
                  </div>
                  <img src={topBanner.imageUrl || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80"} alt="Top Side Banner" className="banner-img-right" />
                </div>
                <div className="small-banner banner-dark">
                  <div className="banner-content">
                    <span className="banner-subtitle">{bottomBanner.subtitle || 'Smart Wearables'}</span>
                    <h3>{bottomBanner.title || <><span style={{whiteSpace: 'pre-line'}}>iWatch Series</span><br />Latest Edition</>}</h3>
                    <button className="shop-now-btn small">{bottomBanner.buttonText || 'Grab Deal'}</button>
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
