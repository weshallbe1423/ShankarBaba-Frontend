import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../css/Auth.css';

const OTPVerification = ({ userData, onVerificationComplete }) => {
  const [formData, setFormData] = useState({
    emailOTP: '',
    mobileOTP: ''
  });
  const [loading, setLoading] = useState(false);
  const [verificationStep, setVerificationStep] = useState('both'); // 'both', 'email', 'mobile'
  const { verifyEmail, verifyMobile, resendOTP, error, clearError } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    clearError();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    clearError();

    try {
      // Verify email first
      if (formData.emailOTP) {
        await verifyEmail(userData.email, formData.emailOTP);
        console.log('Email verified successfully');
      }

      // Verify mobile next
      if (formData.mobileOTP) {
        await verifyMobile(userData.mobile, formData.mobileOTP);
        console.log('Mobile verified successfully');
      }

      alert('Verification completed successfully! You can now login.');
      onVerificationComplete();
    } catch (error) {
      console.error('Verification failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async (type) => {
    try {
      const identifier = type === 'email' ? userData.email : userData.mobile;
      await resendOTP(identifier);
      alert(`${type === 'email' ? 'Email' : 'Mobile'} OTP resent successfully! Check the console.`);
    } catch (error) {
      console.error('Failed to resend OTP:', error);
      alert(`Failed to resend OTP: ${error.error || error.message}`);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>✅ Verify Your Account</h2>
        <p className="verification-info">
          Please enter the OTPs sent to your email and mobile.
          <br />
          <small>Check the browser console for OTP values (development mode)</small>
        </p>

        <form onSubmit={handleVerify} className="auth-form">
          <div className="form-group">
            <label>Email OTP ({userData.email}):</label>
            <input
              type="text"
              name="emailOTP"
              value={formData.emailOTP}
              onChange={handleChange}
              placeholder="Enter email OTP"
              required
            />
            <button 
              type="button" 
              className="resend-otp-btn"
              onClick={() => handleResendOTP('email')}
            >
              Resend Email OTP
            </button>
          </div>

          <div className="form-group">
            <label>Mobile OTP ({userData.mobile}):</label>
            <input
              type="text"
              name="mobileOTP"
              value={formData.mobileOTP}
              onChange={handleChange}
              placeholder="Enter mobile OTP"
              required
            />
            <button 
              type="button" 
              className="resend-otp-btn"
              onClick={() => handleResendOTP('mobile')}
            >
              Resend Mobile OTP
            </button>
          </div>

          {error && (
            <div className="error-message">
              {typeof error === 'string' ? error : error.error || 'Verification failed'}
            </div>
          )}

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading || !formData.emailOTP || !formData.mobileOTP}
          >
            {loading ? 'Verifying...' : 'Verify Account'}
          </button>
        </form>

        <div className="auth-switch">
          <p>Want to try again? </p>
          <button 
            onClick={() => onVerificationComplete()} 
            className="switch-button"
          >
            Back to Register
          </button>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;