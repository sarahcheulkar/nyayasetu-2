import { DollarSign, Clock, FileText, Download, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';

// Mock billing data
const recentInvoices = [
  { id: 'INV-2023-041', client: 'TechCorp India Ltd.', amount: '₹ 45,000', status: 'Paid', date: '2023-11-01' },
  { id: 'INV-2023-042', client: 'Amit Sharma', amount: '₹ 15,000', status: 'Pending', date: '2023-11-05' },
  { id: 'INV-2023-043', client: 'Priya Rao', amount: '₹ 22,500', status: 'Overdue', date: '2023-10-15' }
];

const unbilledTime = [
  { id: 1, client: 'Rajesh Kumar', task: 'Bail Application Drafting', hours: 3.5, rate: '₹ 3,000/hr', amount: '₹ 10,500', date: '2023-11-10' },
  { id: 2, client: 'Priya Rao', task: 'Client Consultation', hours: 1.0, rate: '₹ 2,500/hr', amount: '₹ 2,500', date: '2023-11-12' }
];

export default function TimeAndFees() {
  const { user } = useAuth();
  const { timeLogs } = useGlobalState();

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());

  const displayInvoices = isDemo ? recentInvoices : [];
  const displayUnbilled = isDemo ? unbilledTime : timeLogs.map((t, index) => ({
    id: t.id || index,
    client: t.case || 'Client',
    task: t.task || 'Legal Work',
    hours: t.hours || 0,
    rate: '₹ 3,000/hr',
    amount: `₹ ${(t.billing || 0).toLocaleString()}`,
    date: t.date || 'N/A'
  }));

  // Calculations for cards
  const totalUnbilled = displayUnbilled.reduce((a, t) => a + (parseFloat(String(t.amount || 0).replace(/[^0-9]/g, '')) || 0), 0);
  const totalPending = displayInvoices.filter(i => i.status !== 'Paid').reduce((a, t) => a + (parseFloat(String(t.amount || 0).replace(/[^0-9]/g, '')) || 0), 0);
  const totalBilled = displayInvoices.filter(i => i.status === 'Paid').reduce((a, t) => a + (parseFloat(String(t.amount || 0).replace(/[^0-9]/g, '')) || 0), 0);
  const totalHours = displayUnbilled.reduce((a, t) => a + (t.hours || 0), 0);

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-header-icon"><DollarSign size={28} /></div>
          <h1 className="page-title">Time & Fees</h1>
          <p className="page-subtitle">Track billable hours, manage invoices, and monitor your revenue.</p>
        </div>
        <button className="btn btn-primary">
          <Clock size={18} />
          Log Time
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 600 }}>Unbilled Revenue</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--teal-600)' }}>₹ {totalUnbilled.toLocaleString()}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={14} /> {totalHours} unbilled hours
          </div>
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 600 }}>Pending Payments</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger-color)' }}>₹ {totalPending.toLocaleString()}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <FileText size={14} /> {displayInvoices.filter(i => i.status !== 'Paid').length} outstanding invoices
          </div>
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 600 }}>Revenue (This Month)</div>
          <div style={{ fontSize: '2rem', fontWeight: 800 }}>₹ {(isDemo ? 45000 : totalBilled).toLocaleString()}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--primary-color)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <TrendingUp size={14} /> {isDemo ? '+12% from last month' : 'No changes'}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem' }}>Unbilled Time</h3>
            <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>Generate Invoices</button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {displayUnbilled.length === 0 ? (
              <div className="card text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>No unbilled time logs.</div>
            ) : (
              displayUnbilled.map(item => (
                <div key={item.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.task}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.client} • {item.date}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>{item.amount}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.hours}h @ {item.rate}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem' }}>Recent Invoices</h3>
            <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>View All</button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {displayInvoices.length === 0 ? (
              <div className="card text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>No recent invoices.</div>
            ) : (
              displayInvoices.map(inv => (
                <div key={inv.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{inv.client}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{inv.id} • {inv.date}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700 }}>{inv.amount}</div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: inv.status === 'Paid' ? 'var(--primary-color)' : inv.status === 'Overdue' ? 'var(--danger-color)' : 'var(--warning-color)' }}>{inv.status}</div>
                    </div>
                    <button className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                      <Download size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
