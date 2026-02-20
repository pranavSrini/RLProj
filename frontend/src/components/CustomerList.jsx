import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function CustomerList() {
  const navigate = useNavigate();
  const [data, setData] = useState({ data: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    sortBy: 'created_at',
    sortOrder: 'DESC',
    search: '',
    city: '',
    state: '',
    pincode: '',
  });

  const fetchCustomers = async (override = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...filters, ...override };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.getCustomers(params);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [filters.page, filters.limit, filters.sortBy, filters.sortOrder]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, page: 1 }));
    fetchCustomers({ page: 1 });
  };

  const clearFilters = () => {
    const cleared = {
      page: 1,
      limit: 10,
      sortBy: 'created_at',
      sortOrder: 'DESC',
      search: '',
      city: '',
      state: '',
      pincode: '',
    };
    setFilters(cleared);
    fetchCustomers(cleared);
  };

  const handleSort = (col) => {
    setFilters((f) => ({
      ...f,
      sortBy: col,
      sortOrder: f.sortBy === col && f.sortOrder === 'ASC' ? 'DESC' : 'ASC',
      page: 1,
    }));
  };

  const sortIndicator = (col) =>
    filters.sortBy === col ? (filters.sortOrder === 'ASC' ? ' ↑' : ' ↓') : '';

  return (
    <div className="customer-list">
      <header className="page-header">
        <h1>Customers</h1>
        <button className="btn btn-primary" onClick={() => navigate('/customers/new')}>
          Add Customer
        </button>
      </header>

      <form className="filters" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search by name, email, or phone"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          className="search-input"
        />
        <input
          type="text"
          placeholder="City"
          value={filters.city}
          onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
        />
        <input
          type="text"
          placeholder="State"
          value={filters.state}
          onChange={(e) => setFilters((f) => ({ ...f, state: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Pincode"
          value={filters.pincode}
          onChange={(e) => setFilters((f) => ({ ...f, pincode: e.target.value }))}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        <button type="button" className="btn btn-secondary" onClick={clearFilters}>
          Clear Filters
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <p className="loading">Loading...</p>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th><button type="button" onClick={() => handleSort('first_name')}>Name{sortIndicator('first_name')}</button></th>
                  <th><button type="button" onClick={() => handleSort('email')}>Email{sortIndicator('email')}</button></th>
                  <th><button type="button" onClick={() => handleSort('phone')}>Phone{sortIndicator('phone')}</button></th>
                  <th>Addresses</th>
                  <th><button type="button" onClick={() => handleSort('created_at')}>Created{sortIndicator('created_at')}</button></th>
                </tr>
              </thead>
              <tbody>
                {data.data?.map((c) => (
                  <tr key={c.id} onClick={() => navigate(`/customers/${c.id}`)} className="clickable">
                    <td>
                      {c.first_name} {c.last_name}
                      {c.has_only_one_address === 1 && (
                        <span className="badge" title="Only One Address">1 addr</span>
                      )}
                    </td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>{c.address_count ?? 0}</td>
                    <td>{new Date(c.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              disabled={data.pagination?.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
            >
              Previous
            </button>
            <span>
              Page {data.pagination?.page ?? 1} of {data.pagination?.totalPages ?? 1}
            </span>
            <button
              disabled={data.pagination?.page >= data.pagination?.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
