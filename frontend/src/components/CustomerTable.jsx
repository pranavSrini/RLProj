/**
 * Customer table with pagination.
 */
export default function CustomerTable({
  data,
  sortIndicator,
  onSort,
  onPageChange,
  onRowClick,
  hasActiveFilters,
}) {
  const customers = data?.data ?? [];
  const isEmpty = !customers.length;

  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th><button type="button" onClick={() => onSort('first_name')}>Name{sortIndicator('first_name')}</button></th>
              <th><button type="button" onClick={() => onSort('email')}>Email{sortIndicator('email')}</button></th>
              <th><button type="button" onClick={() => onSort('phone')}>Phone{sortIndicator('phone')}</button></th>
              <th>Addresses</th>
              <th><button type="button" onClick={() => onSort('created_at')}>Created{sortIndicator('created_at')}</button></th>
            </tr>
          </thead>
          <tbody>
            {isEmpty ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  {hasActiveFilters
                    ? 'No customers match your search. Try different filters.'
                    : 'No customers yet. Add your first customer!'}
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} onClick={() => onRowClick(c.id)} className="clickable">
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {customers.length > 0 && (
        <div className="pagination">
          <button
            disabled={data.pagination?.page <= 1}
            onClick={() => onPageChange(data.pagination?.page - 1)}
          >
            Previous
          </button>
          <span>
            Page {data.pagination?.page ?? 1} of {data.pagination?.totalPages ?? 1}
          </span>
          <button
            disabled={data.pagination?.page >= data.pagination?.totalPages}
            onClick={() => onPageChange(data.pagination?.page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
