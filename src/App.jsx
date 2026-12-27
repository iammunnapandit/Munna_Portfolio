import { useEffect } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Ticker from './components/Ticker.jsx';
import About from './components/About.jsx';
import Experience from './components/Experience.jsx';
import Skills from './components/Skills.jsx';
import Projects from './components/Projects.jsx';
import OrderDemo from './components/OrderDemo.jsx';
import Certificates from './components/Certificates.jsx';
import Contact from './components/Contact.jsx';

export default function App() {
  // Highlighter strokes and ticks draw themselves the first time they are on screen.
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
    }), { threshold: 0.35 });
    document.querySelectorAll('mark, .ticks, .note').forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, []);
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Ticker />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <OrderDemo />
        <Certificates />
      </main>
      <Contact />
    </>
  );
}
