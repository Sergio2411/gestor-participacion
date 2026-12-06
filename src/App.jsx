import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import LoginModal from './components/LoginModal';
import AppLogin from './components/AppLogin';
import Changelog from './components/Changelog';
import { Settings as SettingsIcon, LayoutDashboard, History, LogOut } from 'lucide-react';
import { db, auth } from './firebase';
import { collection, getDocs } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  const fetchEndpoints = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'endpoints'));
      const data = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setEndpoints(data);
    } catch (err) {
      console.error('Failed to fetch endpoints from firestore', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecking(false);
    });
    fetchEndpoints();
    return () => unsubscribe();
  }, []);

  const handleSettingsClick = () => {
    if (isAdminAuthenticated) {
      setCurrentView('settings');
    } else {
      setShowAdminLogin(true);
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    setShowAdminLogin(false);
    setCurrentView('settings');
  };

  const handleLogout = async () => {
    if (user) {
      await signOut(auth);
    }
    setIsGuest(false);
    setIsAdminAuthenticated(false);
    setCurrentView('dashboard');
  };

  if (loading || authChecking) {
    return <div className="spinner"></div>;
  }

  if (!user && !isGuest) {
    return (
      <AppLogin 
        onGuestEntry={() => setIsGuest(true)} 
        onAuthSuccess={() => setIsGuest(false)} 
      />
    );
  }

  return (
    <div className="app-container">
      <header>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <h1 style={{ margin: 0 }}>Gestor de Participación</h1>
            <span className="badge badge-success" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}>
              v1.3.0
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>
            Controla la asistencia y participación de tus estudiantes. 
            {user ? ` (Registrado como ${user.email})` : ' (Modo Invitado)'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-start', marginTop: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button 
            className={`btn ${currentView === 'dashboard' ? 'btn-primary' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button 
            className={`btn ${currentView === 'changelog' ? 'btn-primary' : ''}`}
            onClick={() => setCurrentView('changelog')}
          >
            <History size={18} /> Mejoras
          </button>
          <button 
            className={`btn ${currentView === 'settings' ? 'btn-primary' : ''}`}
            onClick={handleSettingsClick}
          >
            <SettingsIcon size={18} /> Ajustes
          </button>
          <button 
            className="btn"
            style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}
            onClick={handleLogout}
          >
            <LogOut size={18} /> Salir
          </button>
        </div>
      </header>

      <main>
        {currentView === 'dashboard' && <Dashboard endpoints={endpoints} user={user} isGuest={isGuest} />}
        {currentView === 'changelog' && <Changelog />}
        {currentView === 'settings' && <Settings endpoints={endpoints} refreshEndpoints={fetchEndpoints} />}
      </main>

      {showAdminLogin && (
        <LoginModal 
          onClose={() => setShowAdminLogin(false)} 
          onSuccess={handleAdminLoginSuccess} 
        />
      )}
    </div>
  );
}

export default App;
