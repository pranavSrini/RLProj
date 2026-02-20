const express = require('express');
const addressController = require('../controllers/addressController');

const router = express.Router();

router.put('/addresses/:id', addressController.updateAddress);
router.delete('/addresses/:id', addressController.deleteAddress);

module.exports = router;
