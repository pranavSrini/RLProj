import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Toast from './Toast';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = () => {
    setLoading(true);
    setError(null);
    api.getStats()
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <p className="loading">Loading...</p>;
  if (error) {
    return (
      <>
        <Toast message={error} variant="error" onClose={() => setError(null)} />
        <div className="alert alert-error">
          {error}
          <button type="button" className="btn btn-sm btn-secondary retry-btn" onClick={fetchStats}>
            Retry
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="dashboard-subtitle">Overview of your customer data</p>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{stats?.totalCustomers ?? 0}</span>
          <span className="stat-label">Total Customers</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats?.totalAddresses ?? 0}</span>
          <span className="stat-label">Total Addresses</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats?.customersWithOneAddress ?? 0}</span>
          <span className="stat-label">Only One Address</span>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/customers" className="btn btn-primary">
          View All Customers
        </Link>
        <Link to="/customers/new" className="btn btn-secondary">
          Add New Customer
        </Link>
        <Link to="/statistics" className="btn btn-secondary">
          View Statistics
        </Link>
      </div>
    </div>
  );
}
