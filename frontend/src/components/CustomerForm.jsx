import { useState, useEffect } from 'react';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CustomerForm({ customer, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (customer) {
      setForm({
        first_name: customer.first_name || '',
        last_name: customer.last_name || '',
        email: customer.email || '',
        phone: customer.phone || '',
      });
    }
  }, [customer]);

  const validate = () => {
    const next = {};
    if (!form.first_name?.trim()) next.first_name = 'First name is required';
    if (!form.last_name?.trim()) next.last_name = 'Last name is required';
    if (!form.email?.trim()) next.email = 'Email is required';
    else if (!emailRegex.test(form.email)) next.email = 'Invalid email format';
    if (!form.phone?.trim()) next.phone = 'Phone is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="first_name">First Name</label>
        <input
          id="first_name"
          value={form.first_name}
          onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
          className={errors.first_name ? 'invalid' : ''}
        />
        {errors.first_name && <span className="error">{errors.first_name}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="last_name">Last Name</label>
        <input
          id="last_name"
          value={form.last_name}
          onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
          className={errors.last_name ? 'invalid' : ''}
        />
        {errors.last_name && <span className="error">{errors.last_name}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className={errors.email ? 'invalid' : ''}
        />
        {errors.email && <span className="error">{errors.email}</span>}
      </div>
      <div className="form-group">
        <label htmlFor="phone">Phone</label>
        <input
          id="phone"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          className={errors.phone ? 'invalid' : ''}
        />
        {errors.phone && <span className="error">{errors.phone}</span>}
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {customer ? 'Save' : 'Add Customer'}
        </button>
      </div>
    </form>
  );
}
