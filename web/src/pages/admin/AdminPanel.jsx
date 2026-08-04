import React, { useState, useEffect } from 'react';
import api from '../../api';
import { API_BASE_URL } from '../../api';
import {
  Users, Target, Award, Shield,
  Plus, Trash2, Edit3, X, Check,
  Sparkles, Crown, Upload
} from 'lucide-react';

export default function AdminPanel() {
  const [tab, setTab] = useState('users');

  // Users
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ username: '', password: '', displayName: '', role: 'user' });

  // Missions
  const [missions, setMissions] = useState([]);
  const [newMission, setNewMission] = useState({ title: '', description: '', points: 10, category: 'diaria' });

  // Ranks
  const [ranks, setRanks] = useState([]);
  const [newRank, setNewRank] = useState({ name: '', order: 1, pointsRequired: 0, color: '#6366f1', description: '' });
  const [rankEmblemFile, setRankEmblemFile] = useState(null);

  // Achievements
  const [achievements, setAchievements] = useState([]);
  const [newAch, setNewAch] = useState({ name: '', description: '', pointsBonus: 0, condition: '' });
  const [achIconFile, setAchIconFile] = useState(null);
  const [assignAch, setAssignAch] = useState({ achievementId: '', userId: '' });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    const [u, m, r, a] = await Promise.all([
      api.get('/users'),
      api.get('/missions'),
      api.get('/ranks'),
      api.get('/achievements')
    ]);
    setUsers(u.data);
    setMissions(m.data);
    setRanks(r.data);
    setAchievements(a.data);
  };

  useEffect(() => { loadData(); }, []);

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  /* ---- USERS ---- */
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/users', newUser);
      setNewUser({ username: '', password: '', displayName: '', role: 'user' });
      await loadData();
      showFeedback('✅ Usuario creado');
    } catch (err) {
      showFeedback('❌ ' + (err.response?.data?.message || 'Error'));
    } finally { setLoading(false); }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) return;
    await api.delete(`/users/${id}`);
    await loadData();
  };

  const handleEditPoints = async (userId, currentPoints) => {
    const val = prompt('Nuevos puntos:', currentPoints);
    if (val === null) return;
    await api.put(`/users/${userId}`, { points: Number(val) });
    await loadData();
    showFeedback('✅ Puntos actualizados');
  };

  /* ---- MISSIONS ---- */
  const handleCreateMission = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/missions', newMission);
      setNewMission({ title: '', description: '', points: 10, category: 'diaria' });
      await loadData();
      showFeedback('✅ Misión creada');
    } catch (err) {
      showFeedback('❌ Error al crear misión');
    } finally { setLoading(false); }
  };

  const handleDeleteMission = async (id) => {
    if (!confirm('¿Eliminar esta misión?')) return;
    await api.delete(`/missions/${id}`);
    await loadData();
  };

  const handleToggleMissionStatus = async (m) => {
    await api.put(`/missions/${m._id}`, { status: m.status === 'active' ? 'inactive' : 'active' });
    await loadData();
  };

  /* ---- RANKS ---- */
  const handleCreateRank = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(newRank).forEach(([k, v]) => formData.append(k, v));
      if (rankEmblemFile) formData.append('emblem', rankEmblemFile);
      await api.post('/ranks', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setNewRank({ name: '', order: 1, pointsRequired: 0, color: '#6366f1', description: '' });
      setRankEmblemFile(null);
      await loadData();
      showFeedback('✅ Rango creado');
    } catch (err) {
      showFeedback('❌ ' + (err.response?.data?.message || 'Error al crear rango'));
    } finally { setLoading(false); }
  };

  const handleDeleteRank = async (id) => {
    if (!confirm('¿Eliminar este rango?')) return;
    await api.delete(`/ranks/${id}`);
    await loadData();
  };

  /* ---- ACHIEVEMENTS ---- */
  const handleCreateAch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(newAch).forEach(([k, v]) => formData.append(k, v));
      if (achIconFile) formData.append('icon', achIconFile);
      await api.post('/achievements', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setNewAch({ name: '', description: '', pointsBonus: 0, condition: '' });
      setAchIconFile(null);
      await loadData();
      showFeedback('✅ Logro creado');
    } catch (err) {
      showFeedback('❌ Error al crear logro');
    } finally { setLoading(false); }
  };

  const handleAssignAch = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/achievements/${assignAch.achievementId}/assign`, { userId: assignAch.userId });
      showFeedback('✅ Logro asignado al usuario');
    } catch (err) {
      showFeedback('❌ Error al asignar logro');
    }
  };

  const handleDeleteAch = async (id) => {
    if (!confirm('¿Eliminar este logro?')) return;
    await api.delete(`/achievements/${id}`);
    await loadData();
  };

  const tabs = [
    { key: 'users', label: 'Usuarios', icon: <Users size={16} /> },
    { key: 'missions', label: 'Misiones', icon: <Target size={16} /> },
    { key: 'ranks', label: 'Rangos', icon: <Crown size={16} /> },
    { key: 'achievements', label: 'Logros', icon: <Award size={16} /> }
  ];

  return (
    <div style={{ maxWidth: '1100px', margin: '32px auto', padding: '0 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
        <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
          <Shield size={28} />
        </div>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Panel de Super Admin</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Gestiona usuarios, misiones, rangos y logros</p>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '10px',
          background: feedback.startsWith('✅') ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          border: `1px solid ${feedback.startsWith('✅') ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
          color: feedback.startsWith('✅') ? '#10b981' : '#f87171',
          marginBottom: '20px',
          fontSize: '14px',
          fontWeight: '600'
        }}>
          {feedback}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '28px', background: 'var(--bg-glass)', padding: '4px', borderRadius: '12px', border: '1px solid var(--border-glass)', width: 'fit-content' }}>
        {tabs.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 18px',
              borderRadius: '8px',
              border: 'none',
              background: tab === key ? 'var(--accent-primary)' : 'transparent',
              color: tab === key ? '#fff' : 'var(--text-muted)',
              fontWeight: '600',
              fontSize: '14px',
              cursor: 'pointer',
              fontFamily: 'var(--font-main)'
            }}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {/* ==================== USERS TAB ==================== */}
      {tab === 'users' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Create User Form */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} color="var(--accent-primary)" />
              Crear Nuevo Usuario
            </h3>
            <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input className="input-field" placeholder="Nombre de usuario" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} required />
              <input className="input-field" placeholder="Nombre visible" value={newUser.displayName} onChange={(e) => setNewUser({ ...newUser, displayName: e.target.value })} />
              <input type="password" className="input-field" placeholder="Contraseña" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} required />
              <select className="input-field" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                <option value="user">Usuario</option>
                <option value="superadmin">Super Admin</option>
              </select>
              <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center' }}>
                <Plus size={16} />
                {loading ? 'Creando...' : 'Crear Usuario'}
              </button>
            </form>
          </div>

          {/* Users List */}
          <div className="glass-card" style={{ padding: '24px', maxHeight: '500px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '16px' }}>
              Usuarios ({users.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {users.map((u) => (
                <div key={u._id} style={{
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--border-glass)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div>
                    <div style={{ fontWeight: '700' }}>{u.displayName || u.username}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>@{u.username} · {u.role}</div>
                    <div style={{ fontSize: '12px', color: 'var(--accent-primary)', fontWeight: '600' }}>
                      {u.points} pts · {u.rank?.name || 'Sin rango'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => handleEditPoints(u._id, u.points)} className="btn-secondary" style={{ padding: '6px 10px', fontSize: '12px' }} title="Editar puntos">
                      <Edit3 size={13} />
                    </button>
                    {u.role !== 'superadmin' && (
                      <button onClick={() => handleDeleteUser(u._id)} className="btn-danger" style={{ padding: '6px 10px' }} title="Eliminar">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MISSIONS TAB ==================== */}
      {tab === 'missions' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} color="var(--accent-primary)" />
              Nueva Misión
            </h3>
            <form onSubmit={handleCreateMission} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input className="input-field" placeholder="Título de la misión" value={newMission.title} onChange={(e) => setNewMission({ ...newMission, title: e.target.value })} required />
              <textarea className="input-field" placeholder="Descripción" rows={3} value={newMission.description} onChange={(e) => setNewMission({ ...newMission, description: e.target.value })} style={{ resize: 'vertical' }} required />
              <input type="number" className="input-field" placeholder="Puntos" min="1" value={newMission.points} onChange={(e) => setNewMission({ ...newMission, points: e.target.value })} required />
              <select className="input-field" value={newMission.category} onChange={(e) => setNewMission({ ...newMission, category: e.target.value })}>
                <option value="diaria">Diaria</option>
                <option value="semanal">Semanal</option>
                <option value="especial">Especial</option>
              </select>
              <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center' }}>
                <Plus size={16} />
                {loading ? 'Creando...' : 'Crear Misión'}
              </button>
            </form>
          </div>

          <div className="glass-card" style={{ padding: '24px', maxHeight: '500px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '16px' }}>Misiones ({missions.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {missions.map((m) => (
                <div key={m._id} style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px solid ${m.status === 'active' ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.08)'}`,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '15px' }}>{m.title}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{m.description}</div>
                      <div style={{ marginTop: '6px', display: 'flex', gap: '8px' }}>
                        <span className="badge" style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}>+{m.points} pts</span>
                        <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>{m.category}</span>
                        <span className="badge" style={{ background: m.status === 'active' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.1)', color: m.status === 'active' ? '#10b981' : '#f87171' }}>
                          {m.status}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleToggleMissionStatus(m)} className="btn-secondary" style={{ padding: '6px 10px', fontSize: '12px' }} title="Activar/Desactivar">
                        {m.status === 'active' ? <X size={13} /> : <Check size={13} />}
                      </button>
                      <button onClick={() => handleDeleteMission(m._id)} className="btn-danger" style={{ padding: '6px 10px' }} title="Eliminar">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== RANKS TAB ==================== */}
      {tab === 'ranks' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={18} color="var(--accent-primary)" />
              Crear Rango
            </h3>
            <form onSubmit={handleCreateRank} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <input className="input-field" placeholder="Nombre del rango" value={newRank.name} onChange={(e) => setNewRank({ ...newRank, name: e.target.value })} required />
              <input type="number" className="input-field" placeholder="Orden (1 = primero)" min="1" value={newRank.order} onChange={(e) => setNewRank({ ...newRank, order: e.target.value })} required />
              <input type="number" className="input-field" placeholder="Puntos requeridos" min="0" value={newRank.pointsRequired} onChange={(e) => setNewRank({ ...newRank, pointsRequired: e.target.value })} />
              <textarea className="input-field" placeholder="Descripción del rango" rows={2} value={newRank.description} onChange={(e) => setNewRank({ ...newRank, description: e.target.value })} style={{ resize: 'vertical' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Color:</label>
                <input type="color" value={newRank.color} onChange={(e) => setNewRank({ ...newRank, color: e.target.value })} style={{ width: '44px', height: '36px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: 'none' }} />
                <span style={{ color: newRank.color, fontWeight: '700', fontSize: '14px' }}>{newRank.color}</span>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '10px', borderRadius: '8px', border: '1px dashed var(--border-glass)', color: 'var(--text-muted)', fontSize: '13px' }}>
                <Upload size={16} />
                {rankEmblemFile ? rankEmblemFile.name : 'Subir emblema (imagen)'}
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => setRankEmblemFile(e.target.files[0])} />
              </label>
              <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center' }}>
                <Plus size={16} />
                {loading ? 'Creando...' : 'Crear Rango'}
              </button>
            </form>
          </div>

          <div className="glass-card" style={{ padding: '24px', maxHeight: '500px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '16px' }}>Rangos ({ranks.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {ranks.map((r) => (
                <div key={r._id} style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px solid ${r.color}40`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: r.color + '25', border: `2px solid ${r.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {r.emblem ? <img src={`http://localhost:5000${r.emblem}`} alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} /> : <Shield size={20} color={r.color} />}
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', color: r.color }}>{r.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>{r.pointsRequired} pts · Orden #{r.order}</div>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteRank(r._id)} className="btn-danger" style={{ padding: '6px 10px' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ACHIEVEMENTS TAB ==================== */}
      {tab === 'achievements' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus size={18} color="var(--accent-primary)" />
                Crear Logro
              </h3>
              <form onSubmit={handleCreateAch} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <input className="input-field" placeholder="Nombre del logro" value={newAch.name} onChange={(e) => setNewAch({ ...newAch, name: e.target.value })} required />
                <textarea className="input-field" placeholder="Descripción" rows={2} value={newAch.description} onChange={(e) => setNewAch({ ...newAch, description: e.target.value })} style={{ resize: 'vertical' }} required />
                <input type="number" className="input-field" placeholder="Puntos bonus (0 = sin bonus)" min="0" value={newAch.pointsBonus} onChange={(e) => setNewAch({ ...newAch, pointsBonus: e.target.value })} />
                <input className="input-field" placeholder="Condición (descripción)" value={newAch.condition} onChange={(e) => setNewAch({ ...newAch, condition: e.target.value })} />
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '10px', borderRadius: '8px', border: '1px dashed var(--border-glass)', color: 'var(--text-muted)', fontSize: '13px' }}>
                  <Upload size={16} />
                  {achIconFile ? achIconFile.name : 'Subir ícono del logro'}
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => setAchIconFile(e.target.files[0])} />
                </label>
                <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center' }}>
                  <Plus size={16} />
                  {loading ? 'Creando...' : 'Crear Logro'}
                </button>
              </form>
            </div>

            {/* Assign Achievement */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '16px' }}>Asignar Logro a Usuario</h3>
              <form onSubmit={handleAssignAch} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <select className="input-field" value={assignAch.achievementId} onChange={(e) => setAssignAch({ ...assignAch, achievementId: e.target.value })} required>
                  <option value="">Seleccionar logro...</option>
                  {achievements.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
                </select>
                <select className="input-field" value={assignAch.userId} onChange={(e) => setAssignAch({ ...assignAch, userId: e.target.value })} required>
                  <option value="">Seleccionar usuario...</option>
                  {users.map((u) => <option key={u._id} value={u._id}>{u.displayName || u.username}</option>)}
                </select>
                <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>
                  <Sparkles size={16} />
                  Asignar Logro
                </button>
              </form>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '24px', maxHeight: '600px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', marginBottom: '16px' }}>Logros ({achievements.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {achievements.map((a) => (
                <div key={a._id} style={{ padding: '14px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {a.icon ? <img src={`http://localhost:5000${a.icon}`} alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} /> : <Award size={20} color="#818cf8" />}
                    </div>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '14px' }}>{a.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{a.description}</div>
                      {a.pointsBonus > 0 && <div style={{ fontSize: '11px', color: '#818cf8' }}>+{a.pointsBonus} pts bonus</div>}
                    </div>
                  </div>
                  <button onClick={() => handleDeleteAch(a._id)} className="btn-danger" style={{ padding: '6px 10px' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
