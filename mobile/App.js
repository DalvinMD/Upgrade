import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Alert,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const HOST_WIFI_IP = '192.168.0.67';
const DEFAULT_SERVER_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000' : `http://${HOST_WIFI_IP}:5000`;

export default function App() {
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showConfig, setShowConfig] = useState(false);
  const [customIp, setCustomIp] = useState('');

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // App data
  const [missions, setMissions] = useState([]);
  const [usersRanking, setUsersRanking] = useState([]);

  useEffect(() => {
    initApp();
  }, []);

  const getApi = (url = serverUrl) => {
    const cleanUrl = url.replace(/\/+$/, '');
    const api = axios.create({ baseURL: `${cleanUrl}/api`, timeout: 10000 });
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    return api;
  };

  const initApp = async () => {
    try {
      const savedServer = await AsyncStorage.getItem('upgrade_server_url');
      const savedToken = await AsyncStorage.getItem('upgrade_token');
      
      const activeServer = savedServer || DEFAULT_SERVER_URL;
      setServerUrl(activeServer);
      setCustomIp(activeServer);

      if (savedToken) {
        setToken(savedToken);
        const api = axios.create({ baseURL: `${activeServer.replace(/\/+$/, '')}/api`, timeout: 10000 });
        api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
        const res = await api.get('/auth/profile');
        setUser(res.data);
      }
    } catch (e) {
      console.log('Error init:', e);
    } finally {
      setLoading(false);
    }
  };

  const saveServerUrl = async () => {
    let clean = customIp.trim().replace(/\/+$/, '');
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `http://${clean}`;
    }
    if (!clean.includes(':5000') && !clean.startsWith('https://')) {
      clean = `${clean}:5000`;
    }
    try {
      await AsyncStorage.setItem('upgrade_server_url', clean);
      setServerUrl(clean);
      setShowConfig(false);
      Alert.alert('Servidor Actualizado', `Conectando a:\n${clean}`);
    } catch (e) {
      Alert.alert('Error', 'No se pudo guardar la configuración');
    }
  };

  const testConnection = async (targetUrl = customIp || serverUrl) => {
    let clean = targetUrl.trim().replace(/\/+$/, '');
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) clean = `http://${clean}`;
    if (!clean.includes(':5000') && !clean.startsWith('https://')) clean = `${clean}:5000`;

    try {
      const res = await axios.get(`${clean}/api/health`, { timeout: 5000 });
      if (res.data && res.data.status === 'ok') {
        Alert.alert('Conexión Exitosa 🚀', `Servidor activo y respondiendo en:\n${clean}`);
      } else {
        Alert.alert('Respuesta Inesperada', `Respuesta: ${JSON.stringify(res.data)}`);
      }
    } catch (e) {
      Alert.alert('Error de Conexión ❌', `No se pudo conectar a:\n${clean}\n\nDetalle: ${e.message}`);
    }
  };

  const fetchProfile = async () => {
    try {
      const api = getApi();
      const res = await api.get('/auth/profile');
      setUser(res.data);
    } catch (e) {
      logout();
    }
  };

  const loadDashboardData = async () => {
    try {
      const api = getApi();
      const [mRes, rRes] = await Promise.all([
        api.get('/missions'),
        api.get('/users')
      ]);
      setMissions(mRes.data);
      setUsersRanking(rRes.data);
    } catch (e) {
      console.log('Error loading data:', e);
    }
  };

  useEffect(() => {
    if (token) {
      loadDashboardData();
    }
  }, [token, activeTab, serverUrl]);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Datos Incompletos', 'Por favor ingresa tu usuario y contraseña');
      return;
    }
    setLoginLoading(true);
    try {
      const api = getApi();
      const res = await api.post('/auth/login', { username, password });
      const userToken = res.data.token;
      await AsyncStorage.setItem('upgrade_token', userToken);
      setToken(userToken);
      setUser(res.data);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'No se pudo conectar al servidor';
      Alert.alert(
        'Error de Conexión',
        `${msg}\n\nVerifica que tu teléfono y PC estén en la misma red WiFi o cambia la IP en la opción ⚙️ Servidor.`
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('upgrade_token');
    setToken(null);
    setUser(null);
  };

  const toggleMission = async (missionId) => {
    try {
      const api = getApi();
      await api.post(`/missions/${missionId}/complete`);
      await fetchProfile();
      await loadDashboardData();
    } catch (e) {
      Alert.alert('Error', 'No se pudo actualizar la misión');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Cargando UPGRADE...</Text>
      </View>
    );
  }

  // ---------------- LOGIN SCREEN ----------------
  if (!token || !user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loginCard}>
          <Image source={require('./assets/icon.png')} style={styles.loginLogo} />
          <Text style={styles.title}>UPGRADE</Text>
          <Text style={styles.subtitle}>Sistema Gamificado de Misiones</Text>

          <TextInput
            style={styles.input}
            placeholder="Usuario"
            placeholderTextColor="#6b7280"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            placeholderTextColor="#6b7280"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin} disabled={loginLoading}>
            {loginLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>ENTRAR</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnConfigToggle} onPress={() => setShowConfig(!showConfig)}>
            <Text style={styles.btnConfigToggleText}>
              {showConfig ? '▲ Ocultar Configuración' : '⚙️ Servidor / IP: ' + serverUrl}
            </Text>
          </TouchableOpacity>

          {showConfig && (
            <View style={styles.configBox}>
              <Text style={styles.configLabel}>IP de tu PC o URL del Servidor:</Text>
              <TextInput
                style={styles.inputConfig}
                value={customIp}
                onChangeText={setCustomIp}
                placeholder="Ej: 10.0.2.2:5000 o 192.168.0.67:5000"
                placeholderTextColor="#6b7280"
                autoCapitalize="none"
              />
              
              <Text style={styles.presetLabel}>Presets Rápidos (Toca uno para aplicar):</Text>
              <View style={styles.presetRow}>
                <TouchableOpacity
                  style={styles.btnPreset}
                  onPress={() => {
                    const url = 'http://10.0.2.2:5000';
                    setCustomIp(url);
                    setServerUrl(url);
                    AsyncStorage.setItem('upgrade_server_url', url);
                    testConnection(url);
                  }}
                >
                  <Text style={styles.btnPresetText}>🤖 Emulador (10.0.2.2)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnPreset}
                  onPress={() => {
                    const url = 'http://localhost:5000';
                    setCustomIp(url);
                    setServerUrl(url);
                    AsyncStorage.setItem('upgrade_server_url', url);
                    testConnection(url);
                  }}
                >
                  <Text style={styles.btnPresetText}>💻 ADB (localhost:5000)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnPreset}
                  onPress={() => {
                    const url = `http://${HOST_WIFI_IP}:5000`;
                    setCustomIp(url);
                    setServerUrl(url);
                    AsyncStorage.setItem('upgrade_server_url', url);
                    testConnection(url);
                  }}
                >
                  <Text style={styles.btnPresetText}>📡 WiFi ({HOST_WIFI_IP})</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.btnSaveConfig, { flex: 1, marginRight: 6 }]} onPress={saveServerUrl}>
                  <Text style={styles.btnSaveConfigText}>Guardar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnSaveConfig, { flex: 1, marginLeft: 6, backgroundColor: 'rgba(16, 185, 129, 0.25)' }]} onPress={() => testConnection()}>
                  <Text style={[styles.btnSaveConfigText, { color: '#10b981' }]}>🔍 Probar Conexión</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  // ---------------- MAIN APP (DASHBOARD / MISSIONS / RANKING / PROFILE) ----------------
  const rank = user.rank || {};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={require('./assets/favicon.png')} style={styles.headerLogo} />
          <Text style={styles.headerTitle}>UPGRADE</Text>
        </View>
        <TouchableOpacity style={styles.rankBadgeHeader} onPress={() => setActiveTab('profile')}>
          <Text style={[styles.rankBadgeText, { color: rank.color || '#6366f1' }]}>
            {rank.name || 'Novato'} ({user.points} pts)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Screen Body */}
      <ScrollView style={styles.content}>
        {activeTab === 'dashboard' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.welcomeText}>¡Hola, {user.displayName || user.username}! 👋</Text>
              <Text style={styles.rankText}>
                Rango: <Text style={{ color: rank.color || '#6366f1', fontWeight: '800' }}>{rank.name || 'Novato'}</Text>
              </Text>
              <Text style={styles.pointsText}>{user.points} Puntos Totales</Text>
            </View>

            <Text style={styles.sectionTitle}>Misiones Rápidas</Text>
            {missions.slice(0, 4).map((m) => {
              const isDone = user.completedMissions?.some((cm) => (cm._id || cm) === m._id);
              return (
                <TouchableOpacity
                  key={m._id}
                  style={[styles.missionCard, isDone && styles.missionCardDone]}
                  onPress={() => toggleMission(m._id)}
                >
                  <Text style={[styles.checkbox, isDone && styles.checkboxDone]}>{isDone ? '✓' : '○'}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.missionTitle, isDone && styles.textDone]}>{m.title}</Text>
                    <Text style={styles.missionDesc}>{m.description}</Text>
                  </View>
                  <Text style={styles.ptsBadge}>+{m.points} pts</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {activeTab === 'missions' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Todas las Misiones ({missions.length})</Text>
            {missions.map((m) => {
              const isDone = user.completedMissions?.some((cm) => (cm._id || cm) === m._id);
              return (
                <TouchableOpacity
                  key={m._id}
                  style={[styles.missionCard, isDone && styles.missionCardDone]}
                  onPress={() => toggleMission(m._id)}
                >
                  <Text style={[styles.checkbox, isDone && styles.checkboxDone]}>{isDone ? '✓' : '○'}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.missionTitle, isDone && styles.textDone]}>{m.title}</Text>
                    <Text style={styles.missionDesc}>{m.description}</Text>
                  </View>
                  <Text style={styles.ptsBadge}>+{m.points} pts</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {activeTab === 'ranking' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tabla de Clasificación 🏆</Text>
            {usersRanking.map((u, index) => (
              <View key={u._id} style={styles.rankingRow}>
                <Text style={styles.rankingPos}>#{index + 1}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rankingName}>{u.displayName || u.username}</Text>
                  <Text style={[styles.rankingRank, { color: u.rank?.color || '#6366f1' }]}>{u.rank?.name || 'Novato'}</Text>
                </View>
                <Text style={styles.rankingPts}>{u.points} pts</Text>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'profile' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Mi Perfil</Text>
              <Text style={styles.profileLabel}>Usuario: <Text style={{ color: '#fff' }}>@{user.username}</Text></Text>
              <Text style={styles.profileLabel}>Nombre: <Text style={{ color: '#fff' }}>{user.displayName}</Text></Text>
              <Text style={styles.profileLabel}>Rango: <Text style={{ color: rank.color || '#6366f1' }}>{rank.name}</Text></Text>
              <Text style={styles.profileLabel}>Puntos: <Text style={{ color: '#10b981' }}>{user.points} pts</Text></Text>
              <Text style={styles.profileLabel}>Servidor: <Text style={{ color: '#6366f1', fontSize: 12 }}>{serverUrl}</Text></Text>

              <TouchableOpacity style={[styles.btnDanger, { marginTop: 24 }]} onPress={logout}>
                <Text style={styles.btnDangerText}>Cerrar Sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('dashboard')}>
          <Text style={[styles.tabIcon, activeTab === 'dashboard' && styles.tabActive]}>🏠</Text>
          <Text style={[styles.tabLabel, activeTab === 'dashboard' && styles.tabActive]}>Inicio</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('missions')}>
          <Text style={[styles.tabIcon, activeTab === 'missions' && styles.tabActive]}>☑️</Text>
          <Text style={[styles.tabLabel, activeTab === 'missions' && styles.tabActive]}>Misiones</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('ranking')}>
          <Text style={[styles.tabIcon, activeTab === 'ranking' && styles.tabActive]}>🏆</Text>
          <Text style={[styles.tabLabel, activeTab === 'ranking' && styles.tabActive]}>Ranking</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('profile')}>
          <Text style={[styles.tabIcon, activeTab === 'profile' && styles.tabActive]}>👤</Text>
          <Text style={[styles.tabLabel, activeTab === 'profile' && styles.tabActive]}>Perfil</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0f19' },
  centerContainer: { flex: 1, backgroundColor: '#0b0f19', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#9ca3af', marginTop: 12, fontSize: 14 },
  loginCard: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  loginLogo: { width: 90, height: 90, alignSelf: 'center', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', color: '#fff', textAlign: 'center', letterSpacing: 2 },
  subtitle: { fontSize: 14, color: '#9ca3af', textAlign: 'center', marginBottom: 28 },
  input: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 14,
    color: '#fff',
    fontSize: 15,
    marginBottom: 14
  },
  btnPrimary: { backgroundColor: '#6366f1', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 6 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  btnConfigToggle: { marginTop: 18, alignItems: 'center' },
  btnConfigToggleText: { color: '#9ca3af', fontSize: 12, textDecorationLine: 'underline' },
  configBox: {
    marginTop: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    borderRadius: 12,
    padding: 14
  },
  configLabel: { color: '#818cf8', fontSize: 12, fontWeight: '700', marginBottom: 8 },
  inputConfig: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 10,
    color: '#fff',
    fontSize: 13,
    marginBottom: 10
  },
  btnSaveConfig: { backgroundColor: 'rgba(99, 102, 241, 0.3)', borderRadius: 8, padding: 10, alignItems: 'center' },
  btnSaveConfigText: { color: '#818cf8', fontWeight: '700', fontSize: 13 },
  presetLabel: { color: '#9ca3af', fontSize: 11, fontWeight: '600', marginBottom: 6 },
  presetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  btnPreset: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)'
  },
  btnPresetText: { color: '#cbd5e1', fontSize: 11, fontWeight: '600' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#111827'
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: { width: 28, height: 28, marginRight: 8 },
  headerTitle: { fontSize: 18, fontWeight: '900', color: '#fff', letterSpacing: 1 },
  rankBadgeHeader: {
    backgroundColor: 'rgba(99,102,241,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.3)'
  },
  rankBadgeText: { fontSize: 12, fontWeight: '700' },
  content: { flex: 1, padding: 16 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 16 },
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 20
  },
  welcomeText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  rankText: { fontSize: 15, color: '#9ca3af', marginTop: 4 },
  pointsText: { fontSize: 14, color: '#10b981', fontWeight: '700', marginTop: 2 },
  missionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10
  },
  missionCardDone: { backgroundColor: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.3)' },
  checkbox: { fontSize: 22, color: '#6b7280', marginRight: 12, width: 24, textAlign: 'center' },
  checkboxDone: { color: '#10b981' },
  missionTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  textDone: { textDecorationLine: 'line-through', color: '#6b7280' },
  missionDesc: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  ptsBadge: { fontSize: 13, fontWeight: '800', color: '#818cf8', marginLeft: 8 },
  rankingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)'
  },
  rankingPos: { fontSize: 16, fontWeight: '800', color: '#f59e0b', width: 36 },
  rankingName: { fontSize: 15, fontWeight: '700', color: '#fff' },
  rankingRank: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  rankingPts: { fontSize: 15, fontWeight: '800', color: '#10b981' },
  profileLabel: { fontSize: 14, color: '#9ca3af', marginBottom: 8 },
  btnDanger: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center'
  },
  btnDangerText: { color: '#fca5a5', fontWeight: '800' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 8
  },
  tabItem: { flex: 1, alignItems: 'center' },
  tabIcon: { fontSize: 18, opacity: 0.5 },
  tabLabel: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  tabActive: { opacity: 1, color: '#6366f1', fontWeight: '700' }
});
