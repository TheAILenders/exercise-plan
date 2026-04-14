import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    name: 'Ahmed Khan',
    city: 'Karachi',
    image: '👨🏽',
    text: 'I never thought I could stick to a routine. FitnessGPT made it so easy — just open my email and follow along. Down 8kg in 2 months!',
    rating: 5,
  },
  {
    name: 'Fatima Ali',
    city: 'Lahore',
    image: '👩🏼',
    text: 'The personalization is incredible. My plan adapts to my schedule and energy levels. Best investment in my health ever.',
    rating: 5,
  },
  {
    name: 'Hassan Raza',
    city: 'Islamabad',
    image: '👨🏻',
    text: 'As a beginner, I was overwhelmed by gym culture. FitnessGPT lets me work out at home with confidence. Seeing real results!',
    rating: 5,
  },
];

const Testimonials = () => {
  const sectionRef = useRef(null);
  const carouselRef = useRef(null);
  const trackRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Section entrance
      gsap.fromTo(sectionRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 1, scrollTrigger: { trigger: sectionRef.current, start: 'top 80%' } }
      );

      // Auto-scrolling carousel
      const cardWidth = 350; // approximate card width + gap
      const totalWidth = cardWidth * testimonials.length;

      // Duplicate cards for seamless loop
      const timeline = gsap.timeline({
        repeat: -1,
        ease: 'none',
      });

      timeline.to(trackRef.current, {
        x: -totalWidth,
        duration: 20,
        ease: 'none',
        repeat: -1,
        onComplete: () => {
          gsap.set(trackRef.current, { x: 0 });
        },
      });

      // Individual card animations
      cardRefs.current.forEach((card, index) => {
        gsap.fromTo(card,
          { opacity: 0, scale: 0.9 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.6,
            delay: index * 0.2,
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} style={{ padding: "6rem 1rem" }} className="overflow-hidden">
      <div className="max-w-6xl text-center" style={{ marginLeft: "auto", marginRight: "auto", marginBottom: "4rem" }}>
        <h2 className="text-4xl md:text-5xl font-bold" style={{ marginBottom: "1rem" }}>
          Loved by <span className="gradient-text">Thousands</span>
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl" style={{ marginLeft: "auto", marginRight: "auto" }}>
          Real people. Real results.
        </p>
      </div>

      {/* Carousel */}
      <div ref={carouselRef} className="relative">
        <div ref={trackRef} className="flex" style={{ gap: "1.5rem", width: 'max-content' }}>
          {[...testimonials, ...testimonials].map((testimonial, index) => (
            <div
              key={`${index}-${testimonial.name}`}
              ref={(el) => (cardRefs.current[index] = el)}
              className="w-80 md:w-96 shrink-0 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl"
              style={{ padding: "1.5rem" }}
            >
              <div className="flex items-center" style={{ gap: "1rem", marginBottom: "1rem" }}>
                <span className="text-4xl">{testimonial.image}</span>
                <div>
                  <h4 className="font-semibold">{testimonial.name}</h4>
                  <p className="text-sm text-gray-400">{testimonial.city}</p>
                </div>
              </div>
              <div className="flex" style={{ gap: "0.25rem", marginBottom: "1rem" }}>
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-gray-300 leading-relaxed">"{testimonial.text}"</p>
            </div>
          ))}
        </div>
      </div>

      {/* Gradient overlays for fade effect */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-linear-to-r from-[#08090a] to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-linear-to-l from-[#08090a] to-transparent pointer-events-none" />
    </section>
  );
};

export default Testimonials;
