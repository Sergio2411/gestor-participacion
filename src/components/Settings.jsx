import React, { useState } from 'react';
import { Trash2, Plus, Save, FileDown } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, doc, deleteDoc } from 'firebase/firestore';

function Settings({ endpoints, refreshEndpoints }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    if (endpoints.length === 0) {
      alert("No hay URLs para exportar.");
      return;
    }

    const content = "=== URLs de Google Apps Script ===\n\n" + 
      endpoints.map(ep => `Nombre: ${ep.name}\nURL: ${ep.url}\n`).join('\n');

    try {
      if (window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({
          suggestedName: 'urls_google_script.txt',
          types: [{
            description: 'Archivo de Texto',
            accept: { 'text/plain': ['.txt'] },
          }],
        });
        const writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
      } else {
        const blob = new Blob([content], { type: 'text/plain' });
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objUrl;
        a.download = 'urls_google_script.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(objUrl);
      }
      alert("¡URLs exportadas con éxito!");
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Error al exportar:', err);
        alert('Hubo un error al guardar el archivo.');
      }
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name || !url) return;
    
    setLoading(true);
    try {
      await addDoc(collection(db, 'endpoints'), {
        name,
        url,
        createdAt: new Date().toISOString()
      });
      setName('');
      setUrl('');
      await refreshEndpoints();
    } catch (err) {
      console.error('Failed to add endpoint', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Seguro que deseas eliminar este endpoint?')) return;
    
    try {
      await deleteDoc(doc(db, 'endpoints', id));
      await refreshEndpoints();
    } catch (err) {
      console.error('Failed to delete endpoint', err);
    }
  };

  return (
    <div className="card glass-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ marginBottom: '0.5rem' }}>Configuración de Endpoints</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Añade las URLs generadas por tus despliegues de Google Apps Script.
          </p>
        </div>
        <button className="btn" onClick={handleExport} disabled={endpoints.length === 0}>
          <FileDown size={18} /> Exportar URLs a TXT
        </button>
      </div>

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div className="form-group" style={{ flex: '1 1 200px', marginBottom: 0 }}>
          <label>Nombre del Documento (ej: Primaria)</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="Nombre identificador..."
            required
          />
        </div>
        <div className="form-group" style={{ flex: '2 1 300px', marginBottom: 0 }}>
          <label>URL del Web App (Google Script)</label>
          <input 
            type="url" 
            value={url} 
            onChange={(e) => setUrl(e.target.value)} 
            placeholder="https://script.google.com/macros/s/..."
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <Plus size={18} /> Añadir
        </button>
      </form>

      <h3>Endpoints Guardados</h3>
      {endpoints.length === 0 ? (
        <div className="empty-state">
          No hay endpoints configurados.
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>URL</th>
                <th style={{ width: '100px' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(ep => (
                <tr key={ep.id}>
                  <td style={{ fontWeight: 500 }}>{ep.name}</td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                    {ep.url}
                  </td>
                  <td>
                    <button className="btn" onClick={() => handleDelete(ep.id)} style={{ color: 'var(--danger-color)', borderColor: 'var(--danger-color)', padding: '0.4rem' }}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Settings;
