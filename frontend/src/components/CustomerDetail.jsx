import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import CustomerForm from './CustomerForm';
import AddressForm from './AddressForm';
import ConfirmDialog from './ConfirmDialog';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [addressForm, setAddressForm] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const isNew = id === 'new';

  const fetchCustomer = async () => {
    if (isNew) {
      setCustomer(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCustomer(id);
      setCustomer(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const handleSaveCustomer = async (data) => {
    setError(null);
    try {
      if (isNew) {
        const created = await api.createCustomer(data);
        navigate(`/customers/${created.id}`);
      } else {
        await api.updateCustomer(id, data);
        setCustomer((c) => ({ ...c, ...data }));
        setEditing(false);
        fetchCustomer();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCustomer = async () => {
    setError(null);
    try {
      await api.deleteCustomer(id);
      navigate('/customers');
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveAddress = async (data) => {
    setError(null);
    try {
      if (addressForm?.id) {
        await api.updateAddress(addressForm.id, data);
      } else {
        await api.createAddress(id, data);
      }
      setAddressForm(null);
      fetchCustomer();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteTarget?.addressId) return;
    setError(null);
    try {
      await api.deleteAddress(deleteTarget.addressId);
      setDeleteTarget(null);
      fetchCustomer();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="loading">Loading...</p>;

  if (isNew) {
    return (
      <div className="customer-detail">
        <header className="page-header">
          <button className="btn btn-text" onClick={() => navigate('/customers')}>
            ← Back
          </button>
          <h1>New Customer</h1>
        </header>
        {error && <div className="alert alert-error">{error}</div>}
        <CustomerForm onSubmit={handleSaveCustomer} onCancel={() => navigate('/customers')} />
      </div>
    );
  }

  if (!customer) return <p>Customer not found.</p>;

  return (
    <div className="customer-detail">
      <header className="page-header">
        <button className="btn btn-text" onClick={() => navigate('/customers')}>
          ← Back to List
        </button>
        <div className="header-actions">
          {!editing ? (
            <>
              <button className="btn btn-primary" onClick={() => setEditing(true)}>
                Edit
              </button>
              <button className="btn btn-danger" onClick={() => setDeleteTarget({ customerId: id })}>
                Delete
              </button>
            </>
          ) : null}
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {editing ? (
        <CustomerForm
          customer={customer}
          onSubmit={handleSaveCustomer}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <section className="profile-card">
          <h2>
            {customer.first_name} {customer.last_name}
            {customer.has_only_one_address === 1 && (
              <span className="badge" title="Only One Address">Only One Address</span>
            )}
          </h2>
          <dl>
            <dt>Email</dt>
            <dd>{customer.email}</dd>
            <dt>Phone</dt>
            <dd>{customer.phone}</dd>
          </dl>
        </section>
      )}

      <section className="addresses-section">
        <h3>Addresses</h3>
        {addressForm ? (
          <AddressForm
            address={addressForm?.id ? addressForm : null}
            onSubmit={handleSaveAddress}
            onCancel={() => setAddressForm(null)}
          />
        ) : (
          <>
            <button className="btn btn-primary" onClick={() => setAddressForm({})}>
              Add Address
            </button>
            <ul className="address-list">
              {customer.addresses?.map((a) => (
                <li key={a.id} className="address-card">
                  <div>
                    <p>{a.street}</p>
                    <p>{a.city}, {a.state} {a.pincode}</p>
                    <p>{a.country}</p>
                  </div>
                  <div className="address-actions">
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => setAddressForm(a)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => setDeleteTarget({ addressId: a.id })}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <ConfirmDialog
        isOpen={deleteTarget?.customerId}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? All associated addresses will be removed."
        onConfirm={handleDeleteCustomer}
        onCancel={() => setDeleteTarget(null)}
      />
      <ConfirmDialog
        isOpen={deleteTarget?.addressId}
        title="Delete Address"
        message="Are you sure you want to delete this address?"
        onConfirm={handleDeleteAddress}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
