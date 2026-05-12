import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, CheckCircle, Clock, Cpu, Users, Wrench, TrendingUp, RefreshCw, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { rapportsApi, planningApi } from '../api/services';
import { Spinner, ErrorAlert } from '../components/UI';

const COLORS = ['#4f7cff', '#2dd882', '#ffb347', '#4fc3f7', '#ff5f6e'];

function KpiCard({ icon, label, value, sub, color = 'var(--accent)', trend }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 22px' }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {React.cloneElement(icon, { size: 22, style: { color } })}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: trend === 'up' ? 'var(--success)' : trend === 'down' ? 'var(--danger)' : 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [genMsg, setGenMsg] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await rapportsApi.getDashboard();
      setData(d);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleGenerer = async () => {
    setGenerating(true);
    try {
      const res = await planningApi.generer(30);
      setGenMsg(res.message);
      setTimeout(() => { setGenMsg(''); load(); }, 3000);
    } catch (e) { setGenMsg('Erreur: ' + e.message); }
    finally { setGenerating(false); }
  };

  const handleDetecterRetards = async () => {
    try {
      await planningApi.detecterRetards();
      load();
    } catch (_) {}
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorAlert message={error} onRetry={load} />;
  if (!data) return null;

  // Build monthly chart from map
  const monthlyChart = data.interventionsParMois
    ? Object.entries(data.interventionsParMois).map(([mois, count]) => ({ mois, count })).slice(-7)
    : [];

  // Pie data for machine status
  const machineStatus = [
    { name: 'En service', value: Number(data.machinesEnService) || 0, color: '#2dd882' },
    { name: 'En maintenance', value: Number(data.machinesEnMaintenance) || 0, color: '#ffb347' },
    { name: 'Hors service', value: Number(data.machinesHorsService) || 0, color: '#ff5f6e' },
  ].filter(d => d.value > 0);

  const taux = data.tauxRealisationPlanning ? `${data.tauxRealisationPlanning.toFixed(1)}%` : '—';

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 700 }}>Tableau de bord</h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>Indicateurs clés de performance — maintenance préventive</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" onClick={load}><RefreshCw size={14} /> Actualiser</button>
          <button className="btn btn-ghost" onClick={handleDetecterRetards}><AlertTriangle size={14} /> Détecter retards</button>
          <button className="btn btn-primary" onClick={handleGenerer} disabled={generating}>
            <Zap size={14} /> {generating ? 'Génération...' : 'Générer planning (30j)'}
          </button>
        </div>
      </div>

      {genMsg && (
        <div className="alert alert-success" style={{ marginBottom: 20 }}>
          <CheckCircle size={16} /><span>{genMsg}</span>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <KpiCard icon={<Cpu />} label="Total machines" value={data.totalMachines || 0} color="var(--accent)" />
        <KpiCard icon={<CheckCircle />} label="Machines en service" value={data.machinesEnService || 0} color="var(--success)" />
        <KpiCard icon={<Activity />} label="Interventions totales" value={data.totalInterventions || 0} color="var(--info)" />
        <KpiCard icon={<AlertTriangle />} label="En retard" value={data.interventionsEnRetard || 0} color="var(--danger)"
          sub={data.interventionsEnRetard > 0 ? '⚠ Action requise' : '✓ Aucun retard'} trend={data.interventionsEnRetard > 0 ? 'down' : 'up'} />
      </div>

      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <KpiCard icon={<Clock />} label="Planifiées" value={data.interventionsPlanifiees || 0} color="var(--warning)" />
        <KpiCard icon={<Wrench />} label="En cours" value={data.interventionsEnCours || 0} color="var(--accent)" />
        <KpiCard icon={<CheckCircle />} label="Terminées" value={data.interventionsTerminees || 0} color="var(--success)" />
        <KpiCard icon={<TrendingUp />} label="Taux de réalisation" value={taux} color="var(--success)" />
      </div>

      {/* Charts */}
      <div className="grid grid-2" style={{ marginBottom: 24 }}>
        {/* Monthly bar */}
        <div className="card">
          <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600 }}>Interventions par mois</h3>
          {monthlyChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="mois" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="count" fill="var(--accent)" radius={[4, 4, 0, 0]} name="Interventions" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>Aucune donnée mensuelle disponible</div>
          )}
        </div>

        {/* Machine status pie */}
        <div className="card">
          <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600 }}>État du parc machines</h3>
          {machineStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={machineStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                  {machineStatus.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>Aucune machine enregistrée</div>
          )}
        </div>
      </div>

      {/* Points maintenance info */}
      <div className="grid grid-2">
        <div className="card">
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600 }}>Points de maintenance</h3>
          <div style={{ display: 'flex', gap: 24 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--accent)' }}>{data.pointsMaintenanceActifs || 0}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Actifs</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--danger)' }}>{data.pointsMaintenanceEnRetard || 0}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>En retard</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600 }}>Charge par technicien</h3>
          {data.tachesParTechnicien && Object.keys(data.tachesParTechnicien).length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(data.tachesParTechnicien).slice(0, 5).map(([nom, pct]) => (
                <div key={nom}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                    <span>{nom}</span><span style={{ color: 'var(--accent)' }}>{Number(pct).toFixed(0)}%</span>
                  </div>
                  <div style={{ background: 'var(--bg-tertiary)', borderRadius: 4, height: 6 }}>
                    <div style={{ background: 'var(--accent)', borderRadius: 4, height: '100%', width: `${Math.min(Number(pct), 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Aucune donnée disponible</div>
          )}
        </div>
      </div>
    </div>
  );
}
