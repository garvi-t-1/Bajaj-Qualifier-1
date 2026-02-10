const axios = require('axios');
const { 
  generateFibonacci, 
  getPrimesFromArray, 
  calculateArrayLCM, 
  calculateArrayHCF 
} = require('../utils/calculations');

const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || "john.doe@chitkara.edu.in";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// AI integration with Google Gemini
const getAIResponse = async (question) => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Answer this question in one word only: ${question}`
          }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    const aiText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!aiText) {
      throw new Error('No response from AI');
    }

    // Extract single word
    const singleWord = aiText.trim().split(/\s+/)[0].replace(/[^\w]/g, '');
    return singleWord;
  } catch (error) {
    console.error('AI Error:', error.message);
    throw new Error('Failed to get AI response');
  }
};

// POST /bfhl handler
const handleBfhlPost = async (req, res) => {
  try {
    const body = req.body;
    const key = Object.keys(body)[0];
    let result;

    switch (key) {
      case 'fibonacci':
        result = generateFibonacci(body.fibonacci);
        break;
        
      case 'prime':
        result = getPrimesFromArray(body.prime);
        break;
        
      case 'lcm':
        result = calculateArrayLCM(body.lcm);
        break;
        
      case 'hcf':
        result = calculateArrayHCF(body.hcf);
        break;
        
      case 'AI':
        result = await getAIResponse(body.AI);
        break;
        
      default:
        return res.status(400).json({
          is_success: false,
          error: 'Invalid operation'
        });
    }

    res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data: result
    });

  } catch (error) {
    console.error('POST /bfhl Error:', error);
    
    if (error.message.includes('AI') || error.message.includes('Gemini')) {
      return res.status(503).json({
        is_success: false,
        error: 'AI service temporarily unavailable'
      });
    }
    
    res.status(500).json({
      is_success: false,
      error: 'Internal server error'
    });
  }
};

// GET /health handler
const handleHealthGet = (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
    timestamp: new Date().toISOString(),
    status: 'operational'
  });
};

module.exports = {
  handleBfhlPost,
  handleHealthGet
};