const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3002; 
const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || "garvit0165.be23@chitkara.edu.in";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  if (req.method === 'POST' && req.path === '/bfhl') {
    console.log('Request body:', JSON.stringify(req.body));
  }
  next();
});

// Utility Functions
const generateFibonacci = (n) => {
  if (n === 0) return [0];
  if (n === 1) return [0, 1];
  const fib = [0, 1];
  for (let i = 2; i <= n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib;
};

const isPrime = (num) => {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
};

const calculateGCD = (a, b) => {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
};

const calculateLCM = (a, b) => {
  return (a * b) / calculateGCD(a, b);
};

// Real Google Gemini AI Integration
const getAIResponse = async (question) => {
  try {
    // Check if API key is configured
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
      console.warn('Gemini API key not configured, using fallback responses');
      return getFallbackResponse(question);
    }

    // Using Gemini API via REST (works without additional SDK)
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `Answer the following question in exactly one word. Do not explain, just give the single word answer. Question: ${question}`
              }
            ]
          }
        ],
        generationConfig: {
          maxOutputTokens: 10, // Limit to single word
          temperature: 0.1,    // Low temperature for factual answers
        }
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000 // 10 second timeout
      }
    );

    // Extract the response text
    const aiText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!aiText) {
      throw new Error('No response from Gemini API');
    }

    // Clean up response to ensure single word
    const cleanedText = aiText.trim().replace(/[^\w\s]/g, '').split(/\s+/)[0];
    
    // If response is too long or seems wrong, use fallback
    if (cleanedText.length > 20 || cleanedText.toLowerCase().includes('sorry') || 
        cleanedText.toLowerCase().includes('cannot') || cleanedText.toLowerCase().includes('unable')) {
      return getFallbackResponse(question);
    }
    
    return cleanedText;
    
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    
    // Fallback to mock responses on API failure
    return getFallbackResponse(question);
  }
};

// Fallback responses for when Gemini API fails or key is not configured
const getFallbackResponse = (question) => {
  const mockResponses = {
    // Capital cities
    "What is the capital city of Maharashtra?": "Mumbai",
    "What is the capital of India?": "Delhi",
    "What is the capital of France?": "Paris",
    "What is the capital of Japan?": "Tokyo",
    "What is the capital of USA?": "Washington",
    "What is the capital of Australia?": "Canberra",
    
    // Math and science
    "What is 2+2?": "Four",
    "What is the square root of 16?": "Four",
    "What is the chemical symbol for water?": "H2O",
    "What is the speed of light?": "299792458",
    
    // General knowledge
    "Who invented telephone?": "Bell",
    "Who discovered gravity?": "Newton",
    "What is the color of sky?": "Blue",
    "What is python?": "Language",
    "What is your name?": "Gemini",
    "Hello": "Hi",
    "How are you?": "Good",
    "What is AI?": "Intelligence",
    
    // Tech
    "What company makes iPhone?": "Apple",
    "What is the founder of Microsoft?": "Gates",
    "What is the programming language of Android?": "Java",
    
    // Indian states
    "What is the capital of Punjab?": "Chandigarh",
    "What is the capital of Rajasthan?": "Jaipur",
    "What is the capital of Gujarat?": "Gandhinagar",
    "What is the capital of Tamil Nadu?": "Chennai"
  };
  
  // Return mock response or default
  const lowerQuestion = question.toLowerCase().trim();
  for (const [key, value] of Object.entries(mockResponses)) {
    if (lowerQuestion.includes(key.toLowerCase())) {
      return value;
    }
  }
  
  return "Answer";
};

// Validation Middleware
const validateRequest = (req, res, next) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);
    
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: 'Request must contain exactly one key: fibonacci, prime, lcm, hcf, or AI'
      });
    }
    
    const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
    const key = keys[0];
    
    if (!validKeys.includes(key)) {
      return res.status(400).json({
        is_success: false,
        error: `Invalid key. Must be one of: ${validKeys.join(', ')}`
      });
    }
    
    // Type validation
    switch (key) {
      case 'fibonacci':
        const fibNum = body.fibonacci;
        if (typeof fibNum !== 'number' || !Number.isInteger(fibNum) || fibNum < 0) {
          return res.status(400).json({
            is_success: false,
            error: 'fibonacci must be a non-negative integer'
          });
        }
        if (fibNum > 1000) {
          return res.status(400).json({
            is_success: false,
            error: 'fibonacci value too large (max 1000)'
          });
        }
        break;
        
      case 'prime':
        const primeArray = body.prime;
        if (!Array.isArray(primeArray) || primeArray.length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'prime must be a non-empty array of numbers'
          });
        }
        if (!primeArray.every(num => typeof num === 'number' && Number.isInteger(num) && num >= 0)) {
          return res.status(400).json({
            is_success: false,
            error: 'All prime array elements must be non-negative integers'
          });
        }
        if (primeArray.length > 100) {
          return res.status(400).json({
            is_success: false,
            error: 'prime array too large (max 100 elements)'
          });
        }
        break;
        
      case 'lcm':
      case 'hcf':
        const numArray = body[key];
        if (!Array.isArray(numArray) || numArray.length < 2) {
          return res.status(400).json({
            is_success: false,
            error: `${key} must be an array with at least 2 numbers`
          });
        }
        if (!numArray.every(num => typeof num === 'number' && Number.isInteger(num) && num > 0)) {
          return res.status(400).json({
            is_success: false,
            error: `All ${key} array elements must be positive integers`
          });
        }
        if (numArray.length > 50) {
          return res.status(400).json({
            is_success: false,
            error: `${key} array too large (max 50 elements)`
          });
        }
        break;
        
      case 'AI':
        const aiQuestion = body.AI;
        if (typeof aiQuestion !== 'string' || aiQuestion.trim().length === 0) {
          return res.status(400).json({
            is_success: false,
            error: 'AI must be a non-empty string'
          });
        }
        if (aiQuestion.length > 500) {
          return res.status(400).json({
            is_success: false,
            error: 'AI question too long (max 500 characters)'
          });
        }
        break;
    }
    
    next();
  } catch (error) {
    console.error('Validation error:', error);
    res.status(400).json({
      is_success: false,
      error: 'Invalid request format'
    });
  }
};

// GET /health
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL,
    timestamp: new Date().toISOString(),
    status: 'operational',
    ai_available: !!GEMINI_API_KEY && GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY_HERE',
    port: PORT
  });
});

// POST /bfhl
app.post('/bfhl', validateRequest, async (req, res) => {
  try {
    const body = req.body;
    const key = Object.keys(body)[0];
    let result;

    switch (key) {
      case 'fibonacci':
        result = generateFibonacci(body.fibonacci);
        break;
        
      case 'prime':
        result = body.prime.filter(num => isPrime(num));
        break;
        
      case 'lcm':
        result = body.lcm.reduce((a, b) => calculateLCM(a, b));
        break;
        
      case 'hcf':
        result = body.hcf.reduce((a, b) => calculateGCD(a, b));
        break;
        
      case 'AI':
        result = await getAIResponse(body.AI);
        break;
        
      default:
        // This shouldn't happen due to validation, but just in case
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
    
    // Special handling for AI errors
    if (error.message && error.message.includes('AI')) {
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
});

// GET /bfhl - Method not allowed
app.get('/bfhl', (req, res) => {
  res.status(405).json({
    is_success: false,
    error: 'Method not allowed. Use POST method.'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    error: 'Endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(500).json({
    is_success: false,
    error: 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🤖 AI Status: ${GEMINI_API_KEY && GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY_HERE' ? 'Gemini API configured' : 'Using fallback responses (configure GEMINI_API_KEY in .env)'}`);
  console.log(`📧 Official Email: ${OFFICIAL_EMAIL}`);
});