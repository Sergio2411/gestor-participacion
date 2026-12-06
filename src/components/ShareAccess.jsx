import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Globe, Smartphone } from 'lucide-react';

function ShareAccess({ onClose }) {
  const currentUrl = window.location.origin;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '400px', width: '90%' }}>
        <div className="modal-header">
          <h2><Smartphone size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }}/> Conectar Celular</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className="modal-body" style={{ textAlign: 'center' }}>
          <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
            Escanea este código QR con tu celular para acceder a la aplicación desde tu dispositivo.
          </p>

          <div className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Globe size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Acceso Web Público</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Funciona desde cualquier parte, usando datos móviles o WiFi.
            </p>
            
            <div style={{ background: 'white', padding: '1rem', borderRadius: '12px', marginBottom: '1rem' }}>
              <QRCodeSVG value={currentUrl} size={180} />
            </div>
            
            <a href={currentUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.9rem', wordBreak: 'break-all', color: 'var(--primary)' }}>
              {currentUrl}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShareAccess;

