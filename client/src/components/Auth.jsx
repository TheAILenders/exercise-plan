import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Auth = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  // Forgot Password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotStep, setForgotStep] = useState('email'); // 'email', 'otp', 'newPassword'
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOTP, setForgotOTP] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Email Verification state
  const [showVerification, setShowVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [verificationOTP, setVerificationOTP] = useState('');
  const [pendingUserData, setPendingUserData] = useState(null);

  const formRef = useRef(null);
  const toggleRef = useRef(null);
  const errorRef = useRef(null);
  const forgotBoxRef = useRef(null);
  const verificationBoxRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Form entrance animation
      gsap.fromTo(formRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
      );

      // Toggle animation
      gsap.fromTo(toggleRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, delay: 0.3 }
      );
    }, formRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    // Animate form switch
    if (formRef.current) {
      gsap.fromTo(formRef.current,
        { opacity: 0, x: isLogin ? -20 : 20 },
        { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' }
      );
    }
  }, [isLogin]);

  useEffect(() => {
    if (error && errorRef.current) {
      gsap.fromTo(errorRef.current,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.3 }
      );
    }
  }, [error]);

  // Forgot Password slide animations
  useEffect(() => {
    if (showForgotPassword && forgotBoxRef.current) {
      gsap.fromTo(forgotBoxRef.current,
        { opacity: 0, x: forgotStep === 'email' ? 0 : 50 },
        { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }
      );
    }
  }, [showForgotPassword, forgotStep]);

  // Verification box animations
  useEffect(() => {
    if (showVerification && verificationBoxRef.current) {
      gsap.fromTo(verificationBoxRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
      );
    }
  }, [showVerification]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  // Forgot Password handlers
  const handleForgotPasswordRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post(`${API}/api/auth/forgot-password`, { email: forgotEmail });
      setForgotStep('otp');
      setSuccess('Verification code sent to your email!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post(`${API}/api/auth/verify-reset-otp`, { email: forgotEmail, otp: forgotOTP });
      setForgotStep('newPassword');
      setSuccess('Code verified! Please enter your new password.');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post(`${API}/api/auth/reset-password`, {
        email: forgotEmail,
        otp: forgotOTP,
        newPassword
      });
      setSuccess('Password reset successfully! Please login.');
      setTimeout(() => {
        setShowForgotPassword(false);
        setIsLogin(true);
        setForgotStep('email');
        setForgotEmail('');
        setForgotOTP('');
        setNewPassword('');
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setForgotStep('email');
    setForgotEmail('');
    setForgotOTP('');
    setNewPassword('');
    setError('');
    setSuccess('');
  };

  // Email Verification handlers
  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API}/api/auth/verify-email`, {
        email: verificationEmail,
        otp: verificationOTP
      });

      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setSuccess('Email verified successfully!');
      setShowVerification(false);
      setTimeout(() => {
        onAuthSuccess(user);
      }, 500);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    setError('');

    try {
      await axios.post(`${API}/api/auth/resend-otp`, { email: verificationEmail });
      setSuccess('Verification code resent to your email!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setLoading(false);
    }
  };

  const closeVerification = () => {
    setShowVerification(false);
    setVerificationEmail('');
    setVerificationOTP('');
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : { name: formData.name, email: formData.email, password: formData.password };

    try {
      const response = await axios.post(`${API}${endpoint}`, payload);
      const data = response.data;

      // Check if verification is required
      if (data.requiresVerification) {
        setVerificationEmail(data.email);
        setShowVerification(true);
        if (data.token) {
          // User was already logged in (re-verification)
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        setSuccess('Please enter the verification code sent to your email.');
        return;
      }

      const { token, user } = data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setSuccess(isLogin ? 'Welcome back!' : 'Account created successfully!');

      setTimeout(() => {
        onAuthSuccess(user);
      }, 500);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-linear-to-b from-transparent to-white/5" style={{ padding: "6rem 1rem" }}>
      <div className="max-w-md" style={{ marginLeft: "auto", marginRight: "auto" }}>
        <div className="text-center" style={{ marginBottom: "2.5rem" }}>
          <h2 className="text-4xl md:text-5xl font-bold" style={{ marginBottom: "1rem" }}>
            {isLogin ? 'Welcome Back' : 'Join FitnessGPT'}
          </h2>
          <p className="text-gray-400">
            {isLogin ? 'Sign in to access your plan' : 'Start your fitness journey today'}
          </p>
        </div>

        {/* Toggle */}
        <div ref={toggleRef} className="flex bg-white/5 border border-white/10" style={{ borderRadius: "9999px", padding: "0.25rem", marginBottom: "2rem" }}>
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 text-sm font-medium transition-colors ${
              isLogin ? 'bg-accent text-black' : 'text-gray-400 hover:text-white'
            }`}
            style={{ padding: "0.5rem 1rem", borderRadius: "9999px" }}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 text-sm cursor-pointer font-medium transition-colors ${
              !isLogin ? 'bg-accent text-black' : 'text-gray-400 hover:text-white'
            }`}
            style={{ padding: "0.5rem 1rem", borderRadius: "9999px" }}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <div ref={formRef} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl" style={{ padding: "2rem" }}>
          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                  style={{ padding: "0.75rem 1rem" }}
                  placeholder="Ahmed Khan"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                style={{ padding: "0.75rem 1rem" }}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                style={{ padding: "0.75rem 1rem" }}
                placeholder="••••••••"
                required
                minLength={6}
              />
              {isLogin && (
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-accent cursor-pointer hover:underline text-sm"
                  style={{ marginTop: "0.5rem" }}
                >
                  Forgot Password?
                </button>
              )}
            </div>

            {error && (
              <div ref={errorRef} className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg" style={{ padding: "0.75rem 1rem" }}>
                {error}
              </div>
            )}

            {success && (
              <div className="text-green-400 text-sm bg-green-400/10 border border-green-400/20 rounded-lg" style={{ padding: "0.75rem 1rem" }}>
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent cursor-pointer text-black font-semibold rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ padding: "0.75rem 1.5rem", marginTop: "1rem"}}
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm" style={{ marginTop: "1.5rem" }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-accent cursor-pointer hover:underline"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" style={{ padding: "1rem" }}>
          <div ref={forgotBoxRef} className="bg-linear-to-br from-gray-900 to-gray-800 border border-white/10 rounded-2xl w-full max-w-md" style={{ padding: "2rem", position: "relative" }}>
            <button
              onClick={closeForgotPassword}
              className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
              style={{ background: "none", border: "none", fontSize: "1.5rem", lineHeight: 1 }}
            >
              &times;
            </button>

            <h3 className="text-2xl font-bold text-white" style={{marginBottom: "1rem"}}>
              {forgotStep === 'email' && 'Reset Password'}
              {forgotStep === 'otp' && 'Enter Verification Code'}
              {forgotStep === 'newPassword' && 'New Password'}
            </h3>

            {/* Step indicators */}
            <div className="flex gap-2 " style={{marginBottom: "1.5rem"}}>
              <div className={`flex-1 h-1 rounded ${forgotStep === 'email' ? 'bg-accent' : 'bg-gray-600'}`}></div>
              <div className={`flex-1 h-1 rounded ${forgotStep === 'otp' ? 'bg-accent' : 'bg-gray-600'}`}></div>
              <div className={`flex-1 h-1 rounded ${forgotStep === 'newPassword' ? 'bg-accent' : 'bg-gray-600'}`}></div>
            </div>

            {/* Email Step */}
            {forgotStep === 'email' && (
              <form onSubmit={handleForgotPasswordRequest}>
                <p className="text-gray-400 text-sm" style={{marginBottom: "1rem"}}>Enter your email address and we'll send you a verification code.</p>
                <div style={{marginBottom: "1rem"}}>
                  <label className="block text-sm text-gray-400" style={{marginBottom: "0.5rem"}}>Email</label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                    style={{ padding: "0.75rem 1rem" }}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-accent text-black font-semibold rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ padding: "0.75rem 1.5rem" }}
                >
                  {loading ? 'Sending...' : 'Send Code'}
                </button>
              </form>
            )}

            {/* OTP Step */}
            {forgotStep === 'otp' && (
              <form onSubmit={handleForgotPasswordOTP}>
                <p className="text-gray-400 text-sm " style={{marginBottom: "1rem"}}>Enter the 6-digit code sent to {forgotEmail}</p>
                <div style={{marginBottom: "1rem"}}>
                  <label className="block text-sm text-gray-400" style={{marginBottom: "1rem"}}>Verification Code</label>
                  <input
                    type="text"
                    value={forgotOTP}
                    onChange={(e) => setForgotOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors text-center tracking-widest"
                    style={{ padding: "0.75rem 1rem", fontSize: "1.25rem" }}
                    placeholder="000000"
                    maxLength={6}
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-accent text-black font-semibold rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ padding: "0.75rem 1.5rem" }}
                >
                  {loading ? 'Verifying...' : 'Verify Code'}
                </button>
              </form>
            )}

            {/* New Password Step */}
            {forgotStep === 'newPassword' && (
              <form onSubmit={handlePasswordReset}>
                <p className="text-gray-400 text-sm " style={{marginBottom: "1rem"}}>Enter your new password below.</p>
                <div style={{marginBottom: "1rem"}}>
                  <label className="block text-sm text-gray-400" style={{marginBottom: "0.5rem"}}>New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                    style={{ padding: "0.75rem 1rem" }}
                    placeholder="••••••••"
                    minLength={6}
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-accent text-black font-semibold rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ padding: "0.75rem 1.5rem" }}
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}

            {error && (
              <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg" style={{ padding: "0.75rem 1rem", marginTop: "1rem"}}>
                {error}
              </div>
            )}

            {success && (
              <div className="text-green-400 text-sm bg-green-400/10 border border-green-400/20 rounded-lg" style={{ padding: "0.75rem 1rem", marginTop: "1rem"}}>
                {success}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Email Verification Modal */}
      {showVerification && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" style={{ padding: "1rem" }}>
          <div ref={verificationBoxRef} className="bg-linear-to-br from-gray-900 to-gray-800 border border-white/10 rounded-2xl w-full max-w-md" style={{ padding: "2rem", position: "relative" }}>
            <button
              onClick={closeVerification}
              className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
              style={{ background: "none", border: "none", fontSize: "1.5rem", lineHeight: 1 }}
            >
              &times;
            </button>

            <h3 className="text-2xl font-bold text-white" style={{marginBottom: "1rem"}}>Verify Your Email</h3>
            <p className="text-gray-400 text-sm" style={{marginBottom: "1.5rem"}}>
              We've sent a 6-digit verification code to <span className="text-accent">{verificationEmail}</span>
            </p>

            <form onSubmit={handleVerificationSubmit}>
              <div className="mb-4">
                <label className="block text-sm text-gray-400" style={{marginBottom: "0.5rem"}}>Verification Code</label>
                <input
                  type="text"
                  value={verificationOTP}
                  onChange={(e) => setVerificationOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors text-center tracking-widest"
                  style={{ padding: "0.75rem 1rem", fontSize: "1.25rem" }}
                  placeholder="000000"
                  maxLength={6}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-accent text-black font-semibold rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ padding: "0.75rem 1.5rem", marginTop: "1rem" }}
              >
                {loading ? 'Verifying...' : 'Verify Email'}
              </button>
            </form>

            <div className="text-center" style={{marginTop: "1rem"}}>
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading}
                className="text-accent cursor-pointer hover:underline text-sm disabled:opacity-50"
              >
                Resend Code
              </button>
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg " style={{ padding: "0.75rem 1rem", marginTop: "1rem"}}>
                {error}
              </div>
            )}

            {success && (
              <div className="text-green-400 text-sm bg-green-400/10 border border-green-400/20 rounded-lg " style={{ padding: "0.75rem 1rem", marginTop: "1rem"}}>
                {success}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Auth;
