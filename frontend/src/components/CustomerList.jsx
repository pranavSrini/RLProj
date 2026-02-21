import { useCustomerList } from '../hooks/useCustomerList';
import CustomerFilters from './CustomerFilters';
import CustomerTable from './CustomerTable';
import TableSkeleton from './TableSkeleton';
import Toast from './Toast';

export default function CustomerList() {
  const {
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
  } = useCustomerList();

  const hasActiveFilters = !!(filters.search || filters.city || filters.state || filters.pincode);

  return (
    <div className="customer-list">
      <Toast message={successMessage} onClose={() => setSuccessMessage('')} />
      <Toast message={error} variant="error" onClose={() => setError(null)} />
      <header className="page-header">
        <h1>Customers</h1>
        <button className="btn btn-primary" onClick={() => navigate('/customers/new')}>
          Add Customer
        </button>
      </header>

      <CustomerFilters
        filters={filters}
        onFilterChange={(updates) => setFilters((f) => ({ ...f, ...updates }))}
        onClear={clearFilters}
      />

      {error && (
        <div className="alert alert-error">
          {error}
          <button type="button" className="btn btn-sm btn-secondary retry-btn" onClick={() => fetchCustomers()}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={filters.limit} cols={5} />
      ) : (
        <CustomerTable
          data={data}
          sortIndicator={sortIndicator}
          onSort={handleSort}
          onPageChange={setPage}
          onRowClick={(id) => navigate(`/customers/${id}`)}
          hasActiveFilters={hasActiveFilters}
        />
      )}
    </div>
  );
}
