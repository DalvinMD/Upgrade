import React, { useEffect, useState } from 'react';
import api from '../api';
import RankEmblem from '../components/RankEmblem';
import UserProfileModal from '../components/UserProfileModal';
import { Trophy, Medal, Crown, User, Eye, Sparkles } from 'lucide-react';

export default function Ranking() {
  const [users, setUsers] = useState([]);
  const [ranks, setRanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserPos, setSelectedUserPos] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [uRes, rRes] = await Promise.all([
          api.get('/users'),
          api.get('/ranks')
        ]);
        setUsers(uRes.data);
        setRanks(rRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOpenProfile = (userObj, position) => {
    setSelectedUser(userObj);
    setSelectedUserPos(position);
  };

  const getPosIcon = (index) => {
    if (index === 0) return <Crown color="#f59e0b" size={28} />;
    if (index === 1) return <Medal color="#94a3b8" size={28} />;
    if (index === 2) return <Medal color="#d97706" size={28} />;
    return <span style={{ fontWeight: '800', color: 'var(--text-muted)', fontSize: '16px' }}>#{index + 1}</span>;
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '32px auto', padding: '0 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', padding: '14px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', marginBottom: '12px' }}>
          <Trophy size={40} />
        </div>
        <h1 style={{ fontSize: '30px', fontWeight: '900' }}>Tabla de Clasificación</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginTop: '4px' }}>
          Haz clic en cualquier usuario o en "Ver Perfil" para ver sus logros y su emblema en tamaño grande
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>Cargando ranking...</div>
      ) : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ padding: '18px 20px', fontSize: '13px', color: 'var(--text-muted)' }}>POS</th>
                <th style={{ padding: '18px 20px', fontSize: '13px', color: 'var(--text-muted)' }}>USUARIO</th>
                <th style={{ padding: '18px 20px', fontSize: '13px', color: 'var(--text-muted)' }}>EMBLEMA Y RANGO</th>
                <th style={{ padding: '18px 20px', fontSize: '13px', color: 'var(--text-muted)', textAlign: 'right' }}>PUNTOS</th>
                <th style={{ padding: '18px 20px', fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center' }}>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, index) => {
                const rank = u.rank || {};
                const isTop1 = index === 0;
                return (
                  <tr key={u._id} style={{
                    borderBottom: '1px solid var(--border-glass)',
                    background: isTop1 ? 'rgba(245, 158, 11, 0.06)' : 'transparent',
                    transition: 'background 0.2s ease'
                  }}>
                    <td style={{ padding: '18px 20px', width: '70px', textAlign: 'center' }}>
                      {getPosIcon(index)}
                    </td>

                    {/* User Avatar + Name */}
                    <td style={{ padding: '18px 20px' }}>
                      <div
                        onClick={() => handleOpenProfile(u, index + 1)}
                        style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
                      >
                        <div style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '50%',
                          overflow: 'hidden',
                          background: 'var(--bg-glass)',
                          border: `2px solid ${rank.color || '#6366f1'}`,
                          boxShadow: `0 0 12px ${rank.color || '#6366f1'}44`
                        }}>
                          {u.avatar ? (
                            <img src={`http://localhost:5000${u.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <User size={24} color="#9ca3af" style={{ margin: '10px' }} />
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: '800', fontSize: '16px' }}>{u.displayName || u.username}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>@{u.username}</div>
                        </div>
                      </div>
                    </td>

                    {/* LARGE Rank Emblem & Title */}
                    <td style={{ padding: '18px 20px' }}>
                      <div
                        onClick={() => handleOpenProfile(u, index + 1)}
                        style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
                      >
                        <RankEmblem rank={rank} size={58} />
                        <div>
                          <div style={{
                            fontWeight: '800',
                            fontSize: '15px',
                            color: rank.color || '#6366f1',
                            textShadow: `0 0 10px ${rank.color || '#6366f1'}44`
                          }}>
                            {rank.name || 'Novato'}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                            {rank.exclusive ? '👑 Rango Único' : `Rango #${rank.order || 10}`}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Points */}
                    <td style={{ padding: '18px 20px', textAlign: 'right', fontWeight: '900', fontSize: '17px', color: '#10b981' }}>
                      {u.points.toLocaleString()} pts
                    </td>

                    {/* Ver Perfil Button */}
                    <td style={{ padding: '18px 20px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleOpenProfile(u, index + 1)}
                        className="btn-primary"
                        style={{
                          padding: '7px 14px',
                          fontSize: '13px',
                          borderRadius: '10px',
                          background: 'linear-gradient(135deg, var(--accent-primary) 0%, #4338ca 100%)'
                        }}
                      >
                        <Eye size={14} />
                        <span>Ver Perfil</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* User Profile Modal */}
      {selectedUser && (
        <UserProfileModal
          user={selectedUser}
          rankPosition={selectedUserPos}
          allRanks={ranks}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
}
