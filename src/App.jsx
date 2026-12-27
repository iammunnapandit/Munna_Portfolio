import { useEffect } from 'react';
import Cover from './components/Cover.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Ticker from './components/Ticker.jsx';
import About from './components/About.jsx';
import Experience from './components/Experience.jsx';
import Skills from './components/Skills.jsx';
import RunMe from './components/RunMe.jsx';
import Projects from './components/Projects.jsx';
import OrderDemo from './components/OrderDemo.jsx';
import LatestPosts from './components/LatestPosts.jsx';
import Certificates from './components/Certificates.jsx';
import Words from './components/Words.jsx';
import Contact from './components/Contact.jsx';
import Pen from './components/Pen.jsx';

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
      <Cover />
      <Header />
      <main>
        <Hero />
        <Ticker />
        <About />
        <Experience />
        <Skills />
        <RunMe />
        <Projects />
        <OrderDemo />
        <Certificates />
        <LatestPosts />
        <Words />
      </main>
      <Contact />
      <Pen />
    </>
  );
}
