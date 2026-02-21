import { useCustomerDetail } from '../hooks/useCustomerDetail';
import CustomerForm from './CustomerForm';
import CustomerProfile from './CustomerProfile';
import AddressList from './AddressList';
import ConfirmDialog from './ConfirmDialog';
import Toast from './Toast';
import TableSkeleton from './TableSkeleton';

export default function CustomerDetail() {
  const {
    id,
    isNew,
    customer,
    loading,
    error,
    retryFn,
    successMessage,
    editing,
    setEditing,
    addressForm,
    setAddressForm,
    deleteTarget,
    setDeleteTarget,
    handleSaveCustomer,
    handleDeleteCustomer,
    handleSaveAddress,
    handleDeleteAddress,
    clearError,
    setSuccessMessage,
    navigate,
  } = useCustomerDetail();

  if (loading && !isNew) return <TableSkeleton rows={3} cols={2} />;

  if (isNew) {
    return (
      <div className="customer-detail">
        <header className="page-header">
          <button className="btn btn-text" onClick={() => navigate('/customers')}>
            ← Back
          </button>
          <h1>New Customer</h1>
        </header>
        {error && (
          <div className="alert alert-error">
            {error}
            {retryFn && (
              <button type="button" className="btn btn-sm btn-secondary retry-btn" onClick={() => retryFn()}>
                Retry
              </button>
            )}
          </div>
        )}
        <CustomerForm
          onSubmit={handleSaveCustomer}
          onCancel={() => navigate('/customers')}
          onClearError={clearError}
        />
      </div>
    );
  }

  if (!customer) return <p className="empty-state">Customer not found.</p>;

  return (
    <>
      <Toast message={successMessage} onClose={() => setSuccessMessage('')} />
      <Toast message={error} variant="error" onClose={clearError} />
      <div className="customer-detail">
        <header className="page-header">
          <button className="btn btn-text" onClick={() => navigate('/customers')}>
            ← Back to List
          </button>
          <div className="header-actions">
            {!editing && (
              <>
                <button className="btn btn-primary" onClick={() => setEditing(true)}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => setDeleteTarget({ customerId: id })}>
                  Delete
                </button>
              </>
            )}
          </div>
        </header>

        {error && (
          <div className="alert alert-error">
            {error}
            {retryFn && (
              <button type="button" className="btn btn-sm btn-secondary retry-btn" onClick={() => retryFn()}>
                Retry
              </button>
            )}
          </div>
        )}

        {editing ? (
          <CustomerForm
            customer={customer}
            onSubmit={handleSaveCustomer}
            onCancel={() => setEditing(false)}
            onClearError={clearError}
          />
        ) : (
          <CustomerProfile customer={customer} />
        )}

        <section className="addresses-section">
          <h3>Addresses</h3>
          <AddressList
            customerId={id}
            addresses={customer.addresses}
            addressForm={addressForm}
            onAddAddress={() => setAddressForm({})}
            onEditAddress={(a) => setAddressForm(a)}
            onDeleteAddress={(addressId) => setDeleteTarget({ addressId })}
            onSaveAddress={handleSaveAddress}
            onCancelAddressForm={() => setAddressForm(null)}
            onClearError={clearError}
          />
        </section>

        <ConfirmDialog
          isOpen={!!deleteTarget?.customerId}
          title="Delete Customer"
          message="Are you sure you want to delete this customer? All associated addresses will be removed."
          onConfirm={handleDeleteCustomer}
          onCancel={() => setDeleteTarget(null)}
        />
        <ConfirmDialog
          isOpen={!!deleteTarget?.addressId}
          title="Delete Address"
          message="Are you sure you want to delete this address?"
          onConfirm={handleDeleteAddress}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </>
  );
}
