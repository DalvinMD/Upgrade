import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import MonarcaEmblem from './MonarcaEmblem';
import { Shield, Trophy, CheckSquare, Award, User, LogOut, Settings, Bell, CheckCheck, Target, TrendingUp } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  // Notifications state
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const isAdmin = user?.role === 'superadmin';
  const isMonarca = user?.rank?.exclusive || user?.rank?.name === 'Monarca de las Sombras';

  // Poll unread count every 30s (admin only)
  useEffect(() => {
    if (!isAdmin) return;
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications/unread-count');
        setUnreadCount(res.data.count);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  // Load notifications when dropdown opens
  const handleBellClick = async () => {
    if (!notifOpen) {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data);
      } catch {}
    }
    setNotifOpen((prev) => !prev);
  };

  // Mark all as read
  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {}
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  const notifIcon = (type) => {
    if (type === 'mission_complete') return <Target size={14} />;
    if (type === 'rank_up') return <TrendingUp size={14} />;
    return <Award size={14} />;
  };

  const notifColor = (type) => {
    if (type === 'mission_complete') return '#10b981';
    if (type === 'rank_up') return '#f59e0b';
    return '#818cf8';
  };

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(11, 15, 25, 0.9)',
      backdropFilter: 'blur(20px)',
      borderBottom: isMonarca
        ? '1px solid rgba(124, 58, 237, 0.5)'
        : '1px solid rgba(255, 255, 255, 0.08)',
      boxShadow: isMonarca ? '0 2px 20px rgba(88, 28, 135, 0.3)' : 'none',
      padding: '10px 24px'
    }}>
      {/* Monarca top accent bar */}
      {isMonarca && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, #7c3aed 20%, #a78bfa 50%, #7c3aed 80%, transparent 100%)',
          animation: 'monarchBar 3s ease-in-out infinite'
        }} />
      )}

      <style>{`
        @keyframes monarchBar {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes notifSlide {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{
        maxWidth: '1240px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px'
      }}>

        {/* Brand — Logo real */}
        <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <img
            src="http://localhost:5000/uploads/logo.png"
            alt="Upgrade Logo"
            style={{ width: '40px', height: '40px', objectFit: 'contain', filter: 'drop-shadow(0 0 8px rgba(124,58,237,0.6))' }}
          />
          <span style={{
            fontSize: '20px',
            fontWeight: '900',
            letterSpacing: '2px',
            background: isMonarca
              ? 'linear-gradient(90deg, #c4b5fd 0%, #7c3aed 50%, #c4b5fd 100%)'
              : 'linear-gradient(90deg, #fff 0%, #9ca3af 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundSize: '200% auto',
            animation: isMonarca ? 'monarchTextShine 4s linear infinite' : 'none'
          }}>
            UPGRADE
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', gap: '4px', flex: 1, justifyContent: 'center' }}>
          <Link to="/dashboard" style={navStyle(isActive('/dashboard'))}>
            <Shield size={16} /><span>Inicio</span>
          </Link>
          <Link to="/missions" style={navStyle(isActive('/missions'))}>
            <CheckSquare size={16} /><span>Misiones</span>
          </Link>
          <Link to="/ranking" style={navStyle(isActive('/ranking'))}>
            <Trophy size={16} /><span>Ranking</span>
          </Link>
          <Link to="/achievements" style={navStyle(isActive('/achievements'))}>
            <Award size={16} /><span>Logros</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" style={navStyle(isActive('/admin'), true)}>
              <Settings size={16} /><span>Admin</span>
            </Link>
          )}
        </div>

        {/* Right side: Notifications + Rank + Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>

          {/* Notification Bell (admin only) */}
          {isAdmin && (
            <div style={{ position: 'relative' }} ref={notifRef}>
              <button
                onClick={handleBellClick}
                style={{
                  position: 'relative',
                  width: '38px', height: '38px',
                  borderRadius: '10px',
                  border: notifOpen ? '1px solid rgba(124,58,237,0.5)' : '1px solid var(--border-glass)',
                  background: notifOpen ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.05)',
                  color: unreadCount > 0 ? '#a78bfa' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '4px', right: '4px',
                    width: '16px', height: '16px',
                    borderRadius: '50%',
                    background: '#7c3aed',
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: '800',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1.5px solid var(--bg-primary)',
                    animation: 'notifPulse 2s ease-in-out infinite'
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {notifOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: '360px',
                  maxHeight: '480px',
                  overflowY: 'auto',
                  background: 'rgba(15, 20, 35, 0.97)',
                  border: '1px solid rgba(124,58,237,0.4)',
                  borderRadius: '16px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 30px rgba(88,28,135,0.3)',
                  backdropFilter: 'blur(20px)',
                  zIndex: 200,
                  animation: 'notifSlide 0.2s ease'
                }}>
                  {/* Header */}
                  <div style={{
                    padding: '16px 18px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'sticky', top: 0,
                    background: 'rgba(15,20,35,0.98)',
                    borderRadius: '16px 16px 0 0'
                  }}>
                    <span style={{ fontWeight: '700', fontSize: '15px' }}>
                      Notificaciones {unreadCount > 0 && <span style={{ color: '#7c3aed' }}>({unreadCount})</span>}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          color: '#10b981', background: 'none', border: 'none',
                          cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                          fontFamily: 'var(--font-main)'
                        }}
                      >
                        <CheckCheck size={14} /> Marcar todo leído
                      </button>
                    )}
                  </div>

                  {/* Notification List */}
                  {notifications.length === 0 ? (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '14px' }}>
                      No hay notificaciones aún
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n._id} style={{
                        padding: '14px 18px',
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        background: n.read ? 'transparent' : 'rgba(124,58,237,0.06)',
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'flex-start',
                        transition: 'background 0.2s'
                      }}>
                        <div style={{
                          width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0,
                          background: `${notifColor(n.type)}20`,
                          border: `1px solid ${notifColor(n.type)}40`,
                          color: notifColor(n.type),
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          {notifIcon(n.type)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: n.read ? '400' : '600', lineHeight: '1.4' }}>
                            {n.message}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px' }}>
                            {new Date(n.createdAt).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' })}
                          </div>
                        </div>
                        {!n.read && (
                          <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#7c3aed', flexShrink: 0, marginTop: '4px' }} />
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Rank Badge */}
          {user.rank && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '5px 12px',
              borderRadius: '20px',
              background: isMonarca ? 'rgba(124,58,237,0.15)' : `${user.rank.color}18`,
              border: `1px solid ${isMonarca ? '#7c3aed' : user.rank.color}`,
              color: isMonarca ? '#c4b5fd' : user.rank.color,
              fontSize: '12px', fontWeight: '700',
              boxShadow: isMonarca ? '0 0 12px rgba(124,58,237,0.3)' : 'none'
            }}>
              <span>{user.rank.name}</span>
              <span style={{ opacity: 0.7 }}>{user.points.toLocaleString()} pts</span>
            </div>
          )}

          {/* Profile avatar */}
          <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#fff' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%', overflow: 'hidden',
              background: 'var(--bg-glass)',
              border: `2px solid ${isMonarca ? '#7c3aed' : (user.rank?.color || '#6366f1')}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: isMonarca ? '0 0 12px rgba(124,58,237,0.5)' : 'none'
            }}>
              {user.avatar
                ? <img src={`http://localhost:5000${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <User size={20} color="#9ca3af" />}
            </div>
            <span style={{ fontWeight: '700', fontSize: '14px' }}>{user.displayName || user.username}</span>
          </Link>

          {/* Logout */}
          <button onClick={logout} className="btn-secondary" style={{ padding: '7px 11px' }} title="Cerrar sesión">
            <LogOut size={15} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes monarchTextShine {
          from { background-position: 200% center; }
          to   { background-position: -200% center; }
        }
        @keyframes notifPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(124,58,237,0.5); }
          50%       { box-shadow: 0 0 0 4px rgba(124,58,237,0); }
        }
      `}</style>
    </nav>
  );
}

function navStyle(active, isAdmin = false) {
  return {
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '7px 14px', borderRadius: '10px',
    textDecoration: 'none', fontSize: '13px',
    fontWeight: active ? '700' : '500',
    color: active ? '#fff' : 'var(--text-muted)',
    background: active ? (isAdmin ? 'rgba(239,68,68,0.2)' : 'rgba(99,102,241,0.2)') : 'transparent',
    border: active ? `1px solid ${isAdmin ? '#ef4444' : 'var(--accent-primary)'}` : '1px solid transparent',
    transition: 'all 0.2s ease'
  };
}
