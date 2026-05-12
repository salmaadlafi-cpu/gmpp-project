import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Zap, AlertTriangle, Calendar, List } from 'lucide-react';
import { interventionsApi, planningApi } from '../api/services';
import { useAsync, useToast } from '../hooks';
import { StatusBadge, ErrorAlert, Spinner, PageHeader, ToastContainer } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const DAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

const STATUT_COLORS = {
  PLANIFIEE: '#4f7cff',
  EN_COURS: '#ffb347',
  TERMINEE: '#2dd882',
  ANNULEE: '#888',
  EN_RETARD: '#ff5f6e',
};

function EventDot({ statut }) {
  return <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: STATUT_COLORS[statut] || '#888', flexShrink: 0 }} />;
}

export default function PlanningPage() {
  const { isResponsable, isChef } = useAuth();
  const toast = useToast();
  const [view, setView] = useState('calendar'); // calendar | list
  const [today] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [jours, setJours] = useState(30);

  const { data: interventions, loading, error, refetch } = useAsync(() => interventionsApi.getAll(), []);

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    // Monday start
    let startDow = firstDay.getDay(); // 0=Sun
    startDow = startDow === 0 ? 6 : startDow - 1; // Convert to Mon=0
    const days = [];
    // Prev month padding
    for (let i = startDow - 1; i >= 0; i--) {
      days.push({ date: new Date(year, month, -i), current: false });
    }
    for (let d = 1; d <= lastDay.getDate(); d++) {
      days.push({ date: new Date(year, month, d), current: true });
    }
    // Next month padding to fill grid
    while (days.length % 7 !== 0) {
      days.push({ date: new Date(year, month + 1, days.length - lastDay.getDate() - startDow + 1), current: false });
    }
    return days;
  }, [currentMonth]);

  // Map interventions to dates
  const interventionsByDate = useMemo(() => {
    const map = {};
    (interventions || []).forEach(i => {
      if (!i.datePlanifiee) return;
      const key = new Date(i.datePlanifiee).toDateString();
      if (!map[key]) map[key] = [];
      map[key].push(i);
    });
    return map;
  }, [interventions]);

  const selectedInterventions = selectedDay ? (interventionsByDate[selectedDay.toDateString()] || []) : [];

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const handleGenerer = async () => {
    setGenerating(true);
    try {
      const res = await planningApi.generer(jours);
      toast.success(res.message || 'Planning généré');
      refetch();
    } catch (e) { toast.error(e.message); }
    finally { setGenerating(false); }
  };

  const handleDetecterRetards = async () => {
    try {
      await planningApi.detecterRetards();
      toast.info('Détection des retards effectuée');
      refetch();
    } catch (e) { toast.error(e.message); }
  };

  const fmtTime = (d) => d ? new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';

  // Upcoming list (next 14 days)
  const upcoming = useMemo(() => {
    const now = new Date();
    const in14 = new Date(now); in14.setDate(in14.getDate() + 14);
    return (interventions || [])
      .filter(i => i.datePlanifiee && new Date(i.datePlanifiee) >= now && new Date(i.datePlanifiee) <= in14 && i.statut !== 'ANNULEE' && i.statut !== 'TERMINEE')
      .sort((a, b) => new Date(a.datePlanifiee) - new Date(b.datePlanifiee));
  }, [interventions]);

  const late = (interventions || []).filter(i => i.statut === 'EN_RETARD');

  return (
    <div>
      <ToastContainer toasts={toast.toasts} />
      <PageHeader title="Planning de maintenance" subtitle="Vue calendrier — génération et suivi automatiques"
        actions={<>
          <button className={`btn ${view === 'calendar' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setView('calendar')}><Calendar size={14} /> Calendrier</button>
          <button className={`btn ${view === 'list' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setView('list')}><List size={14} /> Liste</button>
          <button className="btn btn-ghost" onClick={refetch}><RefreshCw size={14} /></button>
          <button className="btn btn-ghost" onClick={handleDetecterRetards}><AlertTriangle size={14} /> Retards</button>
          {isResponsable() && (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input type="number" value={jours} onChange={e => setJours(parseInt(e.target.value))} min="7" max="365" style={{ width: 64, padding: '6px 8px', fontSize: 13 }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>j</span>
              <button className="btn btn-primary" onClick={handleGenerer} disabled={generating}>
                <Zap size={14} /> {generating ? 'Génération...' : 'Générer'}
              </button>
            </div>
          )}
        </>} />

      {/* Alerts */}
      {late.length > 0 && (
        <div className="alert alert-danger" style={{ marginBottom: 16 }}>
          <AlertTriangle size={16} />
          <span><strong>{late.length} intervention{late.length > 1 ? 's' : ''} en retard</strong> — action requise</span>
        </div>
      )}

      {loading && <Spinner />}
      {error && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && view === 'calendar' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* Calendar */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Nav */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <button className="btn btn-ghost" style={{ padding: '6px 10px' }} onClick={prevMonth}><ChevronLeft size={16} /></button>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                {MONTHS_FR[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </h3>
              <button className="btn btn-ghost" style={{ padding: '6px 10px' }} onClick={nextMonth}><ChevronRight size={16} /></button>
            </div>

            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--border)' }}>
              {DAYS_FR.map(d => (
                <div key={d} style={{ textAlign: 'center', padding: '10px 0', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: 0.5 }}>{d}</div>
              ))}
            </div>

            {/* Days grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
              {calendarDays.map((day, idx) => {
                const key = day.date.toDateString();
                const evts = interventionsByDate[key] || [];
                const isToday = key === today.toDateString();
                const isSelected = selectedDay && key === selectedDay.toDateString();
                const isWeekend = day.date.getDay() === 0 || day.date.getDay() === 6;
                return (
                  <div key={idx} onClick={() => evts.length > 0 ? setSelectedDay(day.date) : null}
                    style={{
                      minHeight: 80, padding: 8, borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
                      background: isSelected ? 'var(--accent)22' : isToday ? 'rgba(79,124,255,0.06)' : isWeekend ? 'var(--bg-tertiary)' : 'transparent',
                      cursor: evts.length > 0 ? 'pointer' : 'default', transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => { if (evts.length > 0) e.currentTarget.style.background = 'var(--bg-hover)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = isSelected ? 'var(--accent)22' : isToday ? 'rgba(79,124,255,0.06)' : isWeekend ? 'var(--bg-tertiary)' : 'transparent'; }}>
                    <div style={{ fontSize: 13, fontWeight: isToday ? 700 : 400, color: !day.current ? 'var(--text-muted)' : isToday ? 'var(--accent)' : 'var(--text-primary)', marginBottom: 5,
                      width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isToday ? 'var(--accent)22' : 'transparent' }}>
                      {day.date.getDate()}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {evts.slice(0, 3).map((e, i) => (
                        <div key={i} style={{ fontSize: 10, padding: '2px 4px', borderRadius: 3, background: STATUT_COLORS[e.statut] + '22', color: STATUT_COLORS[e.statut], overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {fmtTime(e.datePlanifiee)} {e.machineNom}
                        </div>
                      ))}
                      {evts.length > 3 && <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>+{evts.length - 3} autre{evts.length - 3 > 1 ? 's' : ''}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Selected day detail */}
            {selectedDay && (
              <div className="card">
                <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600 }}>
                  {selectedDay.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h4>
                {selectedInterventions.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Aucune intervention</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {selectedInterventions.map(i => (
                      <div key={i.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-tertiary)', borderLeft: `3px solid ${STATUT_COLORS[i.statut]}` }}>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{i.machineNom}</div>
                        {i.typeOperation && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{i.typeOperation.replace(/_/g, ' ')}</div>}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{fmtTime(i.datePlanifiee)}</span>
                          <StatusBadge statut={i.statut} />
                        </div>
                        {i.technicienNom && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>👤 {i.technicienNom}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Upcoming */}
            <div className="card">
              <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600 }}>À venir (14 jours) <span className="badge badge-accent" style={{ fontSize: 11 }}>{upcoming.length}</span></h4>
              {upcoming.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Aucune intervention planifiée</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
                  {upcoming.map(i => (
                    <div key={i.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}
                      onClick={() => setSelectedDay(new Date(i.datePlanifiee))}>
                      <EventDot statut={i.statut} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 600 }}>{i.machineNom}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{fmtDate(i.datePlanifiee)} {fmtTime(i.datePlanifiee)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Légende */}
            <div className="card">
              <h4 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600 }}>Légende</h4>
              {Object.entries(STATUT_COLORS).map(([s, c]) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: c, flexShrink: 0 }} />
                  <span style={{ fontSize: 12 }}><StatusBadge statut={s} /></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* List view */}
      {!loading && view === 'list' && (
        <div>
          {(interventions || []).length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Aucune intervention planifiée</div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Machine</th>
                    <th>Date planifiée</th>
                    <th>Technicien</th>
                    <th>Statut</th>
                    <th>Observations</th>
                  </tr>
                </thead>
                <tbody>
                  {(interventions || []).sort((a, b) => new Date(a.datePlanifiee) - new Date(b.datePlanifiee)).map(i => (
                    <tr key={i.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{i.machineNom}</div>
                        {i.typeOperation && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{i.typeOperation.replace(/_/g, ' ')}</div>}
                      </td>
                      <td style={{ fontSize: 13 }}>{fmtDate(i.datePlanifiee)} {fmtTime(i.datePlanifiee)}</td>
                      <td style={{ fontSize: 13 }}>{i.technicienNom || '—'}</td>
                      <td><StatusBadge statut={i.statut} /></td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.observations || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
