import { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PaymentModal = ({ isOpen, onClose, onPaymentSuccess }) => {
  const modalRef = useRef(null);
  const contentRef = useRef(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [transactionId, setTransactionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const PAYONEER_EMAIL = import.meta.env.VITE_PAYONEER_EMAIL || 'your_payoneer_email@gmail.com';
  const PAYONEER_AMOUNT = import.meta.env.VITE_PAYONEER_AMOUNT || '3.50';

  useEffect(() => {
    if (isOpen) {
      const ctx = gsap.context(() => {
        gsap.fromTo(modalRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.3, ease: 'power2.out' }
        );

        gsap.fromTo(contentRef.current,
          { opacity: 0, scale: 0.9, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'back.out(1.7)', delay: 0.1 }
        );
      }, modalRef);

      return () => ctx.revert();
    }
  }, [isOpen]);

  useEffect(() => {
    if (currentStep === 2) {
      gsap.fromTo('.step-2-content',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
      );
    }
  }, [currentStep]);

  const handleContinueToStep2 = () => {
    setCurrentStep(2);
  };

  const handleSubmitTransactionId = async () => {
    if (!transactionId.trim()) {
      setError('Please enter your Transaction ID');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/api/payment/request`,
        { transactionId: transactionId.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data?.success) {
        setSuccess('Your payment is under review. We\'ll activate your account within 24 hours. Check your email for confirmation.');
        setTimeout(() => {
          onPaymentSuccess?.();
          onClose();
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit transaction ID. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTransactionId('');
    setError('');
    setSuccess('');
    setCurrentStep(1);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        ref={contentRef}
        className="bg-[#08090a] border border-white/10 rounded-2xl max-w-md w-full relative"
        style={{ padding: "2rem", marginLeft: "1rem", marginRight: "1rem" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute text-gray-400 hover:text-white transition-colors"
          style={{ top: "1rem", right: "1rem" }}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Step 1: Payment Instructions */}
        {currentStep === 1 && (
          <div>
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <h2 className="text-2xl font-bold text-white" style={{ marginBottom: "0.5rem" }}>
                Upgrade to FitAI Pro
              </h2>
              <p className="text-gray-400">Complete your payment to unlock Pro features</p>
            </div>

            {/* Payoneer Instructions Box */}
            <div
              className="rounded-xl border"
              style={{ backgroundColor: 'rgba(59, 130, 246, 0.08)', borderColor: 'rgba(59, 130, 246, 0.3)', padding: "1.5rem", marginBottom: "1.5rem" }}
            >
              <div className="flex items-center" style={{ gap: "0.75rem", marginBottom: "1rem" }}>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.2)' }}
                >
                  <svg className="w-5 h-5" style={{ color: '#3B82F6' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-white">Payment Instructions</h3>
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <p className="text-gray-300" style={{ marginBottom: "0.75rem" }}>
                  Send <span className="font-semibold text-white">PKR 999</span> (approx <span className="font-semibold text-white">${PAYONEER_AMOUNT} USD</span>) to our Payoneer account
                </p>

                <div
                  className="rounded-lg"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', padding: "1rem", marginBottom: "1rem" }}
                >
                  <p className="text-sm text-gray-400" style={{ marginBottom: "0.25rem" }}>Payoneer Email:</p>
                  <p className="text-white font-mono text-sm break-all">{PAYONEER_EMAIL}</p>
                </div>

                <div
                  className="rounded-lg"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', padding: "1rem" }}
                >
                  <p className="text-sm text-gray-400" style={{ marginBottom: "0.25rem" }}>Amount to Send:</p>
                  <p className="text-white font-semibold">${PAYONEER_AMOUNT} USD</p>
                </div>
              </div>

              <div
                className="rounded-lg border border-blue-400/20"
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: "1rem" }}
              >
                <p className="text-sm text-gray-400">
                  <span style={{ color: '#3B82F6', marginRight: "0.5rem" }}>→</span>
                  After sending payment on Payoneer, copy your Transaction ID and paste it below
                </p>
              </div>
            </div>

            <button
              onClick={handleContinueToStep2}
              className="w-full font-semibold rounded-xl transition-all flex items-center justify-center"
              style={{ padding: "1rem 1.5rem", backgroundColor: '#3B82F6', color: 'white' }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#2563EB';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#3B82F6';
              }}
            >
              I've sent the payment
              <svg className="w-5 h-5" style={{ marginLeft: "0.5rem" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}

        {/* Step 2: Submit Transaction ID */}
        {currentStep === 2 && (
          <div className="step-2-content">
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.2)', marginBottom: "1rem" }}
              >
                <svg className="w-8 h-8" style={{ color: '#3B82F6' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white" style={{ marginBottom: "0.5rem" }}>
                Submit Transaction ID
              </h2>
              <p className="text-gray-400">Enter the Transaction ID from your Payoneer payment</p>
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label className="text-sm text-gray-400 block" style={{ marginBottom: "0.5rem" }}>
                Transaction ID
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g., TXN123456789"
                className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                style={{ padding: "0.75rem 1rem" }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !loading) {
                    handleSubmitTransactionId();
                  }
                }}
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg" style={{ padding: "0.75rem 1rem", marginBottom: "1rem" }}>
                {error}
              </div>
            )}

            {success && (
              <div className="text-green-400 text-sm bg-green-400/10 border border-green-400/20 rounded-lg" style={{ padding: "0.75rem 1rem", marginBottom: "1rem" }}>
                {success}
              </div>
            )}

            <button
              onClick={handleSubmitTransactionId}
              disabled={loading}
              className="w-full font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              style={{ padding: "1rem 1.5rem", backgroundColor: loading ? '#2563EB' : '#3B82F6', color: 'white' }}
              onMouseEnter={(e) => {
                if (!loading) e.target.style.backgroundColor = '#2563EB';
              }}
              onMouseLeave={(e) => {
                if (!loading) e.target.style.backgroundColor = '#3B82F6';
              }}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" style={{ marginRight: "0.5rem" }} viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" style={{ marginRight: "0.5rem" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Submit for Verification</span>
                </>
              )}
            </button>

            <button
              onClick={() => setCurrentStep(1)}
              className="w-full text-sm text-gray-400 hover:text-white transition-colors"
              style={{ marginTop: "1rem", padding: "0.5rem" }}
            >
              ← Back to instructions
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
