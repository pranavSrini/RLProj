const db = require('../config/db');

const createAddress = async (req, res, next) => {
  try {
    const { customerId } = req.params;
    const { street, city, state, pincode, country } = req.body;

    if (!street?.trim() || !city?.trim() || !state?.trim() || !pincode?.trim()) {
      return res.status(400).json({
        error: 'Street, city, state, and pincode are required',
      });
    }

    const [customer] = await db.query('SELECT id FROM customers WHERE id = ?', [customerId]);
    if (!customer.length) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const [result] = await db.query(
      'INSERT INTO addresses (customer_id, street, city, state, pincode, country) VALUES (?, ?, ?, ?, ?, ?)',
      [
        customerId,
        street.trim(),
        city.trim(),
        state.trim(),
        pincode.trim(),
        country?.trim() || 'United States',
      ]
    );

    const [newAddress] = await db.query('SELECT * FROM addresses WHERE id = ?', [result.insertId]);
    res.status(201).json(newAddress[0]);
  } catch (err) {
    next(err);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { street, city, state, pincode, country } = req.body;

    const [existing] = await db.query('SELECT * FROM addresses WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ error: 'Address not found' });
    }

    const updates = [];
    const params = [];

    if (street !== undefined) {
      if (!street?.trim()) {
        return res.status(400).json({ error: 'Street cannot be empty' });
      }
      updates.push('street = ?');
      params.push(street.trim());
    }
    if (city !== undefined) {
      if (!city?.trim()) {
        return res.status(400).json({ error: 'City cannot be empty' });
      }
      updates.push('city = ?');
      params.push(city.trim());
    }
    if (state !== undefined) {
      if (!state?.trim()) {
        return res.status(400).json({ error: 'State cannot be empty' });
      }
      updates.push('state = ?');
      params.push(state.trim());
    }
    if (pincode !== undefined) {
      if (!pincode?.trim()) {
        return res.status(400).json({ error: 'Pincode cannot be empty' });
      }
      updates.push('pincode = ?');
      params.push(pincode.trim());
    }
    if (country !== undefined) {
      updates.push('country = ?');
      params.push(country?.trim() || 'United States');
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    params.push(id);
    await db.query(`UPDATE addresses SET ${updates.join(', ')} WHERE id = ?`, params);

    const [updated] = await db.query('SELECT * FROM addresses WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM addresses WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ error: 'Address not found' });
    }

    await db.query('DELETE FROM addresses WHERE id = ?', [id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createAddress,
  updateAddress,
  deleteAddress,
};
