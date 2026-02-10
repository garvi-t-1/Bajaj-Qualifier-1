const express = require('express');
const router = express.Router();
const { validateBfhlRequest } = require('../middlewares/validation');
const { handleBfhlPost, handleHealthGet } = require('../controllers/bfhlController');

// POST /bfhl
router.post('/bfhl', validateBfhlRequest, handleBfhlPost);

// GET /health
router.get('/health', handleHealthGet);

// GET /bfhl (for testing - returns 405)
router.get('/bfhl', (req, res) => {
  res.status(405).json({
    is_success: false,
    error: 'Method not allowed. Use POST method.'
  });
});

module.exports = router;