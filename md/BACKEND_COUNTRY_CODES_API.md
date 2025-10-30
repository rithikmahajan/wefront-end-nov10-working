# ⚠️ URGENT: Backend Country Codes Endpoint Required

## 🔴 Current Status
**Backend Server:** ✅ Running (http://localhost:8001)  
**Endpoint Status:** ❌ NOT IMPLEMENTED (Returns 404)  
**Impact:** Phone login dropdown is non-functional  
**Frontend:** ✅ Ready and waiting for backend

---

## 🧪 Quick Test (for backend team)

After implementing the endpoint, test it with:

```bash
# Test the endpoint
curl -X GET "http://localhost:8001/api/config/country-codes"

# Expected: 200 OK with JSON data
# Currently getting: 404 Not Found
```

**Current Error:**
```json
{
  "success": false,
  "message": "API endpoint not found: GET /api/config/country-codes",
  "data": null,
  "statusCode": 404
}
```

---

## 📍 Required Endpoint

### **GET /api/config/country-codes**

**Description:** Returns a list of country codes with their phone prefixes, flags, and other metadata for the phone number input dropdown.

**Authentication:** ❌ Not required (public endpoint - needed before login)  
**CORS:** ✅ Must be enabled

**Request:**
```http
GET /api/config/country-codes HTTP/1.1
Host: localhost:8001
```

**Response Status:** 200 OK

**Response Body:**
```json
{
  "success": true,
  "data": [
    {
      "code": "IN",
      "name": "India",
      "dialCode": "+91",
      "flag": "🇮🇳",
      "priority": 1
    },
    {
      "code": "US",
      "name": "United States",
      "dialCode": "+1",
      "flag": "🇺🇸",
      "priority": 2
    },
    {
      "code": "GB",
      "name": "United Kingdom",
      "dialCode": "+44",
      "flag": "🇬🇧",
      "priority": 3
    },
    {
      "code": "AE",
      "name": "United Arab Emirates",
      "dialCode": "+971",
      "flag": "🇦🇪",
      "priority": 4
    },
    {
      "code": "AU",
      "name": "Australia",
      "dialCode": "+61",
      "flag": "🇦🇺",
      "priority": 5
    },
    {
      "code": "CA",
      "name": "Canada",
      "dialCode": "+1",
      "flag": "🇨🇦",
      "priority": 6
    },
    {
      "code": "SG",
      "name": "Singapore",
      "dialCode": "+65",
      "flag": "🇸🇬",
      "priority": 7
    },
    {
      "code": "AF",
      "name": "Afghanistan",
      "dialCode": "+93",
      "flag": "🇦🇫",
      "priority": 999
    }
    // ... more countries (full list recommended: 200+ countries)
  ]
}
```

## Response Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `code` | string | Yes | ISO 3166-1 alpha-2 country code (e.g., "IN", "US") |
| `name` | string | Yes | Full country name (e.g., "India", "United States") |
| `dialCode` | string | Yes | International dialing code with + prefix (e.g., "+91", "+1") |
| `flag` | string | Optional | Unicode emoji flag or URL to flag image |
| `priority` | number | Optional | Display priority (lower numbers appear first in dropdown) |

## Error Responses

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Failed to fetch country codes",
  "error": "Internal server error"
}
```

## Implementation Notes

1. **No Authentication Required:** This endpoint should be publicly accessible as it's needed before user login
2. **Caching:** Consider implementing server-side caching as this data rarely changes
3. **Sorting:** Return countries sorted by `priority` first, then alphabetically by `name`
4. **Response Headers:** Add appropriate CORS headers to allow frontend access
5. **Data Source:** Can use a static JSON file or database table
6. **Recommended Countries:** Include at least 200+ countries for comprehensive coverage

## Priority Countries
The following countries should have priority (1-10) as they are likely to be most used:
- India (IN) - Priority 1
- United States (US) - Priority 2
- United Kingdom (GB) - Priority 3
- United Arab Emirates (AE) - Priority 4
- Australia (AU) - Priority 5
- Canada (CA) - Priority 6
- Singapore (SG) - Priority 7
- Germany (DE) - Priority 8
- France (FR) - Priority 9
- Japan (JP) - Priority 10

## Complete Country List Reference
For a complete list of countries with dial codes, please refer to:
- ISO 3166-1 alpha-2 country codes
- ITU-T E.164 international calling codes
- Common open-source country code libraries

## Testing

### cURL Example:
```bash
curl -X GET "http://localhost:8001/api/config/country-codes" \
  -H "Content-Type: application/json"
```

### Expected Frontend Usage:
The frontend will:
1. Call this endpoint when the login page loads
2. Parse the response and populate the country code dropdown
3. Show the flag emoji/icon next to the dial code
4. Default to India (+91) if available
5. Allow users to search/filter countries by name or code

## Current Error
**Status:** 404 Not Found
**URL:** `http://localhost:8001/api/config/country-codes`
**Impact:** Users cannot select their country code for phone login

## Action Required
Please implement this endpoint in the backend API to enable the phone number prefix dropdown functionality.

---

**Frontend Contact:** Rithik Mahajan
**Date Required:** ASAP
**Priority:** High
**Affected Feature:** Phone Login Flow
