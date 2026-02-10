const validateBfhlRequest = (req, res, next) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);
    
    // Check if exactly one key is present
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: 'Request must contain exactly one of: fibonacci, prime, lcm, hcf, AI'
      });
    }
    
    const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
    const providedKey = keys[0];
    
    // Check if key is valid
    if (!validKeys.includes(providedKey)) {
      return res.status(400).json({
        is_success: false,
        error: `Invalid key. Must be one of: ${validKeys.join(', ')}`
      });
    }
    
    // Validate based on key type
    switch (providedKey) {
      case 'fibonacci':
        if (typeof body.fibonacci !== 'number' || !Number.isInteger(body.fibonacci) || body.fibonacci < 0) {
          return res.status(400).json({
            is_success: false,
            error: 'fibonacci must be a non-negative integer'
          });
        }
        if (body.fibonacci > 1000) {
          return res.status(400).json({
            is_success: false,
            error: 'fibonacci value too large (max 1000)'
          });
        }
        break;
        
      case 'prime':
        if (!Array.isArray(body.prime) || body.prime.length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'prime must be a non-empty array of numbers'
          });
        }
        if (!body.prime.every(num => typeof num === 'number' && Number.isInteger(num) && num >= 0)) {
          return res.status(400).json({
            is_success: false,
            error: 'All prime array elements must be non-negative integers'
          });
        }
        break;
        
      case 'lcm':
      case 'hcf':
        if (!Array.isArray(body[providedKey]) || body[providedKey].length < 2) {
          return res.status(400).json({
            is_success: false,
            error: `${providedKey} must be an array with at least 2 numbers`
          });
        }
        if (!body[providedKey].every(num => typeof num === 'number' && Number.isInteger(num) && num > 0)) {
          return res.status(400).json({
            is_success: false,
            error: `All ${providedKey} array elements must be positive integers`
          });
        }
        break;
        
      case 'AI':
        if (typeof body.AI !== 'string' || body.AI.trim().length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'AI must be a non-empty string'
          });
        }
        if (body.AI.length > 1000) {
          return res.status(400).json({
            is_success: false,
            error: 'AI question too long (max 1000 characters)'
          });
        }
        break;
    }
    
    next();
  } catch (error) {
    res.status(400).json({
      is_success: false,
      error: 'Invalid request format'
    });
  }
};

module.exports = { validateBfhlRequest };