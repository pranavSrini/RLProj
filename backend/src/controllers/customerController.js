const db = require('../config/db');
const {
  validateCustomerCreate,
  validateCustomerUpdate,
  normalizePhone,
} = require('../validators/schemas');

const VALID_SORT_COLUMNS = ['first_name', 'last_name', 'email', 'phone', 'created_at'];

/**
 * GET /api/customers - List customers with pagination, search, and filters.
 */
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
    const sortCol = VALID_SORT_COLUMNS.includes(sortBy) ? sortBy : 'created_at';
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

/**
 * GET /api/customers/:id - Fetch a single customer with addresses.
 */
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

/**
 * POST /api/customers - Create a new customer.
 */
const createCustomer = async (req, res, next) => {
  try {
    const validation = validateCustomerCreate(req.body);
    if (validation) {
      return res.status(400).json({ error: validation.error });
    }

    const { first_name, last_name, email, phone } = req.body;
    const phoneNormalized = normalizePhone(phone);

    const [existingEmail] = await db.query('SELECT id FROM customers WHERE email = ?', [email.trim()]);
    if (existingEmail.length) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const [existingPhone] = await db.query('SELECT id FROM customers WHERE phone = ?', [phoneNormalized]);
    if (existingPhone.length) {
      return res.status(409).json({ error: 'Phone number already exists' });
    }

    const [result] = await db.query(
      'INSERT INTO customers (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)',
      [first_name.trim(), last_name.trim(), email.trim(), phoneNormalized]
    );

    const [newCustomer] = await db.query('SELECT * FROM customers WHERE id = ?', [result.insertId]);
    res.status(201).json(newCustomer[0]);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/customers/:id - Update an existing customer.
 */
const updateCustomer = async (req, res, next) => {
  try {
    const validation = validateCustomerUpdate(req.body);
    if (validation) {
      return res.status(400).json({ error: validation.error });
    }

    const { first_name, last_name, email, phone } = req.body;
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const updates = [];
    const params = [];

    if (first_name !== undefined) {
      updates.push('first_name = ?');
      params.push(first_name.trim());
    }
    if (last_name !== undefined) {
      updates.push('last_name = ?');
      params.push(last_name.trim());
    }
    if (email !== undefined) {
      const [dupEmail] = await db.query('SELECT id FROM customers WHERE email = ? AND id != ?', [email.trim(), id]);
      if (dupEmail.length) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      updates.push('email = ?');
      params.push(email.trim());
    }
    if (phone !== undefined) {
      const phoneNormalized = normalizePhone(phone);
      const [dupPhone] = await db.query('SELECT id FROM customers WHERE phone = ? AND id != ?', [phoneNormalized, id]);
      if (dupPhone.length) {
        return res.status(409).json({ error: 'Phone number already exists' });
      }
      updates.push('phone = ?');
      params.push(phoneNormalized);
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

/**
 * DELETE /api/customers/:id - Delete a customer and their addresses.
 */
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
