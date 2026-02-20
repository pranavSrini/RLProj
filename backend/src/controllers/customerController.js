const db = require('../config/db');

const getAllCustomers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'DESC',
      search,
      city,
      state,
      pincode,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const validSortColumns = ['first_name', 'last_name', 'email', 'phone', 'created_at'];
    const sortCol = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    let whereClause = '1=1';
    const params = [];

    if (search) {
      whereClause += ` AND (c.first_name LIKE ? OR c.last_name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (city || state || pincode) {
      whereClause += ` AND c.id IN (SELECT customer_id FROM addresses WHERE 1=1`;
      if (city) {
        whereClause += ` AND city = ?`;
        params.push(city);
      }
      if (state) {
        whereClause += ` AND state = ?`;
        params.push(state);
      }
      if (pincode) {
        whereClause += ` AND pincode = ?`;
        params.push(pincode);
      }
      whereClause += `)`;
    }

    const countSql = `SELECT COUNT(DISTINCT c.id) as total FROM customers c WHERE ${whereClause}`;
    const [countRows] = await db.query(countSql, params);
    const total = countRows[0].total;

    const dataParams = [...params, parseInt(limit), offset];
    const dataSql = `
      SELECT c.*, 
        COUNT(a.id) as address_count,
        (COUNT(a.id) = 1) as has_only_one_address
      FROM customers c
      LEFT JOIN addresses a ON c.id = a.customer_id
      WHERE ${whereClause}
      GROUP BY c.id
      ORDER BY c.${sortCol} ${order}
      LIMIT ? OFFSET ?
    `;
    const [customers] = await db.query(dataSql, dataParams);

    res.json({
      data: customers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getCustomerById = async (req, res, next) => {
  try {
    const [customers] = await db.query(
      `SELECT c.*, 
        COUNT(a.id) as address_count,
        (COUNT(a.id) = 1) as has_only_one_address
       FROM customers c
       LEFT JOIN addresses a ON c.id = a.customer_id
       WHERE c.id = ?
       GROUP BY c.id`,
      [req.params.id]
    );

    if (!customers.length) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const [addresses] = await db.query(
      'SELECT * FROM addresses WHERE customer_id = ? ORDER BY id',
      [req.params.id]
    );

    res.json({
      ...customers[0],
      addresses,
    });
  } catch (err) {
    next(err);
  }
};

const createCustomer = async (req, res, next) => {
  try {
    const { first_name, last_name, email, phone } = req.body;

    if (!first_name?.trim() || !last_name?.trim() || !email?.trim() || !phone?.trim()) {
      return res.status(400).json({
        error: 'First name, last name, email, and phone are required',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const [existingEmail] = await db.query('SELECT id FROM customers WHERE email = ?', [email]);
    if (existingEmail.length) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const [existingPhone] = await db.query('SELECT id FROM customers WHERE phone = ?', [phone]);
    if (existingPhone.length) {
      return res.status(409).json({ error: 'Phone number already exists' });
    }

    const [result] = await db.query(
      'INSERT INTO customers (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)',
      [first_name.trim(), last_name.trim(), email.trim(), phone.trim()]
    );

    const [newCustomer] = await db.query('SELECT * FROM customers WHERE id = ?', [result.insertId]);
    res.status(201).json(newCustomer[0]);
  } catch (err) {
    next(err);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const { first_name, last_name, email, phone } = req.body;
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const updates = [];
    const params = [];

    if (first_name !== undefined) {
      if (!first_name?.trim()) {
        return res.status(400).json({ error: 'First name cannot be empty' });
      }
      updates.push('first_name = ?');
      params.push(first_name.trim());
    }
    if (last_name !== undefined) {
      if (!last_name?.trim()) {
        return res.status(400).json({ error: 'Last name cannot be empty' });
      }
      updates.push('last_name = ?');
      params.push(last_name.trim());
    }
    if (email !== undefined) {
      if (!email?.trim()) {
        return res.status(400).json({ error: 'Email cannot be empty' });
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }
      const [dupEmail] = await db.query('SELECT id FROM customers WHERE email = ? AND id != ?', [email, id]);
      if (dupEmail.length) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      updates.push('email = ?');
      params.push(email.trim());
    }
    if (phone !== undefined) {
      if (!phone?.trim()) {
        return res.status(400).json({ error: 'Phone cannot be empty' });
      }
      const [dupPhone] = await db.query('SELECT id FROM customers WHERE phone = ? AND id != ?', [phone, id]);
      if (dupPhone.length) {
        return res.status(409).json({ error: 'Phone number already exists' });
      }
      updates.push('phone = ?');
      params.push(phone.trim());
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    params.push(id);
    await db.query(`UPDATE customers SET ${updates.join(', ')} WHERE id = ?`, params);

    const [updated] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
};

const deleteCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    await db.query('DELETE FROM customers WHERE id = ?', [id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
