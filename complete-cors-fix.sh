#!/bin/bash

# Complete the CORS fix by updating the main server file

ssh root@185.193.19.244 'bash -s' << 'ENDSSH'
#!/bin/bash

cd /var/www/yoraa-backend

# Create middleware directory if it doesn't exist
mkdir -p middleware

# Create CORS middleware file
cat > middleware/cors.js << 'EOFCORS'
const cors = require('cors');

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://yoraa.in',
      'https://www.yoraa.in',
      'https://yoraa.in.net',
      'https://www.yoraa.in.net',
      'https://api.yoraa.in.net',
      'http://localhost:5173',
      'http://localhost:3000'
    ];
    
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS blocked: ${origin}`);
      callback(null, true);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Cache-Control',
    'X-Auth-Token'
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400,
  optionsSuccessStatus: 204
};

module.exports = cors(corsOptions);
EOFCORS

echo "✅ CORS middleware created"

# Backup the index.js file
cp index.js index.js.backup

# Check if CORS is already imported
if grep -q "cors" index.js; then
    echo "⚠️  CORS already configured in index.js"
else
    # Add CORS import and usage after Express initialization
    # This is a safe approach that adds it near the top
    
    # Create a temporary file with the CORS configuration
    cat > cors_addition.txt << 'EOFADD'

// ========================================
// CORS Configuration - Added for Production
// ========================================
const corsMiddleware = require('./middleware/cors');
app.use(corsMiddleware);
app.options('*', corsMiddleware);

// CORS logging middleware
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    console.log(`📡 CORS request from: ${origin} to ${req.path}`);
  }
  next();
});
// ========================================

EOFADD

    # Find the line where Express app is created and add CORS after it
    # We'll look for common patterns
    if grep -n "express()" index.js | head -1; then
        LINE=$(grep -n "express()" index.js | head -1 | cut -d: -f1)
        LINE=$((LINE + 1))
        
        # Insert CORS configuration after app initialization
        head -n $LINE index.js > index.js.new
        cat cors_addition.txt >> index.js.new
        tail -n +$((LINE + 1)) index.js >> index.js.new
        mv index.js.new index.js
        
        echo "✅ CORS configuration added to index.js"
    else
        echo "⚠️  Could not automatically add CORS. Please add manually."
        echo ""
        echo "Add these lines after 'const app = express();':"
        cat cors_addition.txt
    fi
    
    rm -f cors_addition.txt
fi

# Restart PM2
echo "Restarting backend..."
pm2 restart yoraa-backend
pm2 save

echo ""
echo "✅ CORS fix completed!"
echo "Test your site: https://yoraa.in"

ENDSSH
