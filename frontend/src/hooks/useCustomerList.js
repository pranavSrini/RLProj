import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';

const DEFAULT_FILTERS = {
  page: 1,
  limit: 10,
  sortBy: 'created_at',
  sortOrder: 'DESC',
  search: '',
  city: '',
  state: '',
  pincode: '',
};

/**
 * Hook for customer list page: pagination, filters, sorting, and fetch.
 */
export function useCustomerList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState({ data: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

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

  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessMessage(location.state.successMessage);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state?.successMessage]);

  useEffect(() => {
    const hasFilters = filters.search || filters.city || filters.state || filters.pincode;
    setFilters((f) => ({ ...f, page: 1 }));
    const timer = setTimeout(() => {
      if (hasFilters) fetchCustomers({ page: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search, filters.city, filters.state, filters.pincode]);

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    fetchCustomers(DEFAULT_FILTERS);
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

  const setPage = (page) => {
    setFilters((f) => ({ ...f, page }));
  };

  return {
    data,
    loading,
    error,
    successMessage,
    setSuccessMessage,
    setError,
    filters,
    setFilters,
    fetchCustomers,
    clearFilters,
    handleSort,
    sortIndicator,
    setPage,
    navigate,
  };
}
