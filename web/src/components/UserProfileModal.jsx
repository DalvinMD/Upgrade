import React from 'react';
import RankEmblem from './RankEmblem';
import { X, Award, CheckCircle2, Shield, Flame, Star, Trophy, User as UserIcon } from 'lucide-react';

export default function UserProfileModal({ user, rankPosition, allRanks = [], onClose }) {
  if (!user) return null;

  const rank = user.rank || {};
  const isMonarca = rank.exclusive || rank.name === 'Monarca de las Sombras';
  const achievements = user.achievements || [];

  // Calculate reached ranks based on points
  const reachedRanks = allRanks.filter(
    (r) => !r.exclusive && user.points >= r.pointsRequired
  );

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(5, 8, 16, 0.85)',
      backdropFilter: 'blur(20px)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      animation: 'modalFadeIn 0.25s ease'
    }}>
      <style>{`
        @keyframes modalFadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <div className="glass-card" style={{
        width: '100%',
        maxWidth: '680px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '36px 32px',
        position: 'relative',
        border: isMonarca ? '1px solid rgba(124, 58, 237, 0.6)' : '1px solid var(--border-glass)',
        boxShadow: isMonarca ? '0 0 50px rgba(124, 58, 237, 0.4)' : '0 20px 60px rgba(0,0,0,0.5)'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px', right: '20px',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid var(--border-glass)',
            color: 'var(--text-muted)',
            borderRadius: '50%',
            width: '36px', height: '36px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <X size={20} />
        </button>

        {/* Top Header Showcase: Large Avatar + Large Rank Emblem */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: '32px'
        }}>
          {/* Emblem + Avatar Container */}
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <div style={{
              width: '130px',
              height: '130px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: `4px solid ${rank.color || '#6366f1'}`,
              background: 'var(--bg-glass)',
              boxShadow: `0 0 30px ${rank.color || '#6366f1'}88`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {user.avatar ? (
                <img src={`http://localhost:5000${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <UserIcon size={70} color="#9ca3af" />
              )}
            </div>

            {/* Huge Rank Emblem Overlay */}
            <div style={{
              position: 'absolute',
              bottom: '-12px',
              right: '-12px',
              background: 'rgba(11,15,25,0.9)',
              borderRadius: '50%',
              padding: '6px',
              border: `2px solid ${rank.color || '#6366f1'}`,
              boxShadow: '0 0 20px rgba(0,0,0,0.8)'
            }}>
              <RankEmblem rank={rank} size={64} />
            </div>
          </div>

          {/* User Name & Rank Title */}
          <h2 style={{ fontSize: '28px', fontWeight: '900', marginBottom: '4px' }}>
            {user.displayName || user.username}
          </h2>
          <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '12px' }}>
            @{user.username}
          </div>

          {/* Large Rank Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 20px',
            borderRadius: '30px',
            background: `rgba(${hexToRgb(rank.color || '#6366f1')}, 0.2)`,
            border: `2px solid ${rank.color || '#6366f1'}`,
            color: rank.color || '#6366f1',
            fontSize: '16px',
            fontWeight: '800',
            boxShadow: `0 0 20px rgba(${hexToRgb(rank.color || '#6366f1')}, 0.3)`
          }}>
            <span>{rank.name || 'Novato'}</span>
            <span style={{ opacity: 0.8 }}>({user.points.toLocaleString()} pts)</span>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
            <Trophy size={22} color="#f59e0b" style={{ margin: '0 auto 6px auto' }} />
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#fff' }}>
              {rankPosition ? `#${rankPosition}` : '-'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Posición Ranking</div>
          </div>

          <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
            <Flame size={22} color="#10b981" style={{ margin: '0 auto 6px auto' }} />
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#fff' }}>
              {user.completedMissions?.length || 0}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Misiones Listas</div>
          </div>

          <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
            <Award size={22} color="#818cf8" style={{ margin: '0 auto 6px auto' }} />
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#fff' }}>
              {achievements.length}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Logros</div>
          </div>
        </div>

        {/* Reached Ranks History */}
        {reachedRanks.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="var(--accent-primary)" />
              Rangos Alcanzados ({reachedRanks.length})
            </h3>
            <div style={{
              display: 'flex',
              gap: '12px',
              overflowX: 'auto',
              paddingBottom: '8px'
            }}>
              {reachedRanks.map((r) => (
                <div key={r._id} style={{
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: `${r.color}15`,
                  border: `1px solid ${r.color}44`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  flexShrink: 0
                }}>
                  <RankEmblem rank={r} size={36} />
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '14px', color: r.color }}>{r.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{r.pointsRequired} pts</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Logros Desbloqueados Showcase */}
        <div>
          <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} color="#818cf8" />
            Logros Desbloqueados ({achievements.length})
          </h3>

          {achievements.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '14px' }}>
              Aún no ha desbloqueado logros.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
              {achievements.map((ach) => (
                <div key={ach._id || ach} style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: 'rgba(99, 102, 241, 0.08)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px'
                }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'rgba(99, 102, 241, 0.2)',
                    border: '1px solid #818cf8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {ach.icon ? (
                      <img src={`http://localhost:5000${ach.icon}`} alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                    ) : (
                      <Award size={24} color="#818cf8" />
                    )}
                  </div>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '14px' }}>{ach.name || 'Logro Especial'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{ach.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  const clean = (hex || '#6366f1').replace('#', '');
  const bigint = parseInt(clean, 16);
  return `${(bigint >> 16) & 255}, ${(bigint >> 8) & 255}, ${bigint & 255}`;
}
