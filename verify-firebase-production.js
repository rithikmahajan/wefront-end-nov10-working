#!/usr/bin/env node

/**
 * Firebase Production Verification Script
 * 
 * This script checks if your Firebase configuration is properly set up for production
 * Run with: node verify-firebase-production.js
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load production environment
const envPath = join(__dirname, '.env.production');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  console.error('❌ .env.production file not found!');
  process.exit(1);
}

console.log('\n🔍 Firebase Production Configuration Verification\n');
console.log('=' . repeat(60));

// Check required Firebase environment variables
const requiredVars = {
  'VITE_FIREBASE_API_KEY': process.env.VITE_FIREBASE_API_KEY,
  'VITE_FIREBASE_AUTH_DOMAIN': process.env.VITE_FIREBASE_AUTH_DOMAIN,
  'VITE_FIREBASE_PROJECT_ID': process.env.VITE_FIREBASE_PROJECT_ID,
  'VITE_FIREBASE_STORAGE_BUCKET': process.env.VITE_FIREBASE_STORAGE_BUCKET,
  'VITE_FIREBASE_MESSAGING_SENDER_ID': process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  'VITE_FIREBASE_APP_ID': process.env.VITE_FIREBASE_APP_ID,
  'VITE_API_URL': process.env.VITE_API_URL
};

let allValid = true;

console.log('\n📋 Environment Variables Check:\n');

for (const [key, value] of Object.entries(requiredVars)) {
  const status = value ? '✅' : '❌';
  const displayValue = value 
    ? (key.includes('KEY') || key.includes('ID') 
      ? value.substring(0, 20) + '...' 
      : value)
    : 'MISSING';
  
  console.log(`${status} ${key.padEnd(40)} ${displayValue}`);
  
  if (!value) allValid = false;
}

console.log('\n' + '='.repeat(60));

// Validate Firebase configuration
console.log('\n🔥 Firebase Configuration Validation:\n');

const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
const authDomain = process.env.VITE_FIREBASE_AUTH_DOMAIN;
const storageBucket = process.env.VITE_FIREBASE_STORAGE_BUCKET;
const appId = process.env.VITE_FIREBASE_APP_ID;
const apiUrl = process.env.VITE_API_URL;

// Check Project ID format
if (projectId && projectId === 'yoraa-android-ios') {
  console.log('✅ Project ID matches expected value');
} else {
  console.log('❌ Project ID mismatch or missing');
  allValid = false;
}

// Check Auth Domain format
if (authDomain && authDomain.endsWith('.firebaseapp.com')) {
  console.log('✅ Auth Domain format is correct');
} else {
  console.log('❌ Auth Domain format is incorrect');
  allValid = false;
}

// Check Storage Bucket format
if (storageBucket && storageBucket.endsWith('.firebasestorage.app')) {
  console.log('✅ Storage Bucket format is correct');
} else {
  console.log('❌ Storage Bucket format is incorrect');
  allValid = false;
}

// Check App ID format
if (appId && appId.includes(':') && appId.includes('web')) {
  console.log('✅ App ID format is correct');
} else {
  console.log('❌ App ID format is incorrect');
  allValid = false;
}

// Check API URL
if (apiUrl && apiUrl.includes('https://')) {
  console.log(`✅ API URL is using HTTPS: ${apiUrl}`);
} else {
  console.log(`⚠️  API URL should use HTTPS for production: ${apiUrl}`);
}

console.log('\n' + '='.repeat(60));

// Check for common issues
console.log('\n🔍 Common Issues Check:\n');

// Check if .env.production is properly set
if (process.env.VITE_ENV === 'production') {
  console.log('✅ Environment is set to production');
} else {
  console.log('⚠️  VITE_ENV is not set to "production"');
}

// Check if using correct backend URL
if (apiUrl && apiUrl.includes('localhost')) {
  console.log('❌ API URL is pointing to localhost (should be production URL)');
  allValid = false;
} else if (apiUrl && apiUrl.includes('api.yoraa.in.net')) {
  console.log('✅ API URL is pointing to production backend');
} else {
  console.log('⚠️  API URL format is unusual, please verify');
}

console.log('\n' + '='.repeat(60));

// Action items
console.log('\n📝 Action Items for Production:\n');

console.log('1. 🌐 Add Production Domain to Firebase Console:');
console.log('   → Go to: https://console.firebase.google.com/project/yoraa-android-ios/authentication/settings');
console.log('   → Add your production domain(s) to "Authorized domains"');
console.log('   → Example: yoraa.in.net, www.yoraa.in.net\n');

console.log('2. 🔐 Configure OAuth Providers:');
console.log('   → Google: Add authorized redirect URIs');
console.log('   → Apple: Configure Service ID and Return URLs');
console.log('   → Phone: Ensure reCAPTCHA is configured\n');

console.log('3. 🔒 Backend CORS Configuration:');
console.log('   → Verify CORS allows your production domain');
console.log('   → Test with: curl -H "Origin: https://yoraa.in.net" https://api.yoraa.in.net/api/health\n');

console.log('4. 🧪 Test Authentication Flow:');
console.log('   → Test Google Sign-In on production');
console.log('   → Test Apple Sign-In on production');
console.log('   → Test Phone Auth on production\n');

console.log('5. 📊 Monitor & Analytics:');
console.log('   → Set up error tracking (e.g., Sentry)');
console.log('   → Enable Firebase Analytics if needed');
console.log('   → Monitor auth success/failure rates\n');

console.log('=' . repeat(60));

// Final summary
console.log('\n📊 Verification Summary:\n');

if (allValid) {
  console.log('🎉 All checks passed! Your Firebase configuration looks good.');
  console.log('⚠️  Make sure to complete the action items above before deploying.\n');
  process.exit(0);
} else {
  console.log('❌ Some checks failed. Please fix the issues above before deploying.\n');
  process.exit(1);
}
