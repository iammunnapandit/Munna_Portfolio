import { useEffect } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Skills from './components/Skills.jsx';
import Experience from './components/Experience.jsx';
import Projects from './components/Projects.jsx';
import OrderDemo from './components/OrderDemo.jsx';
import Certificates from './components/Certificates.jsx';
import Contact from './components/Contact.jsx';

// Anything marked data-in eases into place the first time it is seen.
function useReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }), { threshold: 0.12 });
    const all = document.querySelectorAll('[data-in]');
    all.forEach((el) => { el.classList.add('wait'); seen.observe(el); });
    return () => { seen.disconnect(); all.forEach((el) => el.classList.remove('wait')); };
  }, []);
}

export default function App() {
  useReveal();
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <OrderDemo />
        <Certificates />
      </main>
      <Contact />
    </>
  );
}
