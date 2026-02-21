import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';

/**
 * Hook for customer detail page state and handlers.
 * Handles fetch, CRUD operations, and success/error toasts.
 */
export function useCustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryFn, setRetryFn] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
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
    setRetryFn(null);
    try {
      const res = await api.getCustomer(id);
      setCustomer(res);
    } catch (err) {
      setError(err.message);
      setRetryFn(() => fetchCustomer);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessMessage(location.state.successMessage);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state?.successMessage]);

  const handleSaveCustomer = async (data) => {
    setError(null);
    setRetryFn(null);
    try {
      if (isNew) {
        const created = await api.createCustomer(data);
        navigate(`/customers/${created.id}`, { state: { successMessage: 'Customer created successfully.' } });
      } else {
        await api.updateCustomer(id, data);
        setCustomer((c) => ({ ...c, ...data }));
        setEditing(false);
        setSuccessMessage('Customer updated successfully.');
        fetchCustomer();
      }
    } catch (err) {
      setError(err.message);
      setRetryFn(null);
    }
  };

  const handleDeleteCustomer = async () => {
    setError(null);
    setRetryFn(null);
    try {
      await api.deleteCustomer(id);
      setDeleteTarget(null);
      navigate('/customers', { state: { successMessage: 'Customer deleted.' } });
    } catch (err) {
      setError(err.message);
      setRetryFn(() => handleDeleteCustomer);
    }
  };

  const handleSaveAddress = async (data) => {
    setError(null);
    setRetryFn(null);
    try {
      if (addressForm?.id) {
        await api.updateAddress(addressForm.id, data);
        setSuccessMessage('Address updated successfully.');
      } else {
        await api.createAddress(id, data);
        setSuccessMessage('Address added successfully.');
      }
      setAddressForm(null);
      fetchCustomer();
    } catch (err) {
      setError(err.message);
      setRetryFn(null);
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteTarget?.addressId) return;
    setError(null);
    setRetryFn(null);
    try {
      await api.deleteAddress(deleteTarget.addressId);
      setSuccessMessage('Address deleted.');
      setDeleteTarget(null);
      fetchCustomer();
    } catch (err) {
      setError(err.message);
      setRetryFn(() => handleDeleteAddress);
    }
  };

  const clearError = () => {
    setError(null);
    setRetryFn(null);
  };

  return {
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
    fetchCustomer,
    handleSaveCustomer,
    handleDeleteCustomer,
    handleSaveAddress,
    handleDeleteAddress,
    clearError,
    setSuccessMessage,
    navigate,
  };
}
