// ========================================
// CORS CONFIGURATION FOR YORAA BACKEND
// ========================================
// 
// Copy this configuration to your server.js, app.js, or index.js file
// Place it BEFORE your route definitions
//

const cors = require('cors');

// CORS Configuration for Production
const corsOptions = {
  // Allowed origins - your frontend domains
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',
      'https://www.yoraa.in',
      'http://localhost:5173',  // Development (Vite)
      'http://localhost:3000',  // Development (React/Node)
      'http://localhost:8080'   // Local testing
    ];
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  
  // Allow credentials (cookies, authorization headers, etc.)
  credentials: true,
  
  // Allowed HTTP methods
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  
  // Allowed request headers
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers'
  ],
  
  // Exposed response headers (optional)
  exposedHeaders: [
    'Content-Range',
    'X-Content-Range',
    'X-Total-Count'
  ],
  
  // Preflight cache duration (24 hours)
  maxAge: 86400,
  
  // Success status for preflight requests
  optionsSuccessStatus: 204
};

// Apply CORS middleware globally
app.use(cors(corsOptions));

// Explicitly handle preflight OPTIONS requests for all routes
app.options('*', cors(corsOptions));

// Optional: Log CORS requests for debugging
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    console.log(`📡 CORS request from: ${origin} to ${req.path}`);
  }
  next();
});

// ========================================
// EXAMPLE: Your existing routes should come AFTER this
// ========================================

// Authentication routes
app.post('/api/auth/login/firebase', async (req, res) => {
  // Your existing code...
});

// Categories routes
app.get('/api/categories', async (req, res) => {
  // Your existing code...
});

// Cart routes
app.get('/api/cart', async (req, res) => {
  // Your existing code...
});

// Wishlist routes
app.get('/api/wishlist', async (req, res) => {
  // Your existing code...
});

// ========================================
// INSTALLATION INSTRUCTIONS
// ========================================
//
// 1. SSH into your Contabo server:
//    ssh root@185.193.19.244
//
// 2. Navigate to your backend directory:
//    cd /path/to/your/backend
//
// 3. Install the cors package:
//    npm install cors
//
// 4. Copy the CORS configuration above to the TOP of your server file
//    (before your route definitions)
//
// 5. Restart your backend:
//    pm2 restart all
//    # or
//    sudo systemctl restart yoraa-backend
//
// 6. Test CORS is working:
//    curl -I -X OPTIONS https://api.yoraa.in.net/api/categories \
//      -H "Origin: https://yoraa.in" \
//      -H "Access-Control-Request-Method: GET"
//
//    You should see:
//    access-control-allow-origin: https://yoraa.in
//    access-control-allow-credentials: true
//
// ========================================
// TROUBLESHOOTING
// ========================================
//
// Issue: Still getting CORS errors
// Solution: 
//   - Make sure cors() is called BEFORE your routes
//   - Restart the backend completely
//   - Clear browser cache (Ctrl+Shift+Delete)
//   - Check PM2 logs: pm2 logs
//
// Issue: Preflight requests failing
// Solution:
//   - Make sure app.options('*', cors(corsOptions)) is present
//   - Don't require authentication for OPTIONS requests
//   - Check if Nginx/Apache is interfering
//
// Issue: "Not allowed by CORS" in logs
// Solution:
//   - Check if your frontend domain is in allowedOrigins array
//   - Verify the domain matches exactly (https vs http)
//
// ========================================
// VERIFICATION CHECKLIST
// ========================================
//
// ✓ npm install cors completed
// ✓ CORS config added to server file
// ✓ CORS middleware placed BEFORE routes
// ✓ app.options('*', cors()) is present
// ✓ Backend restarted
// ✓ curl test shows CORS headers
// ✓ Browser test shows no CORS errors
// ✓ Login with Firebase works
// ✓ API calls succeed from https://yoraa.in
//
// ========================================

module.exports = corsOptions; // Export if needed elsewhere
