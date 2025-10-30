/**
 * BACKEND IMPLEMENTATION EXAMPLE
 * Country Codes Endpoint for Phone Login
 * 
 * Add this to your backend routes (Express.js example)
 * File location: backend/routes/config.js or similar
 */

// Example Express.js route implementation
const express = require('express');
const router = express.Router();

/**
 * GET /api/config/country-codes
 * Returns list of countries with dial codes
 * No authentication required
 */
router.get('/country-codes', (req, res) => {
  try {
    const countryCodes = [
      // Top priority countries (most commonly used)
      { code: "IN", name: "India", dialCode: "+91", flag: "🇮🇳", priority: 1 },
      { code: "US", name: "United States", dialCode: "+1", flag: "🇺🇸", priority: 2 },
      { code: "GB", name: "United Kingdom", dialCode: "+44", flag: "🇬🇧", priority: 3 },
      { code: "AE", name: "United Arab Emirates", dialCode: "+971", flag: "🇦🇪", priority: 4 },
      { code: "AU", name: "Australia", dialCode: "+61", flag: "🇦🇺", priority: 5 },
      { code: "CA", name: "Canada", dialCode: "+1", flag: "🇨🇦", priority: 6 },
      { code: "SG", name: "Singapore", dialCode: "+65", flag: "🇸🇬", priority: 7 },
      { code: "DE", name: "Germany", dialCode: "+49", flag: "🇩🇪", priority: 8 },
      { code: "FR", name: "France", dialCode: "+33", flag: "🇫🇷", priority: 9 },
      { code: "JP", name: "Japan", dialCode: "+81", flag: "🇯🇵", priority: 10 },
      
      // All other countries (alphabetically)
      { code: "AF", name: "Afghanistan", dialCode: "+93", flag: "🇦🇫", priority: 999 },
      { code: "AL", name: "Albania", dialCode: "+355", flag: "🇦🇱", priority: 999 },
      { code: "DZ", name: "Algeria", dialCode: "+213", flag: "🇩🇿", priority: 999 },
      { code: "AR", name: "Argentina", dialCode: "+54", flag: "🇦🇷", priority: 999 },
      { code: "AT", name: "Austria", dialCode: "+43", flag: "🇦🇹", priority: 999 },
      { code: "BH", name: "Bahrain", dialCode: "+973", flag: "🇧🇭", priority: 999 },
      { code: "BD", name: "Bangladesh", dialCode: "+880", flag: "🇧🇩", priority: 999 },
      { code: "BE", name: "Belgium", dialCode: "+32", flag: "🇧🇪", priority: 999 },
      { code: "BR", name: "Brazil", dialCode: "+55", flag: "🇧🇷", priority: 999 },
      { code: "BG", name: "Bulgaria", dialCode: "+359", flag: "🇧🇬", priority: 999 },
      { code: "CN", name: "China", dialCode: "+86", flag: "🇨🇳", priority: 999 },
      { code: "CZ", name: "Czech Republic", dialCode: "+420", flag: "🇨🇿", priority: 999 },
      { code: "DK", name: "Denmark", dialCode: "+45", flag: "🇩🇰", priority: 999 },
      { code: "EG", name: "Egypt", dialCode: "+20", flag: "🇪🇬", priority: 999 },
      { code: "FI", name: "Finland", dialCode: "+358", flag: "🇫🇮", priority: 999 },
      { code: "GR", name: "Greece", dialCode: "+30", flag: "🇬🇷", priority: 999 },
      { code: "HK", name: "Hong Kong", dialCode: "+852", flag: "🇭🇰", priority: 999 },
      { code: "HU", name: "Hungary", dialCode: "+36", flag: "🇭🇺", priority: 999 },
      { code: "IS", name: "Iceland", dialCode: "+354", flag: "🇮🇸", priority: 999 },
      { code: "ID", name: "Indonesia", dialCode: "+62", flag: "🇮🇩", priority: 999 },
      { code: "IR", name: "Iran", dialCode: "+98", flag: "🇮🇷", priority: 999 },
      { code: "IQ", name: "Iraq", dialCode: "+964", flag: "🇮🇶", priority: 999 },
      { code: "IE", name: "Ireland", dialCode: "+353", flag: "🇮🇪", priority: 999 },
      { code: "IL", name: "Israel", dialCode: "+972", flag: "🇮🇱", priority: 999 },
      { code: "IT", name: "Italy", dialCode: "+39", flag: "🇮🇹", priority: 999 },
      { code: "JO", name: "Jordan", dialCode: "+962", flag: "🇯🇴", priority: 999 },
      { code: "KW", name: "Kuwait", dialCode: "+965", flag: "🇰🇼", priority: 999 },
      { code: "LB", name: "Lebanon", dialCode: "+961", flag: "🇱🇧", priority: 999 },
      { code: "MY", name: "Malaysia", dialCode: "+60", flag: "🇲🇾", priority: 999 },
      { code: "MX", name: "Mexico", dialCode: "+52", flag: "🇲🇽", priority: 999 },
      { code: "NL", name: "Netherlands", dialCode: "+31", flag: "🇳🇱", priority: 999 },
      { code: "NZ", name: "New Zealand", dialCode: "+64", flag: "🇳🇿", priority: 999 },
      { code: "NO", name: "Norway", dialCode: "+47", flag: "🇳🇴", priority: 999 },
      { code: "OM", name: "Oman", dialCode: "+968", flag: "🇴🇲", priority: 999 },
      { code: "PK", name: "Pakistan", dialCode: "+92", flag: "🇵🇰", priority: 999 },
      { code: "PH", name: "Philippines", dialCode: "+63", flag: "🇵🇭", priority: 999 },
      { code: "PL", name: "Poland", dialCode: "+48", flag: "🇵🇱", priority: 999 },
      { code: "PT", name: "Portugal", dialCode: "+351", flag: "🇵🇹", priority: 999 },
      { code: "QA", name: "Qatar", dialCode: "+974", flag: "🇶🇦", priority: 999 },
      { code: "RO", name: "Romania", dialCode: "+40", flag: "🇷🇴", priority: 999 },
      { code: "RU", name: "Russia", dialCode: "+7", flag: "🇷🇺", priority: 999 },
      { code: "SA", name: "Saudi Arabia", dialCode: "+966", flag: "🇸🇦", priority: 999 },
      { code: "ZA", name: "South Africa", dialCode: "+27", flag: "🇿🇦", priority: 999 },
      { code: "KR", name: "South Korea", dialCode: "+82", flag: "🇰🇷", priority: 999 },
      { code: "ES", name: "Spain", dialCode: "+34", flag: "🇪🇸", priority: 999 },
      { code: "LK", name: "Sri Lanka", dialCode: "+94", flag: "🇱🇰", priority: 999 },
      { code: "SE", name: "Sweden", dialCode: "+46", flag: "🇸🇪", priority: 999 },
      { code: "CH", name: "Switzerland", dialCode: "+41", flag: "🇨🇭", priority: 999 },
      { code: "TW", name: "Taiwan", dialCode: "+886", flag: "🇹🇼", priority: 999 },
      { code: "TH", name: "Thailand", dialCode: "+66", flag: "🇹🇭", priority: 999 },
      { code: "TR", name: "Turkey", dialCode: "+90", flag: "🇹🇷", priority: 999 },
      { code: "UA", name: "Ukraine", dialCode: "+380", flag: "🇺🇦", priority: 999 },
      { code: "VN", name: "Vietnam", dialCode: "+84", flag: "🇻🇳", priority: 999 },
      
      // Add more countries as needed (200+ recommended for production)
    ];

    // Sort by priority first, then alphabetically by name
    const sortedCountries = countryCodes.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      return a.name.localeCompare(b.name);
    });

    res.status(200).json({
      success: true,
      data: sortedCountries
    });

  } catch (error) {
    console.error('Error fetching country codes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch country codes',
      error: error.message
    });
  }
});

module.exports = router;

/**
 * INTEGRATION STEPS:
 * 
 * 1. Add this router to your main app file:
 *    const configRoutes = require('./routes/config');
 *    app.use('/api/config', configRoutes);
 * 
 * 2. Ensure CORS is enabled for frontend access
 * 
 * 3. Test the endpoint:
 *    curl http://localhost:8001/api/config/country-codes
 * 
 * 4. Verify response structure matches frontend expectations
 * 
 * FOR PRODUCTION:
 * - Consider storing country data in a database or JSON file
 * - Add caching to improve performance
 * - Complete the list with all 200+ countries
 * - Add rate limiting if needed
 */
