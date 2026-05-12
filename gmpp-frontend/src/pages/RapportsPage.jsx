import React, { useState } from 'react';
import { Download, RefreshCw, FileText, BarChart2, TrendingUp, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';
import { rapportsApi, interventionsApi } from '../api/services';
import { useAsync, useToast } from '../hooks';
import { ErrorAlert, Spinner, PageHeader, ToastContainer } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#4f7cff', '#2dd882', '#ffb347', '#4fc3f7', '#ff5f6e', '#c084fc'];

function KpiCard({ label, value, sub, color, icon }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '24px 16px' }}>
      <div style={{ fontSize: 36, fontWeight: 700, color, marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function exportCSV(data, filename) {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(row => Object.values(row).map(v => `"${v ?? ''}"`).join(','));
  const csv = [headers, ...rows].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportHTML(data, title) {
  const rows = data.map(row => '<tr>' + Object.values(row).map(v => `<td>${v ?? ''}</td>`).join('') + '</tr>').join('');
  const headers = '<tr>' + Object.keys(data[0] || {}).map(k => `<th>${k}</th>`).join('') + '</tr>';
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
  <style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#4f7cff;color:#fff}tr:nth-child(even){background:#f9f9f9}h1{color:#1a1a2e}</style>
  </head><body><h1>${title}</h1><p>Généré le ${new Date().toLocaleString('fr-FR')}</p><table>${headers}${rows}</table></body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = title.replace(/\s+/g, '_') + '.html'; a.click();
  URL.revokeObjectURL(url);
}

export default function RapportsPage() {
  const { isChef } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('dashboard');

  const { data: dashboard, loading, error, refetch } = useAsync(() => rapportsApi.getDashboard(), []);
  const { data: interventions } = useAsync(() => interventionsApi.getAll(), []);

  if (loading) return <Spinner />;
  if (error) return <ErrorAlert message={error} onRetry={refetch} />;

  // Derived stats from interventions
  const allInts = interventions || [];
  const terminees = allInts.filter(i => i.statut === 'TERMINEE');
  const byMachine = {};
  allInts.forEach(i => {
    if (!byMachine[i.machineNom]) byMachine[i.machineNom] = { machine: i.machineNom, total: 0, terminees: 0, retards: 0 };
    byMachine[i.machineNom].total++;
    if (i.statut === 'TERMINEE') byMachine[i.machineNom].terminees++;
    if (i.statut === 'EN_RETARD') byMachine[i.machineNom].retards++;
  });
  const machineStats = Object.values(byMachine);

  const byTech = {};
  allInts.forEach(i => {
    if (!i.technicienNom) return;
    if (!byTech[i.technicienNom]) byTech[i.technicienNom] = { nom: i.technicienNom, total: 0, terminees: 0, dureeTotal: 0 };
    byTech[i.technicienNom].total++;
    if (i.statut === 'TERMINEE') { byTech[i.technicienNom].terminees++; byTech[i.technicienNom].dureeTotal += (i.dureeEffectiveMinutes || 0); }
  });
  const techStats = Object.values(byTech).map(t => ({ ...t, duree_moy: t.terminees > 0 ? Math.round(t.dureeTotal / t.terminees) : 0 }));

  const byStatut = [
    { name: 'Planifiées', value: (dashboard?.interventionsPlanifiees || 0), color: '#4f7cff' },
    { name: 'En cours', value: (dashboard?.interventionsEnCours || 0), color: '#ffb347' },
    { name: 'Terminées', value: (dashboard?.interventionsTerminees || 0), color: '#2dd882' },
    { name: 'En retard', value: (dashboard?.interventionsEnRetard || 0), color: '#ff5f6e' },
  ].filter(d => d.value > 0);

  const monthlyData = dashboard?.interventionsParMois
    ? Object.entries(dashboard.interventionsParMois).map(([mois, count]) => ({ mois, count }))
    : [];

  const tabs = [
    { id: 'dashboard', label: 'KPIs', icon: <BarChart2 size={14} /> },
    { id: 'machines', label: 'Par machine', icon: <TrendingUp size={14} /> },
    { id: 'techniciens', label: 'Par technicien', icon: <FileText size={14} /> },
    { id: 'export', label: 'Exporter', icon: <Download size={14} /> },
  ];

  return (
    <div>
      <ToastContainer toasts={toast.toasts} />
      <PageHeader title="Rapports & Statistiques" subtitle="Indicateurs de performance et export de données"
        actions={<button className="btn btn-ghost" onClick={refetch}><RefreshCw size={14} /> Actualiser</button>} />

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: '8px 8px 0 0', border: '1px solid transparent', fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
              background: tab === t.id ? 'var(--bg-primary)' : 'transparent',
              borderColor: tab === t.id ? 'var(--border)' : 'transparent',
              borderBottom: tab === t.id ? '1px solid var(--bg-primary)' : '1px solid transparent',
              color: tab === t.id ? 'var(--accent)' : 'var(--text-muted)',
              marginBottom: tab === t.id ? -1 : 0 }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div>
          <div className="grid grid-4" style={{ marginBottom: 24 }}>
            <KpiCard label="Total machines" value={dashboard?.totalMachines || 0} color="var(--accent)" />
            <KpiCard label="Interventions totales" value={dashboard?.totalInterventions || 0} color="var(--info)" />
            <KpiCard label="Taux de réalisation" value={dashboard?.tauxRealisationPlanning ? `${dashboard.tauxRealisationPlanning.toFixed(1)}%` : '—'} color="var(--success)" sub="Objectif : 95%" />
            <KpiCard label="En retard" value={dashboard?.interventionsEnRetard || 0} color="var(--danger)" sub={dashboard?.interventionsEnRetard > 0 ? '⚠ Action requise' : '✓ OK'} />
          </div>

          <div className="grid grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600 }}>Interventions par mois</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="mois" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} name="Interventions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600 }}>Répartition par statut</h3>
              {byStatut.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={byStatut} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                      {byStatut.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8 }} />
                    <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Aucune donnée</div>}
            </div>
          </div>
        </div>
      )}

      {tab === 'machines' && (
        <div>
          <div className="grid grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600 }}>Interventions par machine</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={machineStats} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis type="category" dataKey="machine" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={120} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  <Bar dataKey="total" fill="var(--accent)" radius={[0, 4, 4, 0]} name="Total" />
                  <Bar dataKey="terminees" fill="var(--success)" radius={[0, 4, 4, 0]} name="Terminées" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600 }}>Détail par machine</h3>
              <div className="table-container" style={{ boxShadow: 'none', borderRadius: 0 }}>
                <table className="table" style={{ fontSize: 13 }}>
                  <thead><tr><th>Machine</th><th>Total</th><th>Terminées</th><th>Retards</th></tr></thead>
                  <tbody>{machineStats.map(m => (
                    <tr key={m.machine}>
                      <td style={{ fontWeight: 500 }}>{m.machine}</td>
                      <td>{m.total}</td>
                      <td style={{ color: 'var(--success)' }}>{m.terminees}</td>
                      <td style={{ color: m.retards > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{m.retards}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'techniciens' && (
        <div>
          <div className="grid grid-2">
            <div className="card">
              <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600 }}>Performance techniciens</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={techStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="nom" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  <Bar dataKey="total" fill="var(--accent)" name="Total" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="terminees" fill="var(--success)" name="Terminées" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600 }}>Tableau de performances</h3>
              <div className="table-container" style={{ boxShadow: 'none', borderRadius: 0 }}>
                <table className="table" style={{ fontSize: 13 }}>
                  <thead><tr><th>Technicien</th><th>Total</th><th>Terminées</th><th>Durée moy.</th></tr></thead>
                  <tbody>{techStats.map(t => (
                    <tr key={t.nom}>
                      <td style={{ fontWeight: 500 }}>{t.nom}</td>
                      <td>{t.total}</td>
                      <td style={{ color: 'var(--success)' }}>{t.terminees}</td>
                      <td>{t.duree_moy > 0 ? `${t.duree_moy} min` : '—'}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'export' && (
        <div className="grid grid-2">
          {[
            { title: 'Interventions', desc: 'Historique complet de toutes les interventions', data: () => allInts.map(i => ({ id: i.id, machine: i.machineNom, type: i.typeOperation || '', technicien: i.technicienNom || '', date_planif: i.datePlanifiee ? new Date(i.datePlanifiee).toLocaleDateString('fr-FR') : '', statut: i.statut, etat: i.etatConstate || '', duree_min: i.dureeEffectiveMinutes || '', observations: i.observations || '' })), filename: 'interventions' },
            { title: 'Performances machines', desc: 'Statistiques d\'interventions par machine', data: () => machineStats, filename: 'machines' },
            { title: 'Performances techniciens', desc: 'Statistiques par technicien', data: () => techStats, filename: 'techniciens' },
          ].map(report => (
            <div key={report.title} className="card">
              <h4 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 600 }}>{report.title}</h4>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 20px' }}>{report.desc}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-ghost" onClick={() => exportCSV(report.data(), `gmpp_${report.filename}.csv`)}>
                  <Download size={13} /> CSV
                </button>
                <button className="btn btn-ghost" onClick={() => exportJSON(report.data(), `gmpp_${report.filename}.json`)}>
                  <Download size={13} /> JSON
                </button>
                <button className="btn btn-primary" onClick={() => exportHTML(report.data(), `GMPP — ${report.title}`)}>
                  <FileText size={13} /> HTML (imprimable)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
