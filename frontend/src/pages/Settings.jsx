import React from 'react';

const Settings = () => {
  return (
    <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
      <h2>Account Settings</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Manage your account preferences and security.</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px' }}>
        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }}>
          <h4>Change Password</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1rem' }}>Update your password to keep your account secure.</p>
          <button className="auth-action-btn secondary" style={{ width: 'auto', padding: '0.6rem 1.2rem' }}>Update Password</button>
        </div>

        <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc' }}>
          <h4>Notification Preferences</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1rem' }}>Choose what updates you want to receive.</p>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.95rem' }}>
            <input type="checkbox" defaultChecked /> Email notifications for order updates
          </label>
        </div>
      </div>
    </div>
  );
};

export default Settings;
