'use client';

import { useState, useEffect } from 'react';
import { Menu, X, Home, User, Code, Briefcase, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import myLogo from '../assets/myLogo.png';

const navItems = [
  { name: 'Home', href: '#home', icon: Home },
  { name: 'About', href: '#about', icon: User },
  { name: 'Skills', href: '#skills', icon: Code },
  { name: 'Projects', href: '#projects', icon: Briefcase },
  { name: 'Contact', href: '#contact', icon: Mail },
];

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      
      // Update active section based on scroll position
      const sections = ['home', 'about', 'skills', 'projects', 'contact'];
      const scrollPosition = window.scrollY + 100;
      
      for (const section of sections) {
        const element = document.querySelector(`#${section}`) as HTMLElement;
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    element?.scrollIntoView({ behavior: 'smooth' });
    setIsOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-black/80 backdrop-blur-md border-b border-white/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-xl font-bold text-white"
          >
            <Image 
              src={myLogo} 
              alt="Portfolio Logo" 
              width={90}
              height={90}
              className="h-20 w-auto"
            />
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item, index) => (
              <motion.button
                key={item.name}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => scrollToSection(item.href)}
                whileHover={{ 
                  scale: 1.1,
                  rotateX: 15,
                  rotateY: 15,
                  z: 50,
                  backgroundColor: "rgba(59, 130, 246, 0.8)",
                  boxShadow: "0 20px 40px rgba(59, 130, 246, 0.4), 0 0 20px rgba(59, 130, 246, 0.2)"
                }}
                whileTap={{ 
                  scale: 0.95,
                  rotateX: -5,
                  rotateY: -5,
                  z: 30
                }}
                className={`text-white cursor-pointer transition-all transform-gpu preserve-3d relative px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
                  activeSection === item.href.slice(1) 
                    ? 'bg-blue-600/50 text-white' 
                    : 'hover:text-gray-300'
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                  transformPerspective: 1000
                }}
              >
                <motion.div
                  whileHover={{
                    rotateY: 360,
                    transition: { duration: 0.6 }
                  }}
                >
                  <item.icon size={18} />
                </motion.div>
                <motion.span
                  whileHover={{
                    y: -2
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  {item.name}
                </motion.span>
              </motion.button>
            ))}
          </div>

          {/* Mobile menu button */}
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-white"
          >
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X size={24} />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu size={24} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden"
            >
              <div className="py-4 space-y-2">
                {navItems.map((item, index) => (
                  <motion.button
                    key={item.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => scrollToSection(item.href)}
                    whileHover={{ 
                      scale: 1.05,
                      rotateX: 8,
                      rotateY: 8,
                      z: 30,
                      backgroundColor: "rgba(168, 85, 247, 0.8)",
                      boxShadow: "0 15px 30px rgba(168, 85, 247, 0.4), 0 0 15px rgba(168, 85, 247, 0.2)",
                      marginLeft: "0.5rem"
                    }}
                    whileTap={{ 
                      scale: 0.98,
                      rotateX: -3,
                      rotateY: -3,
                      z: 20
                    }}
                    className={`w-full text-left py-3 transition-all transform-gpu preserve-3d relative rounded-lg font-medium flex items-center gap-3 ${
                      activeSection === item.href.slice(1) 
                        ? 'bg-purple-600/50 text-white' 
                        : 'text-white hover:text-gray-300'
                    }`}
                    style={{
                      transformStyle: 'preserve-3d',
                      transformPerspective: 1000
                    }}
                  >
                    <motion.div
                      whileHover={{
                        rotateY: 360,
                        transition: { duration: 0.6 }
                      }}
                    >
                      <item.icon size={18} />
                    </motion.div>
                    <motion.span
                      whileHover={{
                        x: 4,
                        y: -1
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    >
                      {item.name}
                    </motion.span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
