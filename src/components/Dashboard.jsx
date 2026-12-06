import React, { useState, useEffect, useCallback } from 'react';
import StudentList from './StudentList';
import { RefreshCw, LayoutTemplate, Star, X } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

function Dashboard({ endpoints, user, isGuest }) {
  const [selectedEndpointId, setSelectedEndpointId] = useState('');
  const [sheetNames, setSheetNames] = useState([]);
  const [selectedSheetName, setSelectedSheetName] = useState('');
  const [loadedSheets, setLoadedSheets] = useState({});
  const [todayDate, setTodayDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);

  // --- Favoritos ---
  const loadFavorites = useCallback(async () => {
    if (user) {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists() && userDoc.data().favorites) {
          setFavorites(userDoc.data().favorites);
        }
      } catch (err) {
        console.error('Error cargando favoritos:', err);
      }
    } else if (isGuest) {
      try {
        const stored = localStorage.getItem('participacion_favorites');
        if (stored) setFavorites(JSON.parse(stored));
      } catch (e) { /* ignore */ }
    }
  }, [user, isGuest]);

  const saveFavorites = useCallback(async (newFavs) => {
    setFavorites(newFavs);
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), { favorites: newFavs }, { merge: true });
      } catch (err) {
        console.error('Error guardando favoritos:', err);
      }
    } else if (isGuest) {
      localStorage.setItem('participacion_favorites', JSON.stringify(newFavs));
    }
  }, [user, isGuest]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const isFavorite = (endpointId, sheetName) => {
    return favorites.some(f => f.endpointId === endpointId && f.sheetName === sheetName);
  };

  const toggleFavorite = () => {
    if (!selectedEndpointId || !selectedSheetName) return;
    const ep = endpoints.find(e => e.id === selectedEndpointId);
    if (!ep) return;

    if (isFavorite(selectedEndpointId, selectedSheetName)) {
      saveFavorites(favorites.filter(f => !(f.endpointId === selectedEndpointId && f.sheetName === selectedSheetName)));
    } else {
      saveFavorites([...favorites, { endpointId: selectedEndpointId, sheetName: selectedSheetName, endpointName: ep.name }]);
    }
  };

  const removeFavorite = (endpointId, sheetName) => {
    saveFavorites(favorites.filter(f => !(f.endpointId === endpointId && f.sheetName === sheetName)));
  };

  const handleFavoriteClick = async (fav) => {
    if (fav.endpointId !== selectedEndpointId) {
      const loadedNames = await handleEndpointChange(fav.endpointId);
      if (loadedNames && loadedNames.includes(fav.sheetName)) {
        setSelectedSheetName(fav.sheetName);
        await fetchSingleSheet(fav.endpointId, fav.sheetName);
      }
    } else {
      setSelectedSheetName(fav.sheetName);
      if (!loadedSheets[fav.sheetName]) {
        await fetchSingleSheet(fav.endpointId, fav.sheetName);
      }
    }
  };

  // 1. Al iniciar la aplicación NO se selecciona ningún documento por defecto
  useEffect(() => {
    // Si cambia endpoints y el endpoint seleccionado ya no existe, reseteamos
    if (selectedEndpointId && !endpoints.some(ep => ep.id === selectedEndpointId)) {
      setSelectedEndpointId('');
      setSheetNames([]);
      setSelectedSheetName('');
      setLoadedSheets({});
    }
  }, [endpoints]);

  // 2. Al elegir un documento, SOLO se cargan los títulos de las hojas (listOnly)
  const handleEndpointChange = async (endpointId) => {
    setSelectedEndpointId(endpointId);
    setSheetNames([]);
    setSelectedSheetName('');
    setLoadedSheets({});

    if (!endpointId) return [];

    const endpoint = endpoints.find(ep => ep.id === endpointId);
    if (!endpoint) return [];

    setLoading(true);
    try {
      const separator = endpoint.url.includes('?') ? '&' : '?';
      const res = await fetch(`${endpoint.url}${separator}listOnly=true`);
      const result = await res.json();

      if (result.today) {
        setTodayDate(result.today);
      }

      let names = [];
      if (result.sheetNames && Array.isArray(result.sheetNames)) {
        names = result.sheetNames;
      } else if (result.sheets && Array.isArray(result.sheets)) {
        names = result.sheets.map(s => s.sheetName);
      }

      setSheetNames(names);
      return names;
    } catch (err) {
      console.error('Error al cargar la lista de hojas:', err);
      return [];
    } finally {
      setLoading(false);
    }
  };

  // 3. Al elegir un título de hoja, se carga únicamente la lista de esa hoja
  const handleSheetChange = async (newSheetName) => {
    setSelectedSheetName(newSheetName);

    if (!newSheetName || !selectedEndpointId) return;

    if (!loadedSheets[newSheetName]) {
      await fetchSingleSheet(selectedEndpointId, newSheetName);
    }
  };

  // Función para pedir una sola hoja a Google Script
  const fetchSingleSheet = async (endpointId, targetSheetName, isRefresh = false) => {
    const endpoint = endpoints.find(ep => ep.id === endpointId);
    if (!endpoint || !targetSheetName) return;

    setLoading(true);
    try {
      const separator = endpoint.url.includes('?') ? '&' : '?';
      const res = await fetch(`${endpoint.url}${separator}sheet=${encodeURIComponent(targetSheetName)}`);
      const result = await res.json();

      if (result.today) {
        setTodayDate(result.today);
      }

      // Si también devuelve la lista de nombres de hojas, solo actualizar si el resultado tiene múltiples hojas
      if (result.sheetNames && Array.isArray(result.sheetNames) && result.sheetNames.length > 1) {
        setSheetNames(result.sheetNames);
      }

      if (result.sheets && Array.isArray(result.sheets)) {
        setLoadedSheets(prev => {
          const updated = { ...prev };
          result.sheets.forEach(sheetObj => {
            updated[sheetObj.sheetName] = sheetObj;
          });
          return updated;
        });
      }
    } catch (err) {
      console.error('Error al cargar la hoja:', err);
    } finally {
      setLoading(false);
    }
  };

  // 4. Al hacer clic en Actualizar, solo se actualiza la hoja actual y permanece en ella
  const handleRefresh = () => {
    if (selectedEndpointId && selectedSheetName) {
      fetchSingleSheet(selectedEndpointId, selectedSheetName, true);
    } else if (selectedEndpointId) {
      handleEndpointChange(selectedEndpointId);
    }
  };

  if (endpoints.length === 0) {
    return (
      <div className="card glass-panel empty-state">
        <LayoutTemplate size={48} />
        <h2>Bienvenido al Gestor</h2>
        <p>Aún no tienes documentos configurados.</p>
        <p style={{ marginTop: '0.5rem' }}>Ve a la pestaña de Ajustes para añadir tus URLs.</p>
      </div>
    );
  }

  const endpointUrl = endpoints.find(ep => ep.id === selectedEndpointId)?.url;
  const currentSheetData = loadedSheets[selectedSheetName];

  return (
    <div>
      {/* Sección de Favoritos / Accesos Rápidos */}
      {favorites.length > 0 && (
        <div className="card glass-panel" style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Star size={14} style={{ color: '#f59e0b' }} /> Accesos Rápidos
          </label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {favorites.map((fav, i) => {
              const isActive = fav.endpointId === selectedEndpointId && fav.sheetName === selectedSheetName;
              return (
                <div key={i} style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '2rem',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  backgroundColor: isActive ? 'var(--primary-color)' : 'rgba(129, 140, 248, 0.15)',
                  color: isActive ? 'white' : '#c7d2fe',
                  border: '1px solid ' + (isActive ? 'var(--primary-color)' : 'rgba(129, 140, 248, 0.35)'),
                  transition: 'all 0.2s ease'
                }}>
                  <span onClick={() => handleFavoriteClick(fav)}>
                    {fav.endpointName} → {fav.sheetName}
                  </span>
                  <X 
                    size={14} 
                    style={{ opacity: 0.6, cursor: 'pointer' }} 
                    onClick={(e) => { e.stopPropagation(); removeFavorite(fav.endpointId, fav.sheetName); }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="card glass-panel" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '220px' }}>
          <label>Documento Seleccionado</label>
          <select 
            value={selectedEndpointId} 
            onChange={(e) => handleEndpointChange(e.target.value)}
            disabled={loading}
          >
            <option value="">-- Selecciona un Documento --</option>
            {endpoints.map(ep => (
              <option key={ep.id} value={ep.id}>{ep.name}</option>
            ))}
          </select>
        </div>

        {selectedEndpointId && (
          <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '220px' }}>
            <label>Hoja (Grado/Sección)</label>
            <select 
              value={selectedSheetName} 
              onChange={(e) => handleSheetChange(e.target.value)}
              disabled={loading || sheetNames.length === 0}
            >
              <option value="">
                {loading && sheetNames.length === 0 ? 'Cargando hojas...' : '-- Selecciona una Hoja --'}
              </option>
              {sheetNames.map((name, idx) => (
                <option key={idx} value={name}>{name}</option>
              ))}
            </select>
          </div>
        )}

        {selectedEndpointId && selectedSheetName && (
          <>
            <button 
              className="btn" 
              onClick={toggleFavorite}
              title={isFavorite(selectedEndpointId, selectedSheetName) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              style={{ 
                height: '42px', 
                color: isFavorite(selectedEndpointId, selectedSheetName) ? '#f59e0b' : 'var(--text-secondary)',
                borderColor: isFavorite(selectedEndpointId, selectedSheetName) ? '#f59e0b' : undefined
              }}
            >
              <Star size={18} fill={isFavorite(selectedEndpointId, selectedSheetName) ? '#f59e0b' : 'none'} />
            </button>
            <button 
              className="btn" 
              onClick={handleRefresh} 
              disabled={loading}
              style={{ height: '42px' }}
            >
              <RefreshCw size={18} className={loading ? "spin" : ""} /> 
              {loading ? 'Cargando...' : 'Actualizar'}
            </button>
          </>
        )}
      </div>

      {loading && !currentSheetData && <div className="spinner" style={{ marginTop: '2rem' }}></div>}

      {!selectedEndpointId && (
        <div className="card glass-panel empty-state" style={{ marginTop: '1.5rem' }}>
          <LayoutTemplate size={40} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Por favor, selecciona un documento para comenzar.</p>
        </div>
      )}

      {selectedEndpointId && !selectedSheetName && !loading && (
        <div className="card glass-panel empty-state" style={{ marginTop: '1.5rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Selecciona una hoja del menú superior para cargar la lista de estudiantes.</p>
        </div>
      )}

      {currentSheetData && (
        <StudentList 
          sheetName={currentSheetData.sheetName}
          students={currentSheetData.students}
          todayColumnIndex={currentSheetData.todayColumnIndex}
          hasTodayColumn={currentSheetData.hasTodayColumn}
          endpointUrl={endpointUrl}
          todayDate={todayDate}
          onBack={() => setSelectedSheetName('')}
        />
      )}
    </div>
  );
}

export default Dashboard;
