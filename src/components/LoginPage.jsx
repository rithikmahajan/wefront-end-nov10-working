/**
 * Login Page Component - Complete Example
 * Implements all authentication methods with the backend JWT system
 * Last Updated: October 19, 2025
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  loginWithEmail, 
  loginWithPhone, 
  signInWithGoogle, 
  signInWithApple,
  verifyOTP,
  resendOTP
} from '../services/authService';
import { isAuthenticated } from '../utils/auth';

const LoginPage = () => {
  const navigate = useNavigate();
  
  // Form states
  const [loginMethod, setLoginMethod] = useState('email'); // 'email', 'phone', 'otp'
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    password: '',
    otp: ''
  });
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showOTPInput, setShowOTPInput] = useState(false);

  // Check if already authenticated
  useState(() => {
    if (isAuthenticated()) {
      navigate('/dashboard');
    }
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  // Email + Password Login
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await loginWithEmail({
        email: formData.email,
        password: formData.password
      });

      setSuccess('Login successful!');
      console.log('✅ Logged in:', result.user);
      
      // Redirect to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);

    } catch (err) {
      console.error('❌ Login failed:', err);
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Phone + Password Login
  const handlePhoneLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await loginWithPhone({
        phone: formData.phone,
        password: formData.password
      });

      setSuccess('Login successful!');
      console.log('✅ Logged in:', result.user);
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);

    } catch (err) {
      console.error('❌ Login failed:', err);
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Request OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await resendOTP({ phone: formData.phone });
      setSuccess('OTP sent successfully! Check your phone.');
      setShowOTPInput(true);
    } catch (err) {
      console.error('❌ OTP request failed:', err);
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await verifyOTP({
        phone: formData.phone,
        otp: formData.otp
      });

      setSuccess('OTP verified! Logging in...');
      console.log('✅ Logged in:', result.user);
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);

    } catch (err) {
      console.error('❌ OTP verification failed:', err);
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Google Sign In
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await signInWithGoogle();
      setSuccess('Google sign-in successful!');
      console.log('✅ Logged in with Google:', result.user);
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);

    } catch (err) {
      console.error('❌ Google sign-in failed:', err);
      setError(err.message || 'Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Apple Sign In
  const handleAppleSignIn = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await signInWithApple();
      setSuccess('Apple sign-in successful!');
      console.log('✅ Logged in with Apple:', result.user);
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);

    } catch (err) {
      console.error('❌ Apple sign-in failed:', err);
      setError(err.message || 'Apple sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h1>Login to Yoraa</h1>

        {/* Error Message */}
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        {/* Login Method Selector */}
        <div className="login-method-selector">
          <button
            className={loginMethod === 'email' ? 'active' : ''}
            onClick={() => setLoginMethod('email')}
          >
            Email
          </button>
          <button
            className={loginMethod === 'phone' ? 'active' : ''}
            onClick={() => setLoginMethod('phone')}
          >
            Phone
          </button>
          <button
            className={loginMethod === 'otp' ? 'active' : ''}
            onClick={() => setLoginMethod('otp')}
          >
            OTP
          </button>
        </div>

        {/* Email Login Form */}
        {loginMethod === 'email' && (
          <form onSubmit={handleEmailLogin}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Logging in...' : 'Login with Email'}
            </button>
          </form>
        )}

        {/* Phone Login Form */}
        {loginMethod === 'phone' && (
          <form onSubmit={handlePhoneLogin}>
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="9876543210"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Logging in...' : 'Login with Phone'}
            </button>
          </form>
        )}

        {/* OTP Login Form */}
        {loginMethod === 'otp' && (
          <>
            {!showOTPInput ? (
              <form onSubmit={handleRequestOTP}>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    required
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP}>
                <div className="form-group">
                  <label htmlFor="otp">Enter OTP</label>
                  <input
                    type="text"
                    id="otp"
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    placeholder="Enter 4-digit OTP"
                    maxLength="4"
                    required
                  />
                </div>

                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>

                <button 
                  type="button" 
                  onClick={() => setShowOTPInput(false)}
                  className="btn-secondary"
                >
                  Change Number
                </button>
              </form>
            )}
          </>
        )}

        {/* Divider */}
        <div className="divider">
          <span>OR</span>
        </div>

        {/* Social Login Buttons */}
        <div className="social-login">
          <button 
            onClick={handleGoogleSignIn} 
            disabled={loading}
            className="btn-google"
          >
            <img src="/google-icon.svg" alt="Google" />
            Sign up with Google
          </button>

          <button 
            onClick={handleAppleSignIn} 
            disabled={loading}
            className="btn-apple"
          >
            <img src="/apple-icon.svg" alt="Apple" />
            Sign up with Apple
          </button>
        </div>

        {/* Links */}
        <div className="login-links">
          <a href="/forgot-password">Forgot Password?</a>
          <span>•</span>
          <a href="/signup">Don't have an account? Sign up</a>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 20px;
        }

        .login-container {
          background: white;
          border-radius: 12px;
          padding: 40px;
          max-width: 450px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        h1 {
          text-align: center;
          margin-bottom: 30px;
          color: #333;
        }

        .alert {
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .alert-error {
          background-color: #fee;
          color: #c33;
          border: 1px solid #fcc;
        }

        .alert-success {
          background-color: #efe;
          color: #3c3;
          border: 1px solid #cfc;
        }

        .login-method-selector {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .login-method-selector button {
          flex: 1;
          padding: 10px;
          border: 2px solid #ddd;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .login-method-selector button.active {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }

        .form-group {
          margin-bottom: 20px;
        }

        label {
          display: block;
          margin-bottom: 8px;
          color: #555;
          font-weight: 500;
        }

        input {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid #ddd;
          border-radius: 8px;
          font-size: 16px;
          transition: border-color 0.3s;
        }

        input:focus {
          outline: none;
          border-color: #667eea;
        }

        button[type="submit"],
        .btn-primary,
        .btn-secondary {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .btn-primary {
          background: #667eea;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #5568d3;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .btn-primary:disabled {
          background: #ccc;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: white;
          color: #667eea;
          border: 2px solid #667eea;
          margin-top: 10px;
        }

        .divider {
          text-align: center;
          margin: 30px 0;
          position: relative;
        }

        .divider::before,
        .divider::after {
          content: '';
          position: absolute;
          top: 50%;
          width: 40%;
          height: 1px;
          background: #ddd;
        }

        .divider::before {
          left: 0;
        }

        .divider::after {
          right: 0;
        }

        .divider span {
          background: white;
          padding: 0 15px;
          color: #999;
        }

        .social-login {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .btn-google,
        .btn-apple {
          width: 100%;
          padding: 12px;
          border: 1px solid #EEEEEE;
          background: #FAFAFA;
          border-radius: 8px;
          font-size: 12.8px;
          font-weight: 400;
          color: #616161;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s;
        }

        .btn-google:hover,
        .btn-apple:hover {
          background: #F5F5F5;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .btn-google img,
        .btn-apple img {
          width: 18px;
          height: 18px;
        }

        .login-links {
          text-align: center;
          margin-top: 30px;
          color: #666;
        }

        .login-links a {
          color: #667eea;
          text-decoration: none;
          font-weight: 500;
        }

        .login-links a:hover {
          text-decoration: underline;
        }

        .login-links span {
          margin: 0 10px;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
