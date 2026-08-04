import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import RankEmblem from '../components/RankEmblem';
import UserProfileModal from '../components/UserProfileModal';
import { User, Camera, Save, Key, CheckCircle, AlertCircle, Eye } from 'lucide-react';

export default function Profile() {
  const { user, refreshUser } = useContext(AuthContext);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [allRanks, setAllRanks] = useState([]);

  useEffect(() => {
    api.get('/ranks').then((res) => setAllRanks(res.data)).catch(() => {});
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (password && password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('displayName', displayName);
      if (password) formData.append('password', password);
      if (avatarFile) formData.append('avatar', avatarFile);

      await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await refreshUser();
      setPassword('');
      setConfirmPassword('');
      setMessage({ type: 'success', text: '¡Perfil actualizado correctamente!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error al actualizar perfil' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const avatarSrc = avatarPreview || (user.avatar ? `http://localhost:5000${user.avatar}` : null);
  const rank = user.rank || {};

  return (
    <div style={{ maxWidth: '750px', margin: '32px auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '900' }}>Mi Perfil</h1>
          <p style={{ color: 'var(--text-muted)' }}>Edita tu información o previsualiza cómo te ven los demás</p>
        </div>

        <button
          onClick={() => setShowPreviewModal(true)}
          className="btn-primary"
          style={{ padding: '10px 18px', fontSize: '14px' }}
        >
          <Eye size={16} />
          <span>Ver mi Perfil Público</span>
        </button>
      </div>

      <div className="glass-card" style={{ padding: '36px' }}>
        <form onSubmit={handleSubmit}>
          {/* Avatar & Large Rank Showcase */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px', marginBottom: '32px' }}>
            <div style={{ position: 'relative' }}>
              <div style={{
                width: '104px',
                height: '104px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: `4px solid ${rank.color || '#6366f1'}`,
                background: 'var(--bg-glass)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 0 24px rgba(${hexToRgb(rank.color || '#6366f1')}, 0.4)`
              }}>
                {avatarSrc ? (
                  <img src={avatarSrc} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <User size={52} color="#6b7280" />
                )}
              </div>
              <label htmlFor="avatar-upload" style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#6366f1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                zIndex: 2
              }}>
                <Camera size={16} color="#fff" />
              </label>
              <input type="file" id="avatar-upload" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '24px', fontWeight: '900' }}>{user.displayName || user.username}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>@{user.username}</p>
                <div style={{ marginTop: '8px' }}>
                  <span className="badge" style={{
                    fontSize: '13px',
                    padding: '6px 14px',
                    background: `rgba(${hexToRgb(rank.color || '#6366f1')}, 0.2)`,
                    color: rank.color || '#6366f1',
                    border: `1px solid ${rank.color || '#6366f1'}`
                  }}>
                    {rank.name || 'Novato'} ({user.points.toLocaleString()} pts)
                  </span>
                </div>
              </div>

              {/* Large Rank Emblem */}
              <div style={{ textAlign: 'center' }}>
                <RankEmblem rank={rank} size={84} />
              </div>
            </div>
          </div>

          {/* Feedback */}
          {message && (
            <div style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
              color: message.type === 'success' ? '#10b981' : '#fca5a5',
              fontSize: '14px',
              marginBottom: '24px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {message.text}
            </div>
          )}

          {/* Form Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                Nombre Visible
              </label>
              <input
                type="text"
                className="input-field"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Tu nombre en el ranking"
              />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-glass)', margin: '8px 0' }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px', marginBottom: '-8px' }}>
              <Key size={14} />
              <span>Cambiar contraseña (opcional)</span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                Nueva Contraseña
              </label>
              <input
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nueva contraseña"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                Confirmar Contraseña
              </label>
              <input
                type="password"
                className="input-field"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la nueva contraseña"
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center', padding: '14px', marginTop: '8px' }}>
              <Save size={18} />
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>

      {/* Showcase Modal Preview */}
      {showPreviewModal && (
        <UserProfileModal
          user={user}
          rankPosition={1}
          allRanks={allRanks}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </div>
  );
}

function hexToRgb(hex) {
  const clean = (hex || '#6366f1').replace('#', '');
  const bigint = parseInt(clean, 16);
  return `${(bigint >> 16) & 255}, ${(bigint >> 8) & 255}, ${bigint & 255}`;
}
