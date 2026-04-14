import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const Pricing = ({ onUpgradeClick }) => {
  const sectionRef = useRef(null);
  const freeCardRef = useRef(null);
  const proCardRef = useRef(null);
  const proBorderRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Cards entrance animation
      gsap.fromTo([freeCardRef.current, proCardRef.current],
        {
          opacity: 0,
          y: 50,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.2,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Animated highlight border on Pro card
      gsap.to(proBorderRef.current, {
        background: 'linear-gradient(90deg, #d4f34e, #a8d938, #d4f34e)',
        backgroundSize: '200% 100%',
        backgroundPosition: '0% 50%',
        duration: 2,
        repeat: -1,
        ease: 'linear',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="bg-linear-to-b from-transparent to-white/5" style={{ padding: "6rem 1rem" }}>
      <div className="max-w-5xl" style={{ marginLeft: "auto", marginRight: "auto" }}>
        <div className="text-center" style={{ marginBottom: "4rem" }}>
          <h2 className="text-4xl md:text-5xl font-bold" style={{ marginBottom: "1rem" }}>
            Simple, <span className="gradient-text">Transparent</span> Pricing
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl" style={{ marginLeft: "auto", marginRight: "auto" }}>
            Start free. Upgrade when you're ready.
          </p>
        </div>

        <div className="grid md:grid-cols-2" style={{ gap: "2rem" }}>
          {/* Free Plan */}
          <div
            ref={freeCardRef}
            className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:border-white/20 transition-colors"
            style={{ padding: "2rem" }}
          >
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 className="text-2xl font-bold" style={{ marginBottom: "0.5rem" }}>Free</h3>
              <p className="text-gray-400">Perfect for getting started</p>
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <span className="text-5xl font-bold gradient-text">PKR 0</span>
              <span className="text-gray-400" style={{ marginLeft: "0.5rem" }}>/ 7 days</span>
            </div>
            <ul style={{ marginBottom: "2rem" }}>
              <li className="flex items-center" style={{ gap: "0.75rem" }}>
                <svg className="w-5 h-5 text-accent shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-gray-300">7-day AI-generated plan</span>
              </li>
              <li className="flex items-center" style={{ gap: "0.75rem" }}>
                <svg className="w-5 h-5 text-accent shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-gray-300">Daily email delivery</span>
              </li>
              <li className="flex items-center" style={{ gap: "0.75rem" }}>
                <svg className="w-5 h-5 text-accent shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-gray-300">Progress check-in</span>
              </li>
            </ul>
            <button
              onClick={onUpgradeClick}
              className="w-full border cursor-pointer border-white/20 rounded-full hover:bg-white/5 transition-colors font-medium"
              style={{ padding: "0.75rem 1.5rem" }}
            >
              Start Free
            </button>
          </div>

          {/* Pro Plan */}
          <div
            ref={proCardRef}
            className="relative bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden"
            style={{ padding: "2rem" }}
          >
            {/* Animated border */}
            <div
              ref={proBorderRef}
              className="absolute inset-0 rounded-2xl"
              style={{ background: 'linear-gradient(90deg, #d4f34e, #a8d938, #d4f34e)', padding: "0.125rem" }}
            >
              <div className="absolute inset-0.5 rounded-2xl bg-[#08090a]" />
            </div>

            <div className="relative z-10">
              <div style={{ marginBottom: "1.5rem" }}>
                <div className="flex items-center" style={{ gap: "0.75rem", marginBottom: "0.5rem" }}>
                  <h3 className="text-2xl font-bold">Pro</h3>
                  <span className="bg-accent text-black text-xs font-bold rounded-full" style={{ padding: "0.25rem 0.5rem" }}>POPULAR</span>
                </div>
                <p className="text-gray-400">For committed fitness journeys</p>
              </div>
              <div style={{ marginBottom: "1.5rem" }}>
                <span className="text-5xl font-bold gradient-text">PKR 999</span>
                <span className="text-gray-400" style={{ marginLeft: "0.5rem" }}>/ month</span>
              </div>
              <ul style={{ marginBottom: "2rem" }}>
                <li className="flex items-center" style={{ gap: "0.75rem" }}>
                  <svg className="w-5 h-5 text-accent shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-300">Ongoing personalized plans</span>
                </li>
                <li className="flex items-center" style={{ gap: "0.75rem" }}>
                  <svg className="w-5 h-5 text-accent shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-300">Weekly AI adjustments</span>
                </li>
                <li className="flex items-center" style={{ gap: "0.75rem" }}>
                  <svg className="w-5 h-5 text-accent shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-300">Priority support</span>
                </li>
                <li className="flex items-center" style={{ gap: "0.75rem" }}>
                  <svg className="w-5 h-5 text-accent shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-gray-300">Advanced progress tracking</span>
                </li>
              </ul>
              <button
                onClick={onUpgradeClick}
                className="w-full bg-accent cursor-pointer text-black rounded-full hover:bg-accent/90 transition-colors font-semibold glow"
                style={{ padding: "0.75rem 1.5rem" }}
              >
                Start Free Trial
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
