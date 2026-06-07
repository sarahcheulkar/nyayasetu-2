import { useState } from 'react';
import { Gavel, TrendingUp, Award, Clock, BarChart2, Users } from 'lucide-react';
import { Doughnut, Bar, Radar } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, RadialLinearScale, PointElement, LineElement } from 'chart.js';
import { judges } from '../data/courts';

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, RadialLinearScale, PointElement, LineElement);

const TEAL = '#0d9488';
const chartColors = ['#0d9488', '#14b8a6', '#5eead4', '#99f6e4', '#ef4444', '#fbbf24'];

export default function JudgeAnalyzer() {
  const [selected, setSelected] = useState(judges[0]);

  const verdictData = {
    labels: ['Acquittals', 'Convictions', 'Settlements/Dismissed'],
    datasets: [{
      data: [selected.acquittals, selected.convictions, selected.totalCases - selected.acquittals - selected.convictions],
      backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
      hoverOffset: 8,
      borderWidth: 0,
    }]
  };

  const bailData = {
    labels: ['Bail Granted', 'Bail Denied'],
    datasets: [{
      data: [selected.bailsGranted, selected.bailsDenied],
      backgroundColor: ['#0d9488', '#ef4444'],
      borderWidth: 0,
    }]
  };

  const winRate = Math.round(((selected.acquittals + (selected.totalCases - selected.acquittals - selected.convictions)) / selected.totalCases) * 100);
  const winRateData = {
    labels: ['Win Prob (Favorable)', 'Risk Prob (Conviction)'],
    datasets: [{
      data: [winRate, 100 - winRate],
      backgroundColor: ['#10b981', '#ef4444'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const radarData = {
    labels: ['Strictness', 'Experience', 'Case Speed', 'Bail Leniency', 'Constitutional Cases', 'Criminal Cases'],
    datasets: [{
      label: selected.name,
      data: [
        selected.strictness,
        Math.min(100, selected.experience * 5),
        Math.max(0, 100 - selected.avgCaseDuration * 5),
        100 - selected.strictness,
        selected.specialization.includes('Constitutional') ? 85 : 45,
        selected.specialization.includes('Criminal') ? 80 : 40,
      ],
      backgroundColor: 'rgba(13, 148, 136, 0.2)',
      borderColor: TEAL,
      pointBackgroundColor: TEAL,
    }]
  };

  const barData = {
    labels: judges.map(j => j.name.split(' ').pop()),
    datasets: [
      { label: 'Acquittals', data: judges.map(j => j.acquittals), backgroundColor: '#10b981', borderRadius: 4 },
      { label: 'Convictions', data: judges.map(j => j.convictions), backgroundColor: '#ef4444', borderRadius: 4 },
    ]
  };

  const durationBarData = {
    labels: judges.map(j => j.name.split(' ').pop()),
    datasets: [
      {
        label: 'Average Duration (Months)',
        data: judges.map(j => j.avgCaseDuration),
        backgroundColor: judges.map(j => j.id === selected.id ? '#fbbf24' : '#0d948840'),
        borderColor: judges.map(j => j.id === selected.id ? '#d97706' : '#0d9488'),
        borderWidth: 1.5,
        borderRadius: 4,
      }
    ]
  };

  const durationBarOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Avg Duration: ${context.parsed.y} months`
        }
      }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } }
    }
  };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Gavel size={28} /></div>
        <h1 className="page-title">Judge Decision Analyzer</h1>
        <p className="page-subtitle">AI-powered analytics on judicial decision patterns, bail grant rates, conviction statistics, and verdict trends across Supreme Court and High Court judges.</p>
      </div>

      <div className="alert alert-info mb-6">
        <p style={{ margin: 0, fontSize: '0.85rem' }}>📊 <strong>Data Notice:</strong> The system presents historical statistical trends and not definitive character assessments. Statistics shown are illustrative and based on publicly available judgment records. For official data, refer to National Judicial Data Grid (njdg.gov.in).</p>
      </div>

      <div className="grid-4 mb-6">
        {[
          { icon: Gavel, label: 'Total Cases', value: selected.totalCases.toLocaleString(), color: '#0d9488' },
          { icon: TrendingUp, label: 'Conviction Rate', value: `${Math.round(selected.convictions / selected.totalCases * 100)}%`, color: '#ef4444' },
          { icon: Award, label: 'Bail Grant Rate', value: `${selected.bailsGranted}%`, color: '#10b981' },
          { icon: Clock, label: 'Avg Case Duration', value: `${selected.avgCaseDuration} months`, color: '#f59e0b' },
        ].map((stat, i) => (
          <div key={i} className="stat-card" id={`judge-stat-${i}`}>
            <div className="stat-icon" style={{ background: `${stat.color}20` }}>
              <stat.icon size={20} color={stat.color} />
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-6">
        {/* Judge Selector */}
        <div className="card">
          <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={18} color={TEAL} /> Select Judge / Justice
          </h3>
          <div className="section-list" style={{ maxHeight: 350 }}>
            {judges.map(j => (
              <button key={j.id} id={`judge-${j.id}`}
                onClick={() => setSelected(j)}
                className="law-section-card"
                style={{ width: '100%', textAlign: 'left', background: selected.id === j.id ? 'var(--bg-overlay)' : undefined, borderLeft: selected.id === j.id ? '3px solid var(--teal-500)' : undefined }}>
                <div style={{ fontWeight: 700 }}>{j.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{j.court}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--teal-600)', marginTop: '0.25rem' }}>{j.specialization}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Radar Chart */}
        <div className="card">
          <h3 className="mb-4">Judicial Profile — {selected.name.replace(/^Hon'ble\s+/, '')}</h3>
          <div style={{ width: '100%', maxWidth: 320, margin: '0 auto' }}>
            <Radar data={radarData} options={{ scales: { r: { min: 0, max: 100, ticks: { display: false }, grid: { color: 'rgba(13, 148, 136, 0.15)' } } }, plugins: { legend: { display: false } } }} />
          </div>
          <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selected.court}</div>
            <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
              {selected.notableJudgments.slice(0, 2).map(nj => (
                <span key={nj} style={{ display: 'inline-block', background: 'var(--bg-overlay)', borderRadius: '0.375rem', padding: '0.15rem 0.5rem', margin: '0.2rem', fontSize: '0.7rem', color: 'var(--teal-600)', fontWeight: 500 }}>{nj}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-4 mb-6">
        <div className="card">
          <h4 className="mb-4" style={{ textAlign: 'center' }}>Verdict Distribution</h4>
          <Doughnut data={verdictData} options={{ plugins: { legend: { position: 'bottom', labels: { fontSize: 10 } } }, cutout: '65%' }} />
        </div>
        <div className="card">
          <h4 className="mb-4" style={{ textAlign: 'center' }}>Bail Grant Rate</h4>
          <Doughnut data={bailData} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '65%' }} />
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h4 className="mb-4" style={{ textAlign: 'center', alignSelf: 'flex-start' }}>Win Probability</h4>
          <div style={{ width: '100%', maxWidth: 140, position: 'relative', margin: '0 auto' }}>
            <Doughnut 
              data={winRateData} 
              options={{ 
                plugins: { 
                  legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 9 } } } 
                },
                cutout: '65%'
              }} 
            />
            <div style={{ position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981' }}>{winRate}%</span>
              <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>Favorable</div>
            </div>
          </div>
        </div>
        <div className="card">
          <h4 className="mb-4">Judge Info</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              ['Court', selected.court],
              ['Specialization', selected.specialization],
              ['Total Cases', selected.totalCases.toLocaleString()],
              ['Avg Duration', `${selected.avgCaseDuration} months`],
              ['Strictness Index', `${selected.strictness}/100`],
              ['Rating', `${'⭐'.repeat(Math.round(selected.rating))} ${selected.rating}`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{k}</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comparative Charts Section */}
      <div className="grid-2">
        {/* Comparative Verdicts */}
        <div className="card">
          <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart2 size={18} color={TEAL} /> Comparative Verdicts — All Judges
          </h3>
          <Bar data={barData} options={{ responsive: true, plugins: { legend: { position: 'top' } }, scales: { x: { stacked: false }, y: { beginAtZero: true } } }} />
        </div>

        {/* Average Case Duration */}
        <div className="card">
          <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} color="#fbbf24" /> Average Case Duration — All Judges
          </h3>
          <Bar data={durationBarData} options={durationBarOptions} />
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem', textAlign: 'center' }}>
            Highlighted bar shows selected judge (<strong>{selected.name.split(' ').pop()}</strong>: {selected.avgCaseDuration} months)
          </div>
        </div>
      </div>
    </div>
  );
}
