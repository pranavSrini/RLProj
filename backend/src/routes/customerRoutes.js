const express = require('express');
const customerController = require('../controllers/customerController');
const addressController = require('../controllers/addressController');

const router = express.Router();

router.get('/', customerController.getAllCustomers);
router.get('/:id', customerController.getCustomerById);
router.post('/', customerController.createCustomer);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', customerController.deleteCustomer);
router.post('/:customerId/addresses', addressController.createAddress);

module.exports = router;
