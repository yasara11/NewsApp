 
const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// NewsAPI configuration
const NEWS_API_KEY = process.env.NEWS_API_KEY;
const NEWS_API_BASE_URL = 'https://newsapi.org/v2/everything';

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'News API Server is running',
    endpoints: {
      search: 'GET /api/news/search',
      health: 'GET /api/health'
    }
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// News search endpoint
app.get('/api/news/search', async (req, res) => {
  try {
    const { 
      keyword = '', 
      fromDate = '', 
      toDate = '', 
      sources = '', 
      language = 'en',
      page = 1,
      pageSize = 10
    } = req.query;

    // Validate API key
    if (!NEWS_API_KEY) {
      return res.status(500).json({ 
        error: 'Server configuration error: NEWS_API_KEY is missing' 
      });
    }

    // Build query parameters
    const params = {
      apiKey: NEWS_API_KEY,
      q: keyword,
      pageSize: Math.min(parseInt(pageSize), 50), // Max 50 per NewsAPI
      page: parseInt(page),
      language: language
    };

    // Add optional parameters
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    if (sources) params.sources = sources;

    // Make request to NewsAPI
    const response = await axios.get(NEWS_API_BASE_URL, { params });

    // Check if response is successful
    if (response.data.status === 'ok') {
      res.json({
        status: 'success',
        totalResults: response.data.totalResults,
        articles: response.data.articles,
        currentPage: parseInt(page),
        totalPages: Math.ceil(response.data.totalResults / params.pageSize)
      });
    } else {
      res.status(400).json({
        status: 'error',
        message: response.data.message || 'Failed to fetch news'
      });
    }
  } catch (error) {
    console.error('News API Error:', error.message);
    
    // Handle specific error cases
    if (error.response) {
      // NewsAPI returned an error
      res.status(error.response.status).json({
        status: 'error',
        message: error.response.data.message || 'News API error'
      });
    } else if (error.request) {
      // No response received
      res.status(503).json({
        status: 'error',
        message: 'Unable to connect to news service'
      });
    } else {
      // Other errors
      res.status(500).json({
        status: 'error',
        message: 'Internal server error'
      });
    }
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Make sure to set your NEWS_API_KEY in the .env file`);
});