import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Wishlist = () => {
  return (
    <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Heart size={64} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
      <h2 style={{ marginBottom: '0.5rem' }}>Your Wishlist is Empty</h2>
      <p style={{ color: '#64748b', marginBottom: '2rem' }}>Explore products and add them to your wishlist to buy later.</p>
      
      <Link to="/" className="auth-action-btn primary" style={{ width: 'auto', padding: '0.8rem 2rem' }}>
        Start Shopping
      </Link>
    </div>
  );
};

export default Wishlist;
