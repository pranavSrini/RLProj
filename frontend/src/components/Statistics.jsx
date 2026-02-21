import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import Toast from './Toast';

export default function Statistics() {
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
    <div className="statistics">
      <header className="page-header">
        <h1>Statistics</h1>
        <Link to="/dashboard" className="btn btn-text">
          ← Back to Dashboard
        </Link>
      </header>

      <section className="stats-section">
        <h3>Summary</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{stats?.totalCustomers ?? 0}</span>
            <span className="stat-label">Customers</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats?.totalAddresses ?? 0}</span>
            <span className="stat-label">Addresses</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats?.customersWithOneAddress ?? 0}</span>
            <span className="stat-label">With Single Address</span>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <h3>Top Cities by Customer Count</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>City</th>
                <th>State</th>
                <th>Customers</th>
              </tr>
            </thead>
            <tbody>
              {stats?.topCities?.length ? (
                stats.topCities.map((row, i) => (
                  <tr key={i}>
                    <td>{row.city}</td>
                    <td>{row.state}</td>
                    <td>{row.count}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3}>No address data yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
