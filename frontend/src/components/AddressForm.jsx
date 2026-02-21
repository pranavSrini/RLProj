import { useState, useEffect } from 'react';

export default function AddressForm({ address, onSubmit, onCancel, onClearError }) {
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

  const streetRegex = /^[a-zA-Z0-9\s.,#\-/]+$/;
  const cityStateRegex = /^[a-zA-Z\s\-'.]+$/;
  const pincodeRegex = /^\d{4,10}$|^\d{5}-\d{4}$/;

  const validate = () => {
    const next = {};
    const street = form.street?.trim();
    const city = form.city?.trim();
    const state = form.state?.trim();
    const pincode = form.pincode?.trim();
    if (!street) next.street = 'Street is required';
    else if (!streetRegex.test(street)) next.street = 'Street can only contain letters, numbers, spaces, and .,#-/';
    if (!city) next.city = 'City is required';
    else if (!cityStateRegex.test(city)) next.city = 'City can only contain letters, spaces, hyphens, and apostrophes';
    if (!state) next.state = 'State is required';
    else if (!cityStateRegex.test(state)) next.state = 'State can only contain letters, spaces, hyphens, and apostrophes';
    if (!pincode) next.pincode = 'Pincode/ZIP is required';
    else if (!pincodeRegex.test(pincode)) next.pincode = 'Pincode/ZIP must be 4–10 digits (e.g. 12345 or 12345-6789)';
    if (!form.country?.trim()) next.country = 'Country is required';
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
          onChange={(e) => { setForm((f) => ({ ...f, street: e.target.value })); onClearError?.(); }}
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
            onChange={(e) => { setForm((f) => ({ ...f, city: e.target.value })); onClearError?.(); }}
            className={errors.city ? 'invalid' : ''}
          />
          {errors.city && <span className="error">{errors.city}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="state">State</label>
          <input
            id="state"
            value={form.state}
            onChange={(e) => { setForm((f) => ({ ...f, state: e.target.value })); onClearError?.(); }}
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
            onChange={(e) => { setForm((f) => ({ ...f, pincode: e.target.value })); onClearError?.(); }}
            className={errors.pincode ? 'invalid' : ''}
          />
          {errors.pincode && <span className="error">{errors.pincode}</span>}
        </div>
        <div className="form-group">
          <label htmlFor="country">Country</label>
          <input
            id="country"
            value={form.country}
            onChange={(e) => { setForm((f) => ({ ...f, country: e.target.value })); onClearError?.(); }}
            className={errors.country ? 'invalid' : ''}
          />
          {errors.country && <span className="error">{errors.country}</span>}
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
