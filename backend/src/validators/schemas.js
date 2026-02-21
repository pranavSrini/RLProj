/**
 * Shared validation regexes and patterns.
 * Used by both customer and address validators to ensure consistency.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?\d{7,15}$/;
const NAME_REGEX = /^[a-zA-Z\s\-']+$/;
const STREET_REGEX = /^[a-zA-Z0-9\s.,#\-/]+$/;
const CITY_STATE_REGEX = /^[a-zA-Z\s\-'.]+$/;
const PINCODE_REGEX = /^\d{4,10}$|^\d{5}-\d{4}$/;

const PHONE_NORMALIZE = /[\s\-()]/g;

/**
 * Validates customer create payload.
 * @param {object} body - { first_name, last_name, email, phone }
 * @returns {{ error: string } | null} Validation error or null if valid
 */
function validateCustomerCreate(body) {
  const { first_name, last_name, email, phone } = body ?? {};

  if (!first_name?.trim() || !last_name?.trim() || !email?.trim() || !phone?.trim()) {
    return { error: 'First name, last name, email, and phone are required' };
  }

  if (!NAME_REGEX.test(first_name.trim())) {
    return { error: 'First name can only contain letters, spaces, hyphens, and apostrophes' };
  }
  if (!NAME_REGEX.test(last_name.trim())) {
    return { error: 'Last name can only contain letters, spaces, hyphens, and apostrophes' };
  }
  if (!EMAIL_REGEX.test(email)) {
    return { error: 'Invalid email format' };
  }
  const phoneNormalized = phone.replace(PHONE_NORMALIZE, '');
  if (!PHONE_REGEX.test(phoneNormalized)) {
    return { error: 'Phone must contain only numbers (7–15 digits, optional + at start)' };
  }

  return null;
}

/**
 * Validates customer update payload (partial).
 * @param {object} body - Partial { first_name?, last_name?, email?, phone? }
 * @returns {{ error: string } | null} Validation error or null if valid
 */
function validateCustomerUpdate(body) {
  if (!body || Object.keys(body).length === 0) {
    return { error: 'No valid fields to update' };
  }

  const { first_name, last_name, email, phone } = body;

  if (first_name !== undefined) {
    if (!first_name?.trim()) return { error: 'First name cannot be empty' };
    if (!NAME_REGEX.test(first_name.trim())) {
      return { error: 'First name can only contain letters, spaces, hyphens, and apostrophes' };
    }
  }
  if (last_name !== undefined) {
    if (!last_name?.trim()) return { error: 'Last name cannot be empty' };
    if (!NAME_REGEX.test(last_name.trim())) {
      return { error: 'Last name can only contain letters, spaces, hyphens, and apostrophes' };
    }
  }
  if (email !== undefined) {
    if (!email?.trim()) return { error: 'Email cannot be empty' };
    if (!EMAIL_REGEX.test(email)) return { error: 'Invalid email format' };
  }
  if (phone !== undefined) {
    if (!phone?.trim()) return { error: 'Phone cannot be empty' };
    const phoneNormalized = phone.replace(PHONE_NORMALIZE, '');
    if (!PHONE_REGEX.test(phoneNormalized)) {
      return { error: 'Phone must contain only numbers (7–15 digits, optional + at start)' };
    }
  }

  const hasAnyField = [first_name, last_name, email, phone].some((v) => v !== undefined);
  if (!hasAnyField) {
    return { error: 'No valid fields to update' };
  }

  return null;
}

/**
 * Validates address create payload.
 * @param {object} body - { street, city, state, pincode, country? }
 * @returns {{ error: string } | null} Validation error or null if valid
 */
function validateAddressCreate(body) {
  const { street, city, state, pincode } = body ?? {};

  if (!street?.trim() || !city?.trim() || !state?.trim() || !pincode?.trim()) {
    return { error: 'Street, city, state, and pincode are required' };
  }

  if (!STREET_REGEX.test(street.trim())) {
    return { error: 'Street can only contain letters, numbers, spaces, and .,#-/' };
  }
  if (!CITY_STATE_REGEX.test(city.trim())) {
    return { error: 'City can only contain letters, spaces, hyphens, and apostrophes' };
  }
  if (!CITY_STATE_REGEX.test(state.trim())) {
    return { error: 'State can only contain letters, spaces, hyphens, and apostrophes' };
  }
  if (!PINCODE_REGEX.test(pincode.trim())) {
    return { error: 'Pincode/ZIP must be 4–10 digits (e.g. 12345 or 12345-6789)' };
  }

  return null;
}

/**
 * Validates address update payload (partial).
 * @param {object} body - Partial { street?, city?, state?, pincode?, country? }
 * @returns {{ error: string } | null} Validation error or null if valid
 */
function validateAddressUpdate(body) {
  if (!body || Object.keys(body).length === 0) {
    return { error: 'No valid fields to update' };
  }

  const { street, city, state, pincode, country } = body;

  if (street !== undefined) {
    if (!street?.trim()) return { error: 'Street cannot be empty' };
    if (!STREET_REGEX.test(street.trim())) {
      return { error: 'Street can only contain letters, numbers, spaces, and .,#-/' };
    }
  }
  if (city !== undefined) {
    if (!city?.trim()) return { error: 'City cannot be empty' };
    if (!CITY_STATE_REGEX.test(city.trim())) {
      return { error: 'City can only contain letters, spaces, hyphens, and apostrophes' };
    }
  }
  if (state !== undefined) {
    if (!state?.trim()) return { error: 'State cannot be empty' };
    if (!CITY_STATE_REGEX.test(state.trim())) {
      return { error: 'State can only contain letters, spaces, hyphens, and apostrophes' };
    }
  }
  if (pincode !== undefined) {
    if (!pincode?.trim()) return { error: 'Pincode cannot be empty' };
    if (!PINCODE_REGEX.test(pincode.trim())) {
      return { error: 'Pincode/ZIP must be 4–10 digits (e.g. 12345 or 12345-6789)' };
    }
  }

  const hasAnyField = [street, city, state, pincode, country].some((v) => v !== undefined);
  if (!hasAnyField) {
    return { error: 'No valid fields to update' };
  }

  return null;
}

/**
 * Normalizes phone for storage (strips spaces, dashes, parens).
 * @param {string} phone
 * @returns {string}
 */
function normalizePhone(phone) {
  return String(phone ?? '').replace(PHONE_NORMALIZE, '');
}

module.exports = {
  validateCustomerCreate,
  validateCustomerUpdate,
  validateAddressCreate,
  validateAddressUpdate,
  normalizePhone,
};
