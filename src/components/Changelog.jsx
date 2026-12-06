import React from 'react';
import { History, Star, Sparkles } from 'lucide-react';

const releases = [
  {
    version: 'v1.3.0',
    date: '22 de Octubre 2026 — 07:45 PM',
    title: 'Sorteo de Participación Interactivo y Ruleta de Aula',
    changes: [
      'Nuevo módulo interactivo de Sorteo de Participación con diseño estilo ruleta, efectos visuales y confeti animado.',
      'Sorteo automático basado en la lista de estudiantes de la hoja/sección actualmente seleccionada.',
      'Flujo de verificación post-sorteo: "¿Participó o no participó?" con botones de decisión directa.',
      'Si el profesor marca que sí participó, el switch de participación de hoy se activa automáticamente y se guarda en Google Sheets.',
      'Si se marca que no participó, el switch permanece inactivo y continúa al siguiente sorteo.',
      'Regla estricta de exclusión por ronda: el estudiante que no participó no volverá a ser sorteado hasta que todos hayan sido sorteados y se reinicie el ciclo.',
      'Reinicio de ronda inteligente: al reiniciar el sorteo para que todos los estudiantes puedan volver a concursar, los switches de los que ya participaron se mantienen activados; si participa un estudiante sin switch activo, se le activa de inmediato.',
      'Panel de estadísticas en tiempo real (total, participantes de hoy, sorteados en ronda y pendientes) e historial de resultados.',
      'Diseño 100% responsivo para móviles con navegación por pestañas (Ruleta, Estudiantes e Historial), controles táctiles optimizados y ajuste a pantalla completa.'
    ]
  },
  {
    version: 'v1.2.0',
    date: '24 de Agosto 2026 — 11:00 PM',
    title: 'Nuevos accesos y favoritos',
    changes: [
      'Añadida pantalla principal de acceso con opciones de registro y modo invitado.',
      'Sistema de favoritos: Los usuarios registrados pueden guardar sus hojas (grupos) preferidas en la nube para acceso rápido.',
      'Los invitados pueden guardar favoritos de forma local en su navegador.',
      'Nueva página de historial de mejoras (esta misma página).',
      'Corrección: Los accesos rápidos ahora cambian de documento con un solo clic.'
    ]
  },
  {
    version: 'v1.1.0',
    date: '24 de Agosto 2026 — 10:00 PM',
    title: 'Interacción de filas',
    changes: [
      'Las filas de los estudiantes ahora son completamente interactivas. Puedes hacer clic en cualquier parte de la fila para marcar la participación.',
      'Resaltado visual sutil en color verde para distinguir a los estudiantes que ya participaron hoy, sin necesidad de mirar el interruptor.',
      'Mejora de seguridad en la pestaña de Ajustes con credenciales requeridas.'
    ]
  },
  {
    version: 'v1.0.0',
    date: '24 de Agosto 2026 — 9:00 PM',
    title: 'Gestor de Participación',
    changes: [
      'Visualización de la lista de estudiantes desde hojas de cálculo de Google.',
      'Botones de interruptor para marcar participación diaria en tiempo real.',
      'Pestaña de ajustes para agregar o remover URLs de Google Apps Script.'
    ]
  }
];

function Changelog() {
  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <div style={{ 
          padding: '0.75rem', 
          borderRadius: '50%', 
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          color: 'var(--primary-color)'
        }}>
          <History size={24} />
        </div>
        <div>
          <h2 style={{ margin: 0 }}>Historial de Mejoras</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>
            Descubre las últimas novedades y actualizaciones de la aplicación
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {releases.map((release, index) => (
          <div key={release.version} className="card glass-panel" style={{ position: 'relative' }}>
            {index === 0 && (
              <span className="badge badge-success" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Sparkles size={12} /> Nuevo
              </span>
            )}
            
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '0.5rem' }}>
              <h3 style={{ margin: 0, color: 'var(--primary-color)', fontSize: '1.25rem' }}>{release.version}</h3>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{release.date}</span>
            </div>
            
            <h4 style={{ margin: '0 0 1rem 0', fontWeight: 500 }}>{release.title}</h4>
            
            <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--text-color)', lineHeight: 1.6 }}>
              {release.changes.map((change, i) => (
                <li key={i} style={{ marginBottom: '0.5rem' }}>{change}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Changelog;
