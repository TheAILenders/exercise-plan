import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Dashboard = ({ user, onUpgradeClick }) => {
  const [onboardingData, setOnboardingData] = useState({
    age: '',
    height: '',
    weight: '',
    goal: 'Weight Loss',
    level: 'Beginner',
  });
  const [planData, setPlanData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showProgress, setShowProgress] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');
  const [freeWeekComplete, setFreeWeekComplete] = useState(false);
  const [isPro, setIsPro] = useState(false);

  const dashboardRef = useRef(null);
  const formRef = useRef(null);
  const planRef = useRef(null);

  useEffect(() => {
    // Check if user already has a plan
    const storedPlan = localStorage.getItem('userPlan');
    if (storedPlan) {
      setPlanData(JSON.parse(storedPlan));
    }

    // Check if free week is complete (simulated)
    const freeWeekDone = localStorage.getItem('freeWeekComplete');
    if (freeWeekDone) {
      setFreeWeekComplete(true);
    }

    // Check payment status
    checkPaymentStatus();
  }, []);

  const checkPaymentStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API}/api/payment/status`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data?.isPro) {
        setIsPro(true);
      }
    } catch (err) {
      // Ignore errors - user is not pro
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Dashboard entrance
      gsap.fromTo(dashboardRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: 'power3.out' }
      );

      // Plan cards stagger animation
      if (planData && planRef.current) {
        const cards = planRef.current.querySelectorAll('.plan-card');
        gsap.fromTo(cards,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
            delay: 0.2,
          }
        );
      }
    }, dashboardRef);

    return () => ctx.revert();
  }, [planData]);

  const handleInputChange = (e) => {
    setOnboardingData({ ...onboardingData, [e.target.name]: e.target.value });
  };

  const handleGeneratePlan = async (e) => {
    console.log(onboardingData)
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/api/plan/generate`,
        onboardingData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const plan = response.data.plan;
      setPlanData(plan);
      localStorage.setItem('userPlan', JSON.stringify(plan));

      // Animate success
      gsap.fromTo(planRef.current,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)' }
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckProgress = () => {
    // Simulate progress check after 7 days
    const messages = [
      "Amazing work! You've completed your first week. Your consistency is paying off!",
      "You're on fire! 7 days down. Ready to take your fitness to the next level?",
      "Congratulations! One week complete. Your body is thanking you right now!",
    ];
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    setProgressMessage(randomMessage);
    setShowProgress(true);
    localStorage.setItem('freeWeekComplete', 'true');
    setFreeWeekComplete(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userPlan');
    window.location.reload();
  };

  return (
    <div ref={dashboardRef} className="min-h-screen bg-[#08090a]">
      {/* Header */}
      <header className="border-b border-white/10" style={{ padding: "1rem" }}>
        <div className="max-w-6xl flex justify-between items-center" style={{ marginLeft: "auto", marginRight: "auto" }}>
          <h1 className="text-2xl font-bold gradient-text">FitnessGPT</h1>
          <div className="flex items-center" style={{ gap: "1rem" }}>
            <span className="text-gray-400 text-sm hidden sm:inline">
              Welcome, {user?.name || 'User'}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl" style={{ marginLeft: "auto", marginRight: "auto", padding: "3rem 1rem" }}>
        {!planData ? (
          /* Onboarding Form */
          <div ref={formRef} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl" style={{ padding: "2rem" }}>
            <div className="text-center" style={{ marginBottom: "2rem" }}>
              <h2 className="text-3xl font-bold" style={{ marginBottom: "0.75rem" }}>Let's Build Your Plan</h2>
              <p className="text-gray-400">
                Tell us about yourself so we can personalize your exercises
              </p>
            </div>

            <form onSubmit={handleGeneratePlan}>
              <div className="grid sm:grid-cols-3" style={{ gap: "1rem" }}>
                <div>
                  <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Age</label>
                  <input
                    type="number"
                    name="age"
                    value={onboardingData.age}
                    onChange={handleInputChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                    style={{ padding: "0.75rem 1rem" }}
                    placeholder="25"
                    required
                    min="10"
                    max="100"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Height (cm)</label>
                  <input
                    type="number"
                    name="height"
                    value={onboardingData.height}
                    onChange={handleInputChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                    style={{ padding: "0.75rem 1rem" }}
                    placeholder="175"
                    required
                    min="100"
                    max="250"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Weight (kg)</label>
                  <input
                    type="number"
                    name="weight"
                    value={onboardingData.weight}
                    onChange={handleInputChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent/50 transition-colors"
                    style={{ padding: "0.75rem 1rem" }}
                    placeholder="70"
                    required
                    min="30"
                    max="300"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2" style={{ gap: "1rem" }}>
                <div>
                  <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Goal</label>
                  <select
                    name="goal"
                    value={onboardingData.goal}
                    onChange={handleInputChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-accent/50 transition-colors"
                    style={{ padding: "0.75rem 1rem" }}
                  >
                    <option className='text-black' value="weight_loss">Weight Loss</option>
                    <option className='text-black' value="muscle_gain">Muscle Gain</option>
                    <option className='text-black' value="general_fitness">General Fitness</option>
                    <option className='text-black' value="flexibility">Flexibility</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400" style={{ marginBottom: "0.5rem" }}>Fitness Level</label>
                  <select
                    name="level"
                    value={onboardingData.level}
                    onChange={handleInputChange}
                    className="w-full bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-accent/50 transition-colors"
                    style={{ padding: "0.75rem 1rem" }}
                  >
                    <option className='text-black' value="beginner">Beginner</option>
                    <option className='text-black' value="intermediate">Intermediate</option>
                    <option className='text-black' value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg" style={{ padding: "0.75rem 1rem" }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer bg-accent text-black font-semibold rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ padding: "1rem 1.5rem", marginTop: "1rem"}}
              >
                {loading ? 'Generating Your Plan...' : 'Generate My Plan'}
              </button>
            </form>
          </div>
        ) : (
          /* Plan Display */
          <div ref={planRef}>
            {/* Success Banner */}
            <div className="bg-accent/10 border border-accent/30 rounded-xl text-center" style={{ padding: "1rem 1.5rem", marginBottom: "2rem" }}>
              <p className="text-accent font-medium">
                ✨ Your personalized plan has been generated and sent to your email!
              </p>
            </div>

            {/* Plan Cards */}
            <div style={{ marginBottom: "2rem" }}>
              <h2 className="text-2xl font-bold" style={{ marginBottom: "1.5rem" }}>Your Weekly Plan</h2>
              <div>
                {planData.days?.map((day, index) => (
                  <div
                    key={index}
                    className="plan-card bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl hover:border-accent/30 transition-colors"
                    style={{ padding: "1.5rem" }}
                  >
                    <div className="flex justify-between items-center" style={{ marginBottom: "1rem" }}>
                      <h3 className="text-xl font-semibold gradient-text">{day.day}</h3>
                      <span className="text-sm text-gray-400">{day.focus}</span>
                    </div>
                    <div>
                      {day.exercises?.map((exercise, exIndex) => (
                        <div
                          key={exIndex}
                          className="flex justify-between items-center" style={{ padding: "0.75rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)", ...(exIndex === day.exercises.length - 1 ? { borderBottom: "none" } : {}) }}
                        >
                          <div>
                            <p className="font-medium">{exercise.name}</p>
                            <p className="text-sm text-gray-400">
                              {exercise.sets} sets × {exercise.reps} reps
                              {exercise.rest && ` • Rest: ${exercise.rest}`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progress Check */}
            {!freeWeekComplete ? (
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-center" style={{ padding: "1.5rem" }}>
                <h3 className="text-xl font-semibold" style={{ marginBottom: "0.75rem" }}>Track Your Progress</h3>
                <p className="text-gray-400" style={{ marginBottom: "1rem" }}>
                  After 7 days, check in to see how far you've come!
                </p>
                <button
                  onClick={handleCheckProgress}
                  className="bg-white/10 hover:bg-white/20 transition-colors rounded-lg font-medium"
                  style={{ padding: "0.75rem 1.5rem" }}
                >
                  Check My Progress (Demo)
                </button>
              </div>
            ) : (
              <div className="bg-linear-to-r from-accent/20 to-accent/10 border border-accent/30 rounded-xl text-center" style={{ padding: "1.5rem" }}>
                {isPro ? (
                  <>
                    <h3 className="text-xl font-semibold gradient-text" style={{ marginBottom: "0.75rem" }}>
                      🎉 FitAI Pro Active
                    </h3>
                    <p className="text-gray-300" style={{ marginBottom: "0.5rem" }}>
                      Your Pro subscription is active. Enjoy unlimited access to all features!
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-semibold gradient-text" style={{ marginBottom: "0.75rem" }}>
                      🎉 Congratulations!
                    </h3>
                    <p className="text-gray-300" style={{ marginBottom: "0.5rem" }}>{progressMessage}</p>
                    <p className="text-gray-400" style={{ marginBottom: "1rem" }}>
                      You've completed your free week! Ready to keep going?
                    </p>
                    <button
                      onClick={onUpgradeClick}
                      className="bg-accent text-black font-semibold rounded-lg hover:bg-accent/90 transition-colors glow"
                      style={{ padding: "0.75rem 2rem" }}
                    >
                      Upgrade to Pro — PKR 999/month
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
