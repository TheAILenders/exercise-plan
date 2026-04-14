import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import Research from './components/Research';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import PaymentModal from './components/PaymentModal';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const App = () => {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('landing');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [planData, setPlanData] = useState(null);
  const [authSectionId, setAuthSectionId] = useState('');

  const landingRef = useRef(null);

  useEffect(() => {
    // Check for existing auth on mount
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      setView('dashboard');
    }
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setView('dashboard');
  };

  const handleUpgradeClick = () => {
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async () => {
    setShowPaymentModal(false);
    // Refresh payment status from server
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API}/api/payment/status`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data?.isPro) {
        // Update user context if needed
      }
    } catch (err) {
      console.error('Failed to refresh payment status:', err);
    }
  };

  const scrollToAuth = () => {
    const authElement = document.getElementById('auth-section');
    if (authElement) {
      authElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Render Dashboard if logged in
  if (view === 'dashboard' && user) {
    return (
      <>
        <Dashboard user={user} onUpgradeClick={handleUpgradeClick} />
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      </>
    );
  }

  // Render Landing Page
  return (
    <>
      <div ref={landingRef} className="bg-[#08090a] min-h-screen">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-40 backdrop-blur-md bg-[#08090a]/80 border-b border-white/10" style={{ padding: "1rem" }}>
          <div className="max-w-6xl flex justify-between items-center" style={{ marginLeft: "auto", marginRight: "auto" }}>
            <h1 className="text-2xl font-bold gradient-text">FitnessGPT</h1>
            <button
              onClick={scrollToAuth}
              className="bg-accent cursor-pointer text-black font-medium rounded-full hover:bg-accent/90 transition-colors text-sm"
              style={{ padding: "0.5rem 1.25rem" }}
            >
              Sign In
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main>
          <Hero onCtaClick={scrollToAuth} />
          <HowItWorks />
          <Research />
          <Pricing onUpgradeClick={scrollToAuth} />
          <Testimonials />

          {/* Auth Section */}
          <section id="auth-section">
            <Auth onAuthSuccess={handleAuthSuccess} />
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 text-center text-gray-500 text-sm" style={{ padding: "2rem 1rem" }}>
          <p>&copy; 2026 FitnessGPT. All rights reserved.</p>
          <p style={{ marginTop: "0.5rem" }}>Built with AI-powered personalization.</p>
        </footer>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
};

export default App;
