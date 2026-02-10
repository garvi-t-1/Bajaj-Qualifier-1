# BFHL REST API

A robust REST API implementation for the BFHL assessment with AI integration.

## Features
- ✅ Strict API response structure
- ✅ Correct HTTP status codes
- ✅ Robust input validation
- ✅ Graceful error handling (no crashes)
- ✅ Security guardrails
- ✅ Public accessibility of APIs
- ✅ AI integration with Google Gemini

## API Endpoints

### POST /bfhl
Accepts exactly one of: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`

**Request Examples:**
```json
{"fibonacci": 7}
{"prime": [2,4,7,9,11]}
{"lcm": [12,18,24]}
{"hcf": [24,36,60]}
{"AI": "What is the capital city of Maharashtra?"}