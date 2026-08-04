import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { CheckSquare, Square, Filter, Sparkles } from 'lucide-react';

export default function Missions() {
  const { user, refreshUser } = useContext(AuthContext);
  const [missions, setMissions] = useState([]);
  const [filter, setFilter] = useState('todas');
  const [loading, setLoading] = useState(true);

  const fetchMissions = async () => {
    try {
      const res = await api.get('/missions');
      setMissions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMissions();
  }, []);

  const handleToggle = async (missionId) => {
    try {
      await api.post(`/missions/${missionId}/complete`);
      await fetchMissions();
      await refreshUser();
    } catch (err) {
      console.error('Error toggling mission:', err);
    }
  };

  const filteredMissions = missions.filter((m) => {
    if (filter === 'todas') return true;
    return m.category === filter;
  });

  return (
    <div style={{ maxWidth: '900px', margin: '32px auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Misiones & Lista de Cotejo</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Marca las casillas para completar misiones y ganar puntos automáticamente
          </p>
        </div>

        {/* Filter buttons */}
        <div style={{ display: 'flex', gap: '8px', background: 'var(--bg-glass)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
          {['todas', 'diaria', 'semanal', 'especial'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: 'none',
                background: filter === cat ? 'var(--accent-primary)' : 'transparent',
                color: filter === cat ? '#fff' : 'var(--text-muted)',
                fontWeight: '600',
                fontSize: '13px',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>Cargando misiones...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredMissions.map((m) => {
            const isCompleted = user?.completedMissions?.some((cm) => (cm._id || cm) === m._id);

            return (
              <div
                key={m._id}
                className="glass-card"
                onClick={() => handleToggle(m._id)}
                style={{
                  padding: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  cursor: 'pointer',
                  borderColor: isCompleted ? 'rgba(16, 185, 129, 0.4)' : 'var(--border-glass)',
                  background: isCompleted ? 'rgba(16, 185, 129, 0.05)' : 'var(--bg-card)',
                  transition: 'all 0.2s ease'
                }}
              >
                {/* Checkbox icon */}
                <div style={{ color: isCompleted ? '#10b981' : 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                  {isCompleted ? <CheckSquare size={26} /> : <Square size={26} />}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{
                      fontSize: '16px',
                      fontWeight: '700',
                      textDecoration: isCompleted ? 'line-through' : 'none',
                      color: isCompleted ? 'var(--text-muted)' : 'var(--text-main)'
                    }}>
                      {m.title}
                    </h3>
                    <span className="badge" style={{
                      background: m.category === 'diaria' ? 'rgba(59, 130, 246, 0.15)' : m.category === 'semanal' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: m.category === 'diaria' ? '#60a5fa' : m.category === 'semanal' ? '#c084fc' : '#fbbf24'
                    }}>
                      {m.category}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
                    {m.description}
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '800',
                    color: isCompleted ? '#10b981' : 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Sparkles size={16} />
                    +{m.points} pts
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>
                    {isCompleted ? 'Completada' : 'Pendiente'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
