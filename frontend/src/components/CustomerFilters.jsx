/**
 * Filter inputs and controls for the customer list.
 */
export default function CustomerFilters({ filters, onFilterChange, onClear }) {
  return (
    <div className="filters">
      <input
        type="text"
        placeholder="Search by name, email, or phone"
        value={filters.search}
        onChange={(e) => onFilterChange({ search: e.target.value })}
        className="search-input"
      />
      <input
        type="text"
        placeholder="City"
        value={filters.city}
        onChange={(e) => onFilterChange({ city: e.target.value })}
      />
      <input
        type="text"
        placeholder="State"
        value={filters.state}
        onChange={(e) => onFilterChange({ state: e.target.value })}
      />
      <input
        type="text"
        placeholder="Pincode"
        value={filters.pincode}
        onChange={(e) => onFilterChange({ pincode: e.target.value })}
      />
      <select
        value={filters.limit}
        onChange={(e) => onFilterChange({ limit: parseInt(e.target.value), page: 1 })}
        className="page-size-select"
      >
        <option value={10}>10 per page</option>
        <option value={25}>25 per page</option>
        <option value={50}>50 per page</option>
      </select>
      <button type="button" className="btn btn-secondary" onClick={onClear}>
        Clear Filters
      </button>
    </div>
  );
}
