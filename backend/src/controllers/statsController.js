const db = require('../config/db');

const getStats = async (req, res, next) => {
  try {
    const [[customerCount]] = await db.query('SELECT COUNT(*) as total FROM customers');
    const [[addressCount]] = await db.query('SELECT COUNT(*) as total FROM addresses');
    const [[oneAddressCount]] = await db.query(`
      SELECT COUNT(*) as total FROM (
        SELECT customer_id FROM addresses GROUP BY customer_id HAVING COUNT(*) = 1
      ) t
    `);

    const [byCity] = await db.query(`
      SELECT city, state, COUNT(DISTINCT customer_id) as count
      FROM addresses
      GROUP BY city, state
      ORDER BY count DESC
      LIMIT 10
    `);

    res.json({
      totalCustomers: customerCount.total,
      totalAddresses: addressCount.total,
      customersWithOneAddress: oneAddressCount.total,
      topCities: byCity,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
