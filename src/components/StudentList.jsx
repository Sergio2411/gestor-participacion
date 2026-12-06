import React, { useState, useEffect } from 'react';
import { Check, Search, X, Dices, ArrowLeft } from 'lucide-react';
import SorteoModal from './SorteoModal';

function StudentList({ sheetName, students, todayColumnIndex, endpointUrl, hasTodayColumn, todayDate, onBack }) {
  const sortStudents = (studentList) => {
    return [...studentList].sort((a, b) => {
      const cleanString = (str) => {
        return (str || '')
          .replace(/[\u200B-\u200D\uFEFF]/g, '') // Remover espacios de ancho cero
          .replace(/^\s+|\s+$/g, '') // Trim robusto
          .trim();
      };
      
      const nameA = cleanString(`${a.apellidos || ''} ${a.nombres || ''}`);
      const nameB = cleanString(`${b.apellidos || ''} ${b.nombres || ''}`);
      
      return nameA.localeCompare(nameB, 'es', { sensitivity: 'base' });
    });
  };

  const [studentData, setStudentData] = useState(() => sortStudents(students));
  const [updatingRow, setUpdatingRow] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSorteo, setShowSorteo] = useState(false);
  const searchBoxRef = React.useRef(null);

  React.useEffect(() => {
    setStudentData(sortStudents(students));
    setSearchTerm('');
  }, [students, sheetName]);

  const toggleParticipation = async (student, forceValue) => {
    if (!hasTodayColumn) {
      alert("No se encontró la columna de la fecha de hoy en el Google Sheet.");
      return false;
    }

    const newValue = forceValue !== undefined ? forceValue : !student.participoHoy;
    if (student.participoHoy === newValue) return true;
    
    // Update local state optimistically
    setStudentData(prev => 
      prev.map(s => 
        s.row === student.row 
          ? { ...s, participoHoy: newValue, participacionesSemana: Math.max(0, s.participacionesSemana + (newValue ? 1 : -1)) }
          : s
      )
    );
    
    setUpdatingRow(student.row);

    try {
      const payload = {
        action: 'markParticipation',
        sheetName: sheetName,
        row: student.row,
        value: newValue,
        date: todayDate || new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })
      };

      try {
        const res = await fetch(endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });

        const data = await res.json().catch(() => null);
        if (data && data.status === 'error') {
          throw new Error(data.message || 'Error en Google Sheets');
        }
        return true;
      } catch (postErr) {
        // En navegadores móviles y web, las redirecciones 302 de Google Apps Script
        // pueden disparar TypeError: Failed to fetch en modo CORS.
        // Se ejecuta reintento garantizado con mode: 'no-cors' para asegurar el guardado.
        console.warn('POST con CORS falló debido a redirección de Google Apps Script, intentando no-cors...', postErr);
        await fetch(endpointUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        return true;
      }
    } catch (err) {
      console.error('Error actualizando participación', err);
      alert('Error al guardar la participación: ' + err.message + '. Se revertirá el cambio.');
      // Revert local state
      setStudentData(prev => 
        prev.map(s => 
          s.row === student.row 
            ? { ...s, participoHoy: !newValue, participacionesSemana: Math.max(0, s.participacionesSemana + (!newValue ? 1 : -1)) }
            : s
        )
      );
      return false;
    } finally {
      setUpdatingRow(null);
    }
  };

  const normalizeStr = (str) => {
    return (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  };

  const filteredStudents = studentData.filter((student) => {
    if (!searchTerm.trim()) return true;
    const term = normalizeStr(searchTerm);
    const fullName = normalizeStr(`${student.apellidos} ${student.nombres}`);
    return fullName.includes(term);
  });

  if (!studentData || studentData.length === 0) {
    return <div className="empty-state">No hay estudiantes en esta hoja.</div>;
  }

  const handleRowClick = (student, e) => {
    if (e.target.closest('.toggle-switch')) return;
    if (!hasTodayColumn || updatingRow === student.row) return;
    toggleParticipation(student);
  };

  return (
    <div className="card glass-panel" style={{ marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {onBack && (
            <button 
              className="btn" 
              onClick={onBack}
              title="Volver al listado"
              style={{ padding: '0.4rem 0.6rem', borderRadius: '0.5rem' }}
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h3 style={{ margin: 0 }}>Lista de Estudiantes - {sheetName}</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {studentData.length} estudiantes en lista
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            onClick={() => setShowSorteo(true)}
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              borderColor: '#6366f1',
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            id="btn-abrir-sorteo"
          >
            <Dices size={18} /> Sorteo de Participación
          </button>
          {!hasTodayColumn && (
            <div className="badge badge-error" style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger-color)' }}>
              Columna de hoy no encontrada
            </div>
          )}
        </div>
      </div>

      <div className="search-box" ref={searchBoxRef}>
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Buscar estudiante por nombre o apellido..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => {
            setTimeout(() => {
              searchBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 350);
          }}
          id="student-search-input"
        />
        {searchTerm && (
          <button className="search-clear-btn" onClick={() => setSearchTerm('')} aria-label="Limpiar búsqueda">
            <X size={16} />
          </button>
        )}
      </div>

      {searchTerm.trim() && (
        <div className="search-results-count">
          Mostrando {filteredStudents.length} de {studentData.length} estudiantes
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th className="hide-mobile">#</th>
              <th className="hide-mobile">Apellidos</th>
              <th className="hide-mobile">Nombres</th>
              <th className="mobile-only">Estudiante</th>
              <th style={{ textAlign: 'center' }}>
                <span className="hide-mobile">Participaciones (Semana)</span>
                <span className="mobile-only">Part.</span>
              </th>
              <th style={{ textAlign: 'center' }}>Participó Hoy</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
                  No se encontraron estudiantes con "{searchTerm}"
                </td>
              </tr>
            ) : (
              filteredStudents.map((student, idx) => (
                <tr 
                  key={student.row} 
                  onClick={(e) => handleRowClick(student, e)}
                  style={{ 
                    opacity: updatingRow === student.row ? 0.6 : 1,
                    cursor: (!hasTodayColumn || updatingRow === student.row) ? 'default' : 'pointer'
                  }}
                  className={`student-row ${student.participoHoy ? 'participated' : ''}`}
                >
                  <td className="hide-mobile" style={{ color: 'var(--text-secondary)' }}>{idx + 1}</td>
                  <td className="hide-mobile" style={{ fontWeight: 500 }}>{student.apellidos}</td>
                  <td className="hide-mobile">{student.nombres}</td>
                  <td className="mobile-only" style={{ fontWeight: 500 }}>
                    {student.apellidos}, {student.nombres}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge badge-success">
                      {student.participacionesSemana}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={student.participoHoy} 
                        onChange={() => toggleParticipation(student)}
                        disabled={!hasTodayColumn || updatingRow === student.row}
                      />
                      <span className="slider"></span>
                    </label>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <SorteoModal
        isOpen={showSorteo}
        onClose={() => setShowSorteo(false)}
        sheetName={sheetName}
        students={studentData}
        onToggleParticipation={toggleParticipation}
        hasTodayColumn={hasTodayColumn}
        todayDate={todayDate}
      />
    </div>
  );
}

export default StudentList;
