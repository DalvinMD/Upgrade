import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import RankEmblem from '../components/RankEmblem';
import { Trophy, CheckSquare, Award, ArrowUpRight, Flame, Star, Shield } from 'lucide-react';

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [ranks, setRanks] = useState([]);
  const [missions, setMissions] = useState([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [ranksRes, missionsRes] = await Promise.all([
          api.get('/ranks'),
          api.get('/missions')
        ]);
        setRanks(ranksRes.data);
        setMissions(missionsRes.data);
      } catch (err) {
        console.error('Error loading dashboard:', err);
      }
    };
    loadDashboardData();
  }, []);

  if (!user) return null;

  // Calculate next rank progress
  const currentRank = user.rank || {};
  const currentOrder = currentRank.order || 10;
  const nextRank = ranks.find((r) => !r.exclusive && r.order === currentOrder - 1);

  let progressPercent = 100;
  let pointsNeeded = 0;

  if (nextRank) {
    const prevPoints = currentRank.pointsRequired || 0;
    const nextPoints = nextRank.pointsRequired;
    const currentPoints = user.points;
    progressPercent = Math.min(
      100,
      Math.max(0, Math.round(((currentPoints - prevPoints) / (nextPoints - prevPoints)) * 100))
    );
    pointsNeeded = Math.max(0, nextPoints - currentPoints);
  }

  const completedCount = user.completedMissions?.length || 0;
  const activeMissions = missions.slice(0, 4);

  return (
    <div style={{ maxWidth: '1200px', margin: '32px auto', padding: '0 24px' }}>
      {/* Welcome Banner */}
      <div className="glass-card" style={{
        padding: '36px',
        marginBottom: '32px',
        background: currentRank.exclusive
          ? 'linear-gradient(135deg, rgba(124, 58, 237, 0.25) 0%, rgba(88, 28, 135, 0.15) 100%)'
          : 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(16, 185, 129, 0.1) 100%)',
        border: currentRank.exclusive ? '1px solid rgba(124, 58, 237, 0.5)' : '1px solid var(--border-glass)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {/* Avatar + HUGE Emblem overlay */}
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: `3px solid ${currentRank.color || '#6366f1'}`,
              background: 'var(--bg-glass)',
              boxShadow: currentRank.exclusive ? '0 0 30px rgba(124,58,237,0.7)' : `0 0 16px ${currentRank.color}66`
            }}>
              {user.avatar ? (
                <img src={`http://localhost:5000${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Shield size={48} color="#9ca3af" style={{ margin: '18px' }} />
              )}
            </div>

            {/* Emblem Overlay */}
            <div style={{
              position: 'absolute',
              bottom: '-10px',
              right: '-10px',
              background: 'rgba(11,15,25,0.9)',
              borderRadius: '50%',
              padding: '4px',
              border: `1.5px solid ${currentRank.color || '#6366f1'}`
            }}>
              <RankEmblem rank={currentRank} size={44} />
            </div>
          </div>

          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '900' }}>
              ¡Hola, {user.displayName || user.username}! 👋
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
              <span className="badge" style={{
                fontSize: '14px',
                padding: '6px 14px',
                background: `rgba(${hexToRgb(currentRank.color || '#6366f1')}, 0.2)`,
                color: currentRank.color || '#6366f1',
                border: `1px solid ${currentRank.color || '#6366f1'}`
              }}>
                {currentRank.name || 'Novato'}
              </span>
              <span style={{ color: '#10b981', fontWeight: '800', fontSize: '15px' }}>
                {user.points.toLocaleString()} Puntos Totales
              </span>
            </div>
          </div>
        </div>

        <Link to="/missions" className="btn-primary" style={{ padding: '12px 24px', fontSize: '15px' }}>
          <CheckSquare size={18} />
          <span>Ver Misiones</span>
        </Link>
      </div>

      {/* Grid Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {/* Next Rank Card with LARGE Emblem */}
        <div className="glass-card" style={{ padding: '28px', gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <RankEmblem rank={currentRank} size={64} />
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Flame color="var(--accent-amber)" size={22} />
                  <span>{currentRank.name || 'Novato'}</span>
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{currentRank.description}</p>
              </div>
            </div>

            {nextRank ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Siguiente Rango</div>
                  <div style={{ fontSize: '15px', fontWeight: '800', color: nextRank.color }}>{nextRank.name}</div>
                </div>
                <RankEmblem rank={nextRank} size={48} />
              </div>
            ) : (
              <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '8px 16px', fontSize: '13px' }}>
                🏆 ¡Rango Máximo Alcanzado!
              </span>
            )}
          </div>

          {/* Progress Bar */}
          <div className="progress-bg" style={{ height: '14px', marginBottom: '12px' }}>
            <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
            <span>{progressPercent}% completado</span>
            {nextRank && <span>Faltan {pointsNeeded} puntos para subir a {nextRank.name}</span>}
          </div>
        </div>

        {/* Stats Card */}
        <div className="glass-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '14px', borderRadius: '16px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <CheckSquare size={32} />
            </div>
            <div>
              <div style={{ fontSize: '32px', fontWeight: '900' }}>{completedCount}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Misiones Completadas</div>
            </div>
          </div>
        </div>
      </div>

      {/* Misiones Disponibles */}
      <div className="glass-card" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Misiones Disponibles</h3>
          <Link to="/missions" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Ver todas <ArrowUpRight size={16} />
          </Link>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {activeMissions.length > 0 ? (
            activeMissions.map((m) => {
              const isDone = user.completedMissions?.some((cm) => (cm._id || cm) === m._id);
              return (
                <div key={m._id} style={{
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-glass)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px', textDecoration: isDone ? 'line-through' : 'none', opacity: isDone ? 0.6 : 1 }}>
                      {m.title}
                    </h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{m.description}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="badge" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                      +{m.points} pts
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
              No hay misiones disponibles actualmente
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  const cleanHex = (hex || '#6366f1').replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return `${(bigint >> 16) & 255}, ${(bigint >> 8) & 255}, ${bigint & 255}`;
}
