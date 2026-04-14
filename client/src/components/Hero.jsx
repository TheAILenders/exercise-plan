import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const Hero = ({ onCtaClick }) => {
  const heroRef = useRef(null);
  const headlineRef = useRef(null);
  const subheadingRef = useRef(null);
  const ctaRef = useRef(null);
  const statsRef = useRef(null);
  const blob1Ref = useRef(null);
  const blob2Ref = useRef(null);
  const blob3Ref = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Headline text reveal animation
      const headline = headlineRef.current;
      const letters = headline.textContent.split('');
      headline.innerHTML = letters.map((char, i) =>
        `<span class="inline-block opacity-0" style="transform: translateY(20px)" data-char="${i}">${char === ' ' ? '\u00A0' : char}</span>`
      ).join('');

      gsap.to(headline.querySelectorAll('[data-char]'), {
        opacity: 1,
        y: 0,
        duration: 0.05,
        stagger: 0.02,
        ease: 'power3.out',
        delay: 0.2,
      });

      // Subheading fade up
      gsap.fromTo(subheadingRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 0.8 }
      );

      // CTA button pulse animation (continuous)
      gsap.to(ctaRef.current, {
        scale: 1.05,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Stats bar fade in
      gsap.fromTo(statsRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: 1.2 }
      );

      // Floating blobs animation
      const floatBlob = (element, xRange, yRange, duration) => {
        gsap.to(element, {
          x: xRange,
          y: yRange,
          duration: duration,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      };

      floatBlob(blob1Ref.current, 30, 20, 4);
      floatBlob(blob2Ref.current, -25, 25, 5);
      floatBlob(blob3Ref.current, 20, -30, 6);
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={heroRef} className="relative min-h-screen flex flex-col justify-center items-center overflow-hidden" style={{ padding: "1rem 0", paddingTop: "5rem" }}>
      {/* Floating background blobs */}
      <div ref={blob1Ref} style={{ position: "absolute", top: "5rem", left: "2.5rem" }} className="w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      <div ref={blob2Ref} style={{ position: "absolute", bottom: "10rem", right: "2.5rem" }} className="w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      <div ref={blob3Ref} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} className="w-80 h-80 bg-accent/5 rounded-full blur-3xl" />

      {/* Content */}
      <div className="relative z-10 text-center max-w-4xl" style={{ marginLeft: "auto", marginRight: "auto" }}>
        <h1
          ref={headlineRef}
          className="text-5xl md:text-7xl font-bold leading-tight"
          style={{ marginBottom: "1.5rem" }}
        >
          Your AI-Powered Path to a <span className="gradient-text glow-text">Healthier You</span>
        </h1>

        <p
          ref={subheadingRef}
          className="text-lg md:text-xl text-gray-400 max-w-2xl opacity-0"
          style={{ marginBottom: "2.5rem", marginLeft: "auto", marginRight: "auto" }}
        >
          Get a personalized exercise plan crafted by AI, delivered to your inbox daily.
          No guesswork. No overwhelm. Just results.
        </p>

        <button
          ref={ctaRef}
          onClick={onCtaClick}
          className="bg-accent text-black font-semibold cursor-pointer rounded-full text-lg hover:bg-accent/90 transition-colors glow"
          style={{ padding: "1rem 2rem" }}
        >
          Start Free — No Credit Card
        </button>

        {/* Stats bar */}
        <div
          ref={statsRef}
          className="flex flex-wrap justify-center opacity-0"
          style={{ marginTop: "4rem", gap: "2rem" }}
        >
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-bold gradient-text">10,000+</p>
            <p className="text-sm text-gray-500" style={{ marginTop: "0.25rem" }}>plans generated</p>
          </div>
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-bold gradient-text">94%</p>
            <p className="text-sm text-gray-500" style={{ marginTop: "0.25rem" }}>saw results in 7 days</p>
          </div>
          <div className="text-center">
            <p className="text-3xl md:text-4xl font-bold gradient-text">100%</p>
            <p className="text-sm text-gray-500" style={{ marginTop: "0.25rem" }}>backed by science</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
