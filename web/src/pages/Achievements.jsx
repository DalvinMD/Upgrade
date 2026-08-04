import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Award, Lock, Sparkles } from 'lucide-react';

export default function Achievements() {
  const { user } = useContext(AuthContext);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/achievements');
        setAchievements(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const userAchievementIds = (user?.achievements || []).map((a) => a._id || a);

  return (
    <div style={{ maxWidth: '1000px', margin: '32px auto', padding: '0 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', padding: '12px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', marginBottom: '12px' }}>
          <Award size={36} />
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Galería de Logros</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginTop: '4px' }}>
          Completa objetivos especiales y desbloquea logros exclusivos
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>Cargando logros...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
          {achievements.map((ach) => {
            const unlocked = userAchievementIds.includes(ach._id);
            return (
              <div
                key={ach._id}
                className="glass-card"
                style={{
                  padding: '28px 20px',
                  textAlign: 'center',
                  filter: unlocked ? 'none' : 'grayscale(80%)',
                  opacity: unlocked ? 1 : 0.55,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease'
                }}
              >
                {unlocked && (
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    padding: '3px 8px',
                    borderRadius: '10px',
                    background: 'rgba(16, 185, 129, 0.2)',
                    color: '#10b981',
                    fontSize: '11px',
                    fontWeight: '700'
                  }}>
                    ✓ Desbloqueado
                  </div>
                )}

                <div style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  margin: '0 auto 16px auto',
                  background: unlocked
                    ? 'linear-gradient(135deg, rgba(99,102,241,0.25) 0%, rgba(16,185,129,0.25) 100%)'
                    : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${unlocked ? '#6366f1' : 'rgba(255,255,255,0.1)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  boxShadow: unlocked ? '0 0 20px rgba(99,102,241,0.3)' : 'none'
                }}>
                  {ach.icon ? (
                    <img src={`http://localhost:5000${ach.icon}`} alt={ach.name} style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                  ) : (
                    unlocked ? <Award size={32} color="#818cf8" /> : <Lock size={28} color="#4b5563" />
                  )}
                </div>

                <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '8px' }}>{ach.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.5', marginBottom: '12px' }}>
                  {ach.description}
                </p>

                {ach.pointsBonus > 0 && (
                  <span className="badge" style={{
                    background: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    border: '1px solid rgba(99, 102, 241, 0.3)'
                  }}>
                    <Sparkles size={12} />
                    +{ach.pointsBonus} pts bonus
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
