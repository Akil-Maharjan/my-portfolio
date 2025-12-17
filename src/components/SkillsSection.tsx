'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { 
  Code2, 
  Database, 
  Globe, 
  Palette, 
  Smartphone, 
  Cloud, 
  GitBranch, 
  Terminal,
  Cpu,
  Shield,
  Zap,
  Layers,
  Box,
  Wrench,
  Bug,
  TestTube,
  Rocket,
  Settings,
  Lock,
  Server,
  Monitor,
  MemoryStick,
  Globe2,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CloudHail,
  Sparkles
} from 'lucide-react';

interface Skill {
  _id?: string;
  name: string;
  level: number;
  category: string;
  icon: string;
  color: string;
}

// Icon mapping for different technologies
const getSkillIcon = (skillName: string) => {
  const name = skillName.toLowerCase();
  
  // Programming Languages
  if (name.includes('javascript') || name.includes('js')) return Code2;
  if (name.includes('typescript') || name.includes('ts')) return Code2;
  if (name.includes('python')) return Terminal;
  if (name.includes('java')) return Cpu;
  if (name.includes('c++') || name.includes('cpp')) return Cpu;
  if (name.includes('c#') || name.includes('csharp')) return Cpu;
  if (name.includes('php')) return Code2;
  if (name.includes('ruby')) return Sparkles;
  if (name.includes('go')) return Zap;
  if (name.includes('rust')) return Shield;
  if (name.includes('swift')) return Smartphone;
  if (name.includes('kotlin')) return Smartphone;
  
  // Frontend
  if (name.includes('react') || name.includes('next')) return Layers;
  if (name.includes('vue')) return Globe;
  if (name.includes('angular')) return Globe2;
  if (name.includes('html') || name.includes('css')) return Code2;
  if (name.includes('sass') || name.includes('scss')) return Palette;
  if (name.includes('tailwind')) return Palette;
  if (name.includes('bootstrap')) return Box;
  if (name.includes('material')) return Layers;
  
  // Backend
  if (name.includes('node') || name.includes('express')) return Server;
  if (name.includes('django')) return Cloud;
  if (name.includes('flask')) return CloudRain;
  if (name.includes('spring')) return CloudLightning;
  if (name.includes('laravel')) return CloudDrizzle;
  if (name.includes('rails')) return CloudSnow;
  
  // Database
  if (name.includes('sql') || name.includes('mysql') || name.includes('postgresql')) return Database;
  if (name.includes('mongodb') || name.includes('mongo')) return Database;
  if (name.includes('redis')) return MemoryStick;
  if (name.includes('firebase')) return CloudHail;
  
  // DevOps & Tools
  if (name.includes('git')) return GitBranch;
  if (name.includes('docker')) return Box;
  if (name.includes('kubernetes') || name.includes('k8s')) return Server;
  if (name.includes('aws') || name.includes('azure') || name.includes('gcp')) return Cloud;
  if (name.includes('ci/cd') || name.includes('jenkins')) return Settings;
  if (name.includes('webpack') || name.includes('vite')) return Wrench;
  if (name.includes('npm') || name.includes('yarn')) return Box;
  
  // Mobile
  if (name.includes('android')) return Smartphone;
  if (name.includes('ios')) return Smartphone;
  if (name.includes('react native')) return Smartphone;
  if (name.includes('flutter')) return Smartphone;
  
  // Testing
  if (name.includes('jest') || name.includes('mocha') || name.includes('cypress')) return TestTube;
  if (name.includes('testing')) return Bug;
  
  // Security
  if (name.includes('security') || name.includes('auth')) return Shield;
  if (name.includes('jwt') || name.includes('oauth')) return Lock;
  
  // General
  if (name.includes('api')) return Globe;
  if (name.includes('web') || name.includes('website')) return Globe2;
  if (name.includes('mobile')) return Smartphone;
  if (name.includes('desktop')) return Monitor;
  if (name.includes('design') || name.includes('ui') || name.includes('ux')) return Palette;
  if (name.includes('performance')) return Zap;
  if (name.includes('optimization')) return Rocket;
  
  // Default icons
  return Code2;
};

// Modern Skill Card Component
function SkillCard({ skill, index }: { skill: Skill; index: number }) {
  const iconProps = getSkillIcon(skill.name);
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.1,
        type: "spring",
        stiffness: 100
      }}
      viewport={{ once: true }}
      whileHover={{ 
        scale: 1.05,
        y: -5,
        transition: { duration: 0.3 }
      }}
      className="group relative"
    >
      {/* Glass morphism card */}
      <div className="relative p-6 rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 hover:bg-white/15 transition-all duration-300">
        {/* Gradient background */}
        <div 
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(135deg, ${skill.color}20 0%, ${skill.color}10 100%)`
          }}
        />
        
        {/* Icon container */}
        <motion.div
          animate={{
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: index * 0.2,
            ease: "easeInOut"
          }}
          className="relative z-10 w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${skill.color}, ${skill.color}80)`,
            boxShadow: `0 8px 32px ${skill.color}40`
          }}
        >
          {React.createElement(iconProps, {
            size: 32,
            className: "text-white drop-shadow-lg"
          })}
        </motion.div>
        
        {/* Skill name */}
        <h3 className="text-center font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-white transition-colors duration-300 relative z-10">
          {skill.name}
        </h3>
        
        {/* Category badge */}
        <div className="flex justify-center mb-3">
          <span 
            className="text-xs px-3 py-1 rounded-full font-medium relative z-10"
            style={{
              backgroundColor: `${skill.color}20`,
              color: skill.color,
              border: `1px solid ${skill.color}40`
            }}
          >
            {skill.category}
          </span>
        </div>
        
        {/* Progress bar */}
        <div className="relative z-10">
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
            <span>Proficiency</span>
            <span>{skill.level}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${skill.level}%` }}
              transition={{ 
                duration: 1.5, 
                delay: index * 0.1 + 0.5,
                ease: "easeOut"
              }}
              viewport={{ once: true }}
              className="h-full rounded-full relative overflow-hidden"
              style={{
                background: `linear-gradient(90deg, ${skill.color}, ${skill.color}CC)`
              }}
            >
              {/* Animated shine effect */}
              <motion.div
                animate={{
                  x: [-100, 200],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: index * 0.3,
                  ease: "linear"
                }}
                className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent"
              />
            </motion.div>
          </div>
        </div>
        
        {/* Hover glow effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"
          style={{
            boxShadow: `0 0 40px ${skill.color}60`
          }}
        />
      </div>
    </motion.div>
  );
}


export default function SkillsSection() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory] = useState('All');

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await fetch('/api/skills');
      const data = await response.json();
      setSkills(data);
    } catch (error) {
      console.error('Failed to fetch skills:', error);
    } finally {
      setLoading(false);
    }
  };

  
  const filteredSkills = selectedCategory === 'All' 
    ? skills 
    : skills.filter(skill => skill.category === selectedCategory);

  if (loading) {
    return (
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 800 }}>Skills</h2>
          <div className="text-center">Loading skills...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 " />
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: 0
            }}
            animate={{
              x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth],
              y: [Math.random() * window.innerHeight, Math.random() * window.innerHeight],
              scale: [0, 1, 0]
            }}
            transition={{
              duration: 20 + i * 5,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute w-32 h-32 rounded-full bg-linear-to-r from-blue-400/10 to-purple-400/10 blur-xl"
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 800 }}>
            Technical Skills
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>
            Here are the technologies I work with to bring ideas to life
          </p>
        </motion.div>

        {/* Skills Grid - Modern Card Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSkills.map((skill, index) => (
            <SkillCard key={skill._id || index} skill={skill} index={index} />
          ))}
        </div>

        {filteredSkills.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center py-16"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
              <Code2 size={32} className="text-gray-400" />
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No skills found for this category.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
