import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Dices, X, Check, RotateCcw, Sparkles, Award, Users, CheckCircle2, AlertCircle, Trash2, ArrowLeft } from 'lucide-react';
import './SorteoModal.css';

function SorteoModal({
  isOpen,
  onClose,
  sheetName,
  students = [],
  onToggleParticipation,
  hasTodayColumn,
  todayDate
}) {
  const [drawnRows, setDrawnRows] = useState([]);
  const [history, setHistory] = useState([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayStudent, setDisplayStudent] = useState(null);
  const [winnerStudent, setWinnerStudent] = useState(null);
  const [isQuestionActive, setIsQuestionActive] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [mobileTab, setMobileTab] = useState('sorteo'); // 'sorteo' | 'students' | 'history'

  const confettiCanvasRef = useRef(null);
  const studentListRef = useRef(null);
  const audioCtxRef = useRef(null);

  // Initialize AudioContext lazily
  const getAudioContext = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          audioCtxRef.current = new AudioCtx();
        }
      }
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  };

  const playTickSound = () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440 + Math.random() * 120, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Audio context error ignore
    }
  };

  const playFanfareSound = () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.1);
        osc.stop(ctx.currentTime + idx * 0.1 + 0.35);
      });
    } catch {
      // Audio error ignore
    }
  };

  // Load persistence for this sheet
  useEffect(() => {
    if (!sheetName) return;
    try {
      const savedDrawn = localStorage.getItem(`sorteo_drawn_${sheetName}`);
      if (savedDrawn) {
        setDrawnRows(JSON.parse(savedDrawn));
      } else {
        setDrawnRows([]);
      }

      const savedHistory = localStorage.getItem(`sorteo_hist_${sheetName}`);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      } else {
        setHistory([]);
      }
    } catch (e) {
      console.warn('Error reading sorteo state from localStorage', e);
    }
  }, [sheetName]);

  // Handle ESC key to close modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const saveDrawnRows = useCallback((newDrawn) => {
    setDrawnRows(newDrawn);
    if (sheetName) {
      try {
        localStorage.setItem(`sorteo_drawn_${sheetName}`, JSON.stringify(newDrawn));
      } catch (e) {
        console.warn(e);
      }
    }
  }, [sheetName]);

  const saveHistory = useCallback((newHist) => {
    setHistory(newHist);
    if (sheetName) {
      try {
        localStorage.setItem(`sorteo_hist_${sheetName}`, JSON.stringify(newHist));
      } catch (e) {
        console.warn(e);
      }
    }
  }, [sheetName]);

  // Show Toast
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3500);
  };

  // Confetti Animation
  const launchConfetti = () => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;

    const confettiPieces = [];
    const colors = ['#6366f1', '#8b5cf6', '#fbbf24', '#f59e0b', '#ec4899', '#10b981', '#22d3ee', '#f87171'];

    for (let i = 0; i < 75; i++) {
      confettiPieces.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 180,
        y: canvas.height * 0.38 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 16 - 4,
        w: Math.random() * 9 + 4,
        h: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        gravity: 0.38 + Math.random() * 0.2,
        opacity: 1
      });
    }

    let frame = 0;
    const maxFrames = 120;

    const animate = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      confettiPieces.forEach(p => {
        p.x += p.vx;
        p.vy += p.gravity;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        p.vx *= 0.99;

        if (frame > maxFrames * 0.7) {
          p.opacity -= 0.035;
        }

        if (p.opacity <= 0) return;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (frame < maxFrames) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animate();
  };

  // Available students in the current cycle:
  // Those who haven't been drawn yet in this round
  const availableStudents = students.filter(s => !drawnRows.includes(s.row));

  // Count of students who participated today (from parent state)
  const participatedTodayCount = students.filter(s => s.participoHoy).length;

  const getInitials = (s) => {
    const firstA = (s.apellidos || '').trim().charAt(0);
    const firstN = (s.nombres || '').trim().charAt(0);
    return (firstA + firstN).toUpperCase() || 'ST';
  };

  // Start the Sorteo Spin
  const startSorteo = () => {
    if (isSpinning || isQuestionActive) return;

    if (availableStudents.length === 0) {
      showToast('🎉 ¡Todos los estudiantes ya fueron sorteados en esta ronda!');
      return;
    }

    setIsSpinning(true);
    setWinnerStudent(null);
    setIsQuestionActive(false);

    // Random winner chosen strictly from available students
    const randomIndex = Math.floor(Math.random() * availableStudents.length);
    const chosenWinner = availableStudents[randomIndex];

    let spinCount = 0;
    const totalSpins = 28 + Math.floor(Math.random() * 12);
    let currentDelay = 45;

    const spinStep = () => {
      if (spinCount < totalSpins) {
        const randPick = availableStudents[Math.floor(Math.random() * availableStudents.length)];
        setDisplayStudent(randPick);
        playTickSound();

        spinCount++;
        if (spinCount > totalSpins * 0.6) {
          currentDelay += 14;
        }
        if (spinCount > totalSpins * 0.85) {
          currentDelay += 28;
        }

        setTimeout(spinStep, currentDelay);
      } else {
        // Final: reveal winner
        finishSorteo(chosenWinner);
      }
    };

    spinStep();
  };

  const finishSorteo = (winner) => {
    setIsSpinning(false);
    setDisplayStudent(winner);
    setWinnerStudent(winner);
    setIsQuestionActive(true);
    setMobileTab('sorteo');

    playFanfareSound();
    launchConfetti();

    // Scroll card into view inside studentListRef only
    setTimeout(() => {
      const el = document.getElementById(`sorteo-card-${winner.row}`);
      if (el && studentListRef.current) {
        const parent = studentListRef.current;
        const parentRect = parent.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        parent.scrollTo({
          top: parent.scrollTop + (elRect.top - parentRect.top) - parent.clientHeight / 2 + elRect.height / 2,
          behavior: 'smooth'
        });
      }
    }, 200);
  };

  // Handle Response to "¿Participó o no participó?"
  const handleAnswer = async (didParticipate) => {
    if (!winnerStudent) return;
    setActionLoading(true);

    const now = new Date();
    const timeStr = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    const fullName = `${winnerStudent.nombres} ${winnerStudent.apellidos}`;

    try {
      if (didParticipate) {
        // Teacher marked YES: activate switch of today
        if (onToggleParticipation) {
          await onToggleParticipation(winnerStudent, true);
        }
        showToast(`✅ Participación confirmada para ${fullName}`);
      } else {
        // Teacher marked NO: switch is NOT activated
        showToast(`ℹ️ ${fullName} no participó. Excluido por el resto de esta ronda.`);
      }

      // In both cases, this student has been drawn in this round
      // and cannot be drawn again until the round is reset.
      const newDrawn = [...drawnRows, winnerStudent.row];
      saveDrawnRows(newDrawn);

      // Add to history
      const newHistoryItem = {
        row: winnerStudent.row,
        name: fullName,
        participated: didParticipate,
        time: timeStr
      };
      saveHistory([newHistoryItem, ...history]);

      setIsQuestionActive(false);

      if (newDrawn.length >= students.length) {
        setTimeout(() => {
          showToast('🎉 ¡Todos los estudiantes de la lista han sido sorteados!');
        }, 1200);
      }
    } catch (err) {
      console.error('Error procesando respuesta de sorteo', err);
      showToast('⚠️ Ocurrió un error al registrar la acción');
    } finally {
      setActionLoading(false);
    }
  };

  // Reset Round: all students become available again
  const handleResetRound = () => {
    if (drawnRows.length === 0) {
      showToast('La ronda ya está limpia.');
      return;
    }

    if (
      availableStudents.length > 0 &&
      !window.confirm('¿Deseas reiniciar la ronda actual? Todos los estudiantes volverán a estar disponibles para el sorteo (las participaciones registradas hoy se mantienen intactas).')
    ) {
      return;
    }

    saveDrawnRows([]);
    setWinnerStudent(null);
    setDisplayStudent(null);
    setIsQuestionActive(false);
    showToast('🔄 ¡Ronda reiniciada! Todos los estudiantes están disponibles nuevamente.');
  };

  // Clear History
  const handleClearHistory = () => {
    if (history.length === 0) return;
    if (window.confirm('¿Borrar el historial de sorteos de esta hoja?')) {
      saveHistory([]);
      showToast('Historial vaciado.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="sorteo-modal-backdrop" onClick={onClose}>
      <div className="sorteo-modal-container" onClick={(e) => e.stopPropagation()}>
        <canvas ref={confettiCanvasRef} className="sorteo-confetti-canvas" />

        {/* Ambient Blobs */}
        <div className="sorteo-blob-1" />
        <div className="sorteo-blob-2" />

        {/* Modal Header */}
        <div className="sorteo-header">
          <div className="sorteo-header-info">
            <h2>
              <Dices size={24} style={{ color: '#818cf8' }} /> Sorteo de Participación
            </h2>
            <p>
              Hoja activa: <strong style={{ color: '#f1f5f9' }}>{sheetName}</strong>
              {todayDate ? ` • Fecha: ${todayDate}` : ''}
            </p>
          </div>
          <div className="sorteo-header-actions">
            <button 
              type="button" 
              className="sorteo-back-btn" 
              onClick={onClose} 
              title="Volver a la lista de estudiantes"
            >
              <ArrowLeft size={16} />
              <span>Volver al listado</span>
            </button>
            <button 
              type="button" 
              className="sorteo-close-btn" 
              onClick={onClose} 
              title="Cerrar Sorteo (Esc)"
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="sorteo-stats-bar">
          <div className="sorteo-stats-chips">
            <div className="sorteo-stat-chip">
              <Users size={15} style={{ color: '#818cf8' }} />
              Total: <strong>{students.length}</strong>
            </div>
            <div className="sorteo-stat-chip">
              <CheckCircle2 size={15} style={{ color: '#34d399' }} />
              Participaron hoy: <strong>{participatedTodayCount}</strong>
            </div>
            <div className="sorteo-stat-chip">
              <Award size={15} style={{ color: '#f59e0b' }} />
              Sorteados en ronda: <strong>{drawnRows.length} / {students.length}</strong>
            </div>
            <div className="sorteo-stat-chip">
              <Sparkles size={15} style={{ color: '#a78bfa' }} />
              Disponibles: <strong>{availableStudents.length}</strong>
            </div>
          </div>
          <button
            type="button"
            className="sorteo-stats-close-btn"
            onClick={onClose}
            title="Cerrar sorteo y volver al listado"
          >
            <X size={16} />
            <span>Volver al listado</span>
          </button>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="sorteo-mobile-tabs">
          <button
            type="button"
            className={`sorteo-mobile-tab-btn ${mobileTab === 'sorteo' ? 'active' : ''}`}
            onClick={() => setMobileTab('sorteo')}
          >
            <Dices size={15} /> Ruleta
          </button>
          <button
            type="button"
            className={`sorteo-mobile-tab-btn ${mobileTab === 'students' ? 'active' : ''}`}
            onClick={() => setMobileTab('students')}
          >
            <Users size={15} /> Estudiantes ({availableStudents.length})
          </button>
          <button
            type="button"
            className={`sorteo-mobile-tab-btn ${mobileTab === 'history' ? 'active' : ''}`}
            onClick={() => setMobileTab('history')}
          >
            📋 Historial ({history.length})
          </button>
        </div>

        {/* Body Grid */}
        <div className={`sorteo-body mobile-tab-${mobileTab}`}>
          {/* Left: Student List */}
          <div className="sorteo-panel-card">
            <div className="sorteo-panel-title">
              <span>👥 Estudiantes de la Lista</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {availableStudents.length} pendientes
              </span>
            </div>

            <div className="sorteo-student-list" ref={studentListRef}>
              {students.map((student, idx) => {
                const isWinner = winnerStudent && winnerStudent.row === student.row;
                const isDrawn = drawnRows.includes(student.row);
                const hasParticipated = student.participoHoy;

                let cardClass = '';
                if (isWinner) cardClass = 'winner-pulse';
                else if (isDrawn && hasParticipated) cardClass = 'participated';
                else if (isDrawn && !hasParticipated) cardClass = 'not-participated';
                else if (!isDrawn && hasParticipated) cardClass = 'available-active';

                return (
                  <div
                    key={student.row || idx}
                    id={`sorteo-card-${student.row}`}
                    className={`sorteo-student-card ${cardClass}`}
                  >
                    <div className="sorteo-student-num">{idx + 1}</div>
                    <div className={`sorteo-student-avatar avatar-bg-${idx % 8}`}>
                      {getInitials(student)}
                    </div>
                    <div className="sorteo-student-info">
                      <div className="sorteo-student-name">
                        {student.apellidos}, {student.nombres}
                      </div>
                    </div>

                    {/* Status Badge */}
                    {isDrawn ? (
                      hasParticipated ? (
                        <span className="sorteo-status-badge participated" title="Sorteado en esta ronda y participó">
                          Participó Hoy ✓
                        </span>
                      ) : (
                        <span className="sorteo-status-badge excluded" title="Sorteado sin participar; no repetirá en esta ronda">
                          No participó ✕
                        </span>
                      )
                    ) : (
                      hasParticipated ? (
                        <span
                          className="sorteo-status-badge available"
                          style={{
                            borderColor: 'rgba(52, 211, 153, 0.45)',
                            background: 'rgba(52, 211, 153, 0.12)',
                            color: '#34d399'
                          }}
                          title="Disponible para ser sorteado en esta ronda (su switch de hoy ya está activado)"
                        >
                          Disponible 🎲 (Activo ✓)
                        </span>
                      ) : (
                        <span className="sorteo-status-badge available" title="Disponible para ser sorteado en esta ronda">
                          Disponible 🎲
                        </span>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Roulette & Controls */}
          <div className="sorteo-right-column">
            <div className="sorteo-roulette-box">
              <div
                className={`sorteo-roulette-disc ${isSpinning ? 'spinning' : ''} ${
                  winnerStudent ? 'winner' : ''
                }`}
              >
                <div className="sorteo-ring-spinner" />

                {isSpinning && displayStudent ? (
                  <div className="sorteo-roulette-text-spinning">
                    {displayStudent.nombres}
                    <br />
                    <span style={{ fontSize: '0.9em', color: '#c7d2fe' }}>
                      {displayStudent.apellidos}
                    </span>
                  </div>
                ) : winnerStudent ? (
                  <div className="sorteo-roulette-text-winner">
                    {winnerStudent.nombres}
                    <br />
                    <span style={{ fontSize: '0.9em', color: '#fef08a' }}>
                      {winnerStudent.apellidos}
                    </span>
                  </div>
                ) : (
                  <div className="sorteo-roulette-text-idle">🎲</div>
                )}

                <div className="sorteo-roulette-sublabel">
                  {isSpinning
                    ? 'Sorteando...'
                    : winnerStudent
                    ? '🎉 ¡Estudiante seleccionado!'
                    : availableStudents.length === 0
                    ? 'Ronda completada'
                    : 'Presiona el botón para sortear'}
                </div>
              </div>

              {/* Main Button */}
              {!isQuestionActive && (
                <button
                  className="sorteo-trigger-btn"
                  onClick={startSorteo}
                  disabled={isSpinning || availableStudents.length === 0}
                  id="btn-girar-ruleta"
                >
                  <Dices size={20} className={isSpinning ? 'spin' : ''} />
                  {isSpinning
                    ? 'Girando...'
                    : availableStudents.length === 0
                    ? 'Todos Sorteados'
                    : '¡Realizar Sorteo!'}
                </button>
              )}

              {/* Question Card: Post-Sorteo Confirmation */}
              {isQuestionActive && winnerStudent && (
                <div className="sorteo-question-card">
                  <div className="sorteo-question-title">Confirmar Participación</div>
                  <div className="sorteo-question-name">
                    {winnerStudent.nombres} {winnerStudent.apellidos}
                  </div>
                  <div className="sorteo-question-query">
                    ¿El estudiante <strong>participó</strong> en la actividad?
                  </div>

                  <div className="sorteo-question-actions">
                    <button
                      className="sorteo-ans-btn yes"
                      onClick={() => handleAnswer(true)}
                      disabled={actionLoading}
                      id="btn-sorteo-si-participo"
                    >
                      <Check size={18} /> Sí participó
                    </button>
                    <button
                      className="sorteo-ans-btn no"
                      onClick={() => handleAnswer(false)}
                      disabled={actionLoading}
                      id="btn-sorteo-no-participo"
                    >
                      <X size={18} /> No participó
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* History Panel */}
            <div className="sorteo-history-box">
              <div className="sorteo-panel-title">
                <span>📋 Historial de Sorteos</span>
                {history.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      fontSize: '0.75rem'
                    }}
                    title="Limpiar historial"
                  >
                    <Trash2 size={13} /> Limpiar
                  </button>
                )}
              </div>

              <div className="sorteo-history-list">
                {history.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem 0', fontSize: '0.82rem' }}>
                    Aún no se han realizado sorteos en esta sesión.
                  </div>
                ) : (
                  history.map((h, i) => (
                    <div key={i} className="sorteo-history-item">
                      <span className="sorteo-history-round">#{history.length - i}</span>
                      <span className="sorteo-history-name">{h.name}</span>
                      <span className={`sorteo-history-tag ${h.participated ? 'yes' : 'no'}`}>
                        {h.participated ? 'Participó' : 'No participó'}
                      </span>
                      <span className="sorteo-history-time">{h.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Footer Secondary Controls */}
            <div className="sorteo-footer-controls">
              <button
                className="sorteo-secondary-btn danger"
                onClick={handleResetRound}
                title="Reiniciar ronda para que todos los estudiantes puedan volver a ser sorteados"
              >
                <RotateCcw size={15} /> Reiniciar Ronda
              </button>
            </div>
          </div>
        </div>

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div
            style={{
              position: 'absolute',
              bottom: '1.5rem',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#1e293b',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              padding: '0.75rem 1.4rem',
              borderRadius: '12px',
              fontSize: '0.88rem',
              color: '#f8fafc',
              zIndex: 100,
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              animation: 'sorteoFadeIn 0.25s ease'
            }}
          >
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}

export default SorteoModal;
