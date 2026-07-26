import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Profile = () => {
  const token = localStorage.getItem('token');
  const initialEmail = localStorage.getItem('email') || '';
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: localStorage.getItem('fullName') || 'User',
    email: initialEmail,
    phoneNumber: '',
    shopLocation: '',
    profileImageUrl: ''
  });
  const role = localStorage.getItem('role');
  const [selectedImage, setSelectedImage] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/users/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success && response.data.data) {
          setFormData({
            fullName: response.data.data.fullName || '',
            email: response.data.data.email || initialEmail,
            phoneNumber: response.data.data.phoneNumber || '',
            shopLocation: response.data.data.shopLocation || '',
            profileImageUrl: response.data.data.profileImageUrl || ''
          });
          // Update local storage in case it was out of sync
          if (response.data.data.fullName) {
            localStorage.setItem('fullName', response.data.data.fullName);
          }
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token, initialEmail]);

  const handleSave = async () => {
    if (!formData.fullName.trim()) {
      toast.error('Full Name cannot be empty');
      return;
    }
    
    if (formData.phoneNumber && !/^\d{10}$/.test(formData.phoneNumber)) {
      toast.error('Phone number must be exactly 10 digits');
      return;
    }
    
    setSaving(true);
    try {
      let finalImageUrl = formData.profileImageUrl;
      
      // Upload image first if a new one is selected
      if (selectedImage) {
          setUploadingImage(true);
          const imageFormData = new FormData();
          imageFormData.append('file', selectedImage);
          const uploadRes = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/products/upload-image`, imageFormData, {
              headers: { 
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'multipart/form-data'
              }
          });
          if (uploadRes.data.success) {
              finalImageUrl = uploadRes.data.data;
          }
          setUploadingImage(false);
      }

      const requestBody = {
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber
      };

      if (role === 'ADMIN') {
          requestBody.shopLocation = formData.shopLocation;
          requestBody.profileImageUrl = finalImageUrl;
      }

      const response = await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/users/profile`, requestBody, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
        if (response.data.success) {
        toast.success('Profile updated successfully!');
        localStorage.setItem('fullName', formData.fullName);
        if (role === 'ADMIN' && finalImageUrl) {
            localStorage.setItem('shopImageUrl', finalImageUrl);
        }
        setFormData(prev => ({ ...prev, profileImageUrl: finalImageUrl }));
        setSelectedImage(null);
        setIsEditing(false);
        // Dispatch custom event to notify Navbar of name change if needed
        window.dispatchEvent(new Event('storage'));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading profile...</div>;
  }

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
      <h2>My Profile</h2>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>View and manage your personal details.</p>
      
      <div style={{ display: 'grid', gap: '1.2rem', maxWidth: '450px' }}>
        
        {role === 'ADMIN' && (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '10px' }}>
              <label style={{ fontSize: '0.9rem', fontWeight: '500', color: '#334155' }}>Profile/Shop Photo</label>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <img 
                      src={selectedImage ? URL.createObjectURL(selectedImage) : (formData.profileImageUrl || 'https://via.placeholder.com/100')} 
                      alt="Profile" 
                      style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #e2e8f0' }} 
                  />
                  {isEditing && (
                      <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => {
                              if(e.target.files && e.target.files[0]) {
                                  setSelectedImage(e.target.files[0]);
                              }
                          }}
                      />
                  )}
              </div>
           </div>
        )}
        <div>
          <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '500', color: '#334155', marginBottom: '0.4rem' }}>Full Name</label>
          <input 
            type="text" 
            value={formData.fullName} 
            onChange={(e) => setFormData({...formData, fullName: e.target.value})}
            readOnly={!isEditing} 
            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: isEditing ? '1px solid var(--primary-color)' : '1px solid #e2e8f0', background: isEditing ? '#ffffff' : '#f8fafc', outline: 'none' }} 
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '500', color: '#334155', marginBottom: '0.4rem' }}>Email Address <span style={{fontSize: '0.75rem', color: '#94a3b8'}}>(Cannot be changed)</span></label>
          <input 
            type="email" 
            value={formData.email} 
            readOnly 
            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f1f5f9', color: '#64748b', outline: 'none' }} 
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '500', color: '#334155', marginBottom: '0.4rem' }}>Phone Number</label>
          <input 
            type="text" 
            value={formData.phoneNumber} 
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '');
              if (val.length <= 10) {
                setFormData({...formData, phoneNumber: val});
              }
            }}
            maxLength="10"
            readOnly={!isEditing} 
            placeholder={isEditing ? "Enter 10-digit phone number" : "Not provided"}
            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: isEditing ? '1px solid var(--primary-color)' : '1px solid #e2e8f0', background: isEditing ? '#ffffff' : '#f8fafc', outline: 'none' }} 
          />
        </div>

        {role === 'ADMIN' && (
          <div>
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '500', color: '#334155', marginBottom: '0.4rem' }}>Shop Location (Maps Link)</label>
            <input 
              type="text" 
              value={formData.shopLocation || ''} 
              onChange={(e) => setFormData({...formData, shopLocation: e.target.value})}
              readOnly={!isEditing} 
              placeholder={isEditing ? "Paste Google Maps Link" : "Not provided"}
              style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: isEditing ? '1px solid var(--primary-color)' : '1px solid #e2e8f0', background: isEditing ? '#ffffff' : '#f8fafc', outline: 'none' }} 
            />
          </div>
        )}
        
        <div style={{ marginTop: '1rem', display: 'flex', gap: '10px' }}>
          {isEditing ? (
            <>
              <button onClick={handleSave} className="auth-action-btn primary" disabled={saving || uploadingImage} style={{ flex: 1 }}>
                {saving || uploadingImage ? 'Saving...' : 'Save Changes'}
              </button>
              <button onClick={() => setIsEditing(false)} className="auth-action-btn secondary" disabled={saving} style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#334155', borderColor: '#cbd5e1' }}>
                Cancel
              </button>
            </>
          ) : (
            <button onClick={() => setIsEditing(true)} className="auth-action-btn primary" style={{ width: 'auto', padding: '0.8rem 2rem' }}>
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
