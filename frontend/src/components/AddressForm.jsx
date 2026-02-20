import { useState, useEffect } from 'react';

export default function AddressForm({ address, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'United States',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (address) {
      setForm({
        street: address.street || '',
        city: address.city || '',
        state: address.state || '',
        pincode: address.pincode || '',
        country: address.country || 'United States',
      });
    }
  }, [address]);

  const validate = () => {
    const next = {};
    if (!form.street?.trim()) next.street = 'Street is required';
    if (!form.city?.trim()) next.city = 'City is required';
    if (!form.state?.trim()) next.state = 'State is required';
    if (!form.pincode?.trim()) next.pincode = 'Pincode/ZIP is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      country: form.country?.trim() || 'United States',
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="street">Street</label>
        <input
          id="street"
          value={form.street}
          onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
          className={errors.street ? 'invalid' : ''}
        />
        {errors.street && <span className="error">{errors.street}</span>}
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="city">City</label>
          <input
            id="city"
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            className={errors.city ? 'invalid' : ''}
          />
          {errors.city && <span className="error">{errors.city}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="state">State</label>
          <input
            id="state"
            value={form.state}
            onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
            className={errors.state ? 'invalid' : ''}
          />
          {errors.state && <span className="error">{errors.state}</span>}
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="pincode">Pincode / ZIP</label>
          <input
            id="pincode"
            value={form.pincode}
            onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
            className={errors.pincode ? 'invalid' : ''}
          />
          {errors.pincode && <span className="error">{errors.pincode}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="country">Country</label>
          <input
            id="country"
            value={form.country}
            onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {address ? 'Save Address' : 'Add Address'}
        </button>
      </div>
    </form>
  );
}
