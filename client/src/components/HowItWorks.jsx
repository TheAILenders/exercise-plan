import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    step: '01',
    title: 'Create Your Free Account',
    description: 'Sign up in seconds — no credit card required. Start your journey today.',
    icon: (
      <svg className="w-12 h-12 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    step: '02',
    title: 'Tell Us About Yourself',
    description: 'Share your age, height, weight, and fitness goals. We use science, not guesswork.',
    icon: (
      <svg className="w-12 h-12 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    step: '03',
    title: 'Get Your Personalized Plan',
    description: 'Receive a custom AI-generated exercise plan in your email every single day.',
    icon: (
      <svg className="w-12 h-12 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
];

const HowItWorks = () => {
  const sectionRef = useRef(null);
  const stepRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      stepRefs.current.forEach((step, index) => {
        gsap.fromTo(step,
          {
            opacity: 0,
            x: index % 2 === 0 ? -100 : 100,
          },
          {
            opacity: 1,
            x: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: step,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="bg-linear-to-b from-transparent to-white/5" style={{ padding: "6rem 1rem" }}>
      <div className="max-w-6xl " style={{ margin: "auto" }}>
        <div className="text-center" style={{ marginBottom: "4rem" }}>
          <h2 className="text-4xl md:text-5xl font-bold" style={{ marginBottom: "1rem" }}>
            How <span className="gradient-text">FitnessGPT</span> Works
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl" style={{ marginLeft: "auto", marginRight: "auto" }}>
            Three simple steps to transform your fitness journey
          </p>
        </div>

        <div className="grid md:grid-cols-3" style={{ gap: "2rem" }}>
          {steps.map((step, index) => (
            <div
              key={index}
              ref={(el) => (stepRefs.current[index] = el)}
              className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:border-accent/30 transition-colors group"
              style={{ padding: "2rem" }}
            >
              <div style={{ position: "absolute", top: "-1rem", left: "-1rem" }} className="text-6xl font-bold text-white/5 group-hover:text-accent/10 transition-colors">
                {step.step}
              </div>
              <div className="relative z-10">
                <div style={{ marginBottom: "1.5rem" }}>{step.icon}</div>
                <h3 className="text-xl font-semibold" style={{ marginBottom: "0.75rem" }}>{step.title}</h3>
                <p className="text-gray-400 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
