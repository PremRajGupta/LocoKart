import React, { useState, useEffect } from 'react';
import { Mail, Phone, MessageSquare } from 'lucide-react';
import axios from 'axios';

const Help = () => {
  const [settings, setSettings] = useState({
    supportEmail: 'support@locokart.com',
    supportPhone: '+91 1800-123-4567',
    faqUrl: '/faqs',
    contactMessage: 'Drop us an email and we\'ll get back to you within 24 hours.'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/settings`);
        if (response.data.success && response.data.data) {
          setSettings(response.data.data);
        }
      } catch (error) {
        console.error('Failed to load settings', error);
      }
    };
    fetchSettings();
  }, []);

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
      <h2>Help & Support</h2>
      <p style={{ color: '#64748b', marginBottom: '2rem' }}>Need assistance? We're here to help.</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        
        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <Mail size={32} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
          <h4>Email Support</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.5rem 0' }}>{settings.contactMessage || "Drop us an email and we'll get back to you within 24 hours."}</p>
          <a href={`mailto:${settings.supportEmail}`} style={{ color: 'var(--primary-color)', fontWeight: '600', textDecoration: 'none' }}>{settings.supportEmail}</a>
        </div>

        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <Phone size={32} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
          <h4>Call Us</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.5rem 0' }}>Available Mon-Fri, 9am to 6pm for any urgent queries.</p>
          <span style={{ color: 'var(--primary-color)', fontWeight: '600' }}>{settings.supportPhone}</span>
        </div>

        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <MessageSquare size={32} color="#25D366" style={{ marginBottom: '1rem' }} />
          <h4>WhatsApp Chat</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.5rem 0' }}>Chat directly with our Super Admin for quick resolutions.</p>
          <button className="auth-action-btn secondary" onClick={() => window.open(`https://wa.me/${settings.supportPhone.replace(/[^0-9]/g, '')}`, '_blank')} style={{ width: 'auto', padding: '0.5rem 1.5rem', marginTop: '0.5rem', borderColor: '#25D366', color: '#25D366' }}>Chat on WhatsApp</button>
        </div>

      </div>
    </div>
  );
};

export default Help;
