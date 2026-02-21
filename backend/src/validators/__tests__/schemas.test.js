const {
  validateCustomerCreate,
  validateCustomerUpdate,
  validateAddressCreate,
  validateAddressUpdate,
  normalizePhone,
} = require('../schemas');

describe('validateCustomerCreate', () => {
  it('returns error when required fields are missing', () => {
    expect(validateCustomerCreate({})).toEqual({ error: 'First name, last name, email, and phone are required' });
    expect(validateCustomerCreate({ first_name: 'John' })).toEqual({ error: 'First name, last name, email, and phone are required' });
  });

  it('returns error for invalid name format', () => {
    expect(validateCustomerCreate({
      first_name: 'John123',
      last_name: 'Doe',
      email: 'john@example.com',
      phone: '1234567890',
    })).toEqual({ error: 'First name can only contain letters, spaces, hyphens, and apostrophes' });
  });

  it('returns error for invalid email', () => {
    expect(validateCustomerCreate({
      first_name: 'John',
      last_name: 'Doe',
      email: 'invalid',
      phone: '1234567890',
    })).toEqual({ error: 'Invalid email format' });
  });

  it('returns error for invalid phone', () => {
    expect(validateCustomerCreate({
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      phone: 'abc',
    })).toEqual({ error: 'Phone must contain only numbers (7–15 digits, optional + at start)' });
  });

  it('returns null for valid input', () => {
    expect(validateCustomerCreate({
      first_name: 'John',
      last_name: "O'Brien",
      email: 'john@example.com',
      phone: '+1234567890',
    })).toBeNull();
  });
});

describe('validateAddressCreate', () => {
  it('returns error when required fields are missing', () => {
    expect(validateAddressCreate({})).toEqual({ error: 'Street, city, state, and pincode are required' });
  });

  it('returns error for invalid pincode', () => {
    expect(validateAddressCreate({
      street: '123 Main St',
      city: 'Boston',
      state: 'MA',
      pincode: 'abc',
    })).toEqual({ error: 'Pincode/ZIP must be 4–10 digits (e.g. 12345 or 12345-6789)' });
  });

  it('returns null for valid input', () => {
    expect(validateAddressCreate({
      street: '123 Main St',
      city: 'Boston',
      state: 'MA',
      pincode: '02101',
    })).toBeNull();
  });
});

describe('normalizePhone', () => {
  it('strips spaces, dashes, parens', () => {
    expect(normalizePhone('1-234-567-8900')).toBe('12345678900');
    expect(normalizePhone('(123) 456-7890')).toBe('1234567890');
  });
});
