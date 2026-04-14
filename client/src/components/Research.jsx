import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const researchCards = [
  {
    value: 3,
    suffix: 'x',
    title: 'More Likely to Stick With It',
    quote: 'People who follow structured plans are 3x more likely to stick to exercise',
    source: 'Journal of Behavioral Medicine',
  },
  {
    value: 35,
    suffix: '%',
    prefix: 'reduces risk by ',
    title: 'Reduced Chronic Disease Risk',
    quote: 'Just 30 mins/day reduces risk of chronic disease by 35%',
    source: 'WHO, 2023',
  },
  {
    value: 2.4,
    suffix: 'x',
    prefix: 'outperform generic by ',
    title: 'Better Results with Personalization',
    quote: 'Personalized plans outperform generic ones by 2.4x in 12-week trials',
    source: 'Sports Medicine Journal',
  },
];

const CounterAnimation = ({ value, suffix, prefix = '' }) => {
  const counterRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(counterRef.current, {
        innerText: value,
        duration: 2,
        ease: 'power2.out',
        snap: { innerText: 0.1 },
        scrollTrigger: {
          trigger: counterRef.current,
          start: 'top 80%',
          once: true,
        },
        onUpdate: function () {
          if(counterRef.current?.innerText) {
            counterRef.current.innerText = prefix + Math.round(this?.targets()[0]?.innerText * 10) / 10 + suffix;

          }
        },
      });
    }, counterRef);

    return () => ctx.revert();
  }, [value, suffix, prefix]);

  return <span ref={counterRef} className="gradient-text">0{suffix}</span>;
};

const Research = () => {
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      cardRefs.current.forEach((card, index) => {
        gsap.fromTo(card,
          {
            opacity: 0,
            y: 50,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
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
    <section ref={sectionRef} style={{ padding: "6rem 1rem" }}>
      <div className="max-w-6xl" style={{ margin: "auto" }}>
        <div className="text-center" style={{ marginBottom: "4rem" }}>
          <h2 className="text-4xl md:text-5xl font-bold" style={{ marginBottom: "1rem" }}>
            What <span className="gradient-text">Science Says</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl" style={{ marginLeft: "auto", marginRight: "auto" }}>
            The research behind consistent exercise and personalized planning
          </p>
        </div>

        <div className="grid md:grid-cols-3" style={{ gap: "1.5rem" }}>
          {researchCards.map((card, index) => (
            <div
              key={index}
              ref={(el) => (cardRefs.current[index] = el)}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:border-accent/30 transition-colors"
              style={{ padding: "2rem" }}
            >
              <div style={{ marginBottom: "1rem" }}>
                <span className="text-5xl md:text-6xl font-bold">
                  <CounterAnimation value={card.value} suffix={card.suffix} prefix={card.prefix} />
                </span>
              </div>
              <h3 className="text-xl font-semibold" style={{ marginBottom: "1rem" }}>{card.title}</h3>
              <blockquote className="text-gray-400 italic" style={{ marginBottom: "1rem" }}>
                "{card.quote}"
              </blockquote>
              <cite className="text-accent text-sm not-italic">— {card.source}</cite>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Research;
