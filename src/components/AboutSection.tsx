'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import aboutImg from '@/assets/aboutImg.png'
interface PersonalInfo {
  name: string;
  title: string;
  bio: string;
  email: string;
  location: string;
}

interface Experience {
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string[];
  technologies: string[];
}

interface Education {
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
  gpa?: string;
}

interface AboutData {
  _id?: string;
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  createdAt?: string;
  updatedAt?: string;
}

export default function AboutSection() {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAboutData = async () => {
      try {
        const response = await fetch('/api/personal');
        const data = await response.json();
        if (data && data.personalInfo) {
          setAboutData(data);
        }
      } catch (error) {
        console.error('Error fetching about data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAboutData();
  }, []);

  if (loading) {
    return (
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded mb-4"></div>
            <div className="h-4 bg-gray-300 rounded max-w-3xl mx-auto mb-8"></div>
          </div>
        </div>
      </section>
    );
  }

  if (!aboutData) {
    return null;
  }

  const formatPeriod = (startDate: string, endDate?: string, current?: boolean) => {
    const start = new Date(startDate).getFullYear();
    if (current) {
      return `${start} - Present`;
    }
    const end = endDate ? new Date(endDate).getFullYear() : 'Present';
    return `${start} - ${end}`;
  };

  return (
    <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 800 }}>
            About Me
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>
            {aboutData.personalInfo.bio}
          </p>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-20">
          {/* About Image */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative w-full h-[500px] rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src={aboutImg}
                alt={aboutData.personalInfo.name}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent"></div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="absolute -bottom-6 -right-6 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-xl"
            >
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700 }}>
                  {aboutData.personalInfo.name}
                </div>
                <div className="text-blue-600 dark:text-blue-400 font-medium" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 500 }}>
                  {aboutData.personalInfo.title}
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Personal Info & Stats */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="space-y-8"
          >
            {/* Quick Info */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="flex items-center space-x-4"
              >
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>Location</div>
                  <div className="text-lg font-medium text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 500 }}>{aboutData.personalInfo.location}</div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="flex items-center space-x-4"
              >
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>Email</div>
                  <div className="text-lg font-medium text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 500 }}>{aboutData.personalInfo.email}</div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="flex items-center space-x-4"
              >
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A9.002 9.002 0 0112 21a9.002 9.002 0 01-9-9.255A9.002 9.002 0 0112 3a9.002 9.002 0 019 9.255z" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>Status</div>
                  <div className="text-lg font-medium text-green-600 dark:text-green-400" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 500 }}>Open to opportunities</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Experience & Education Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Experience */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700 }}>
              <span className="w-2 h-8 bg-blue-600 dark:bg-blue-400 mr-4 rounded-full"></span>
              Experience
            </h3>
            <div className="space-y-8">
              {aboutData.experience.map((exp, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.9 + index * 0.1 }}
                  className="relative pl-8 border-l-2 border-gray-200 dark:border-gray-700"
                >
                  <div className="absolute -left-2 top-0 w-4 h-4 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
                  <div className="mb-2">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 600 }}>{exp.title}</h4>
                    <p className="text-blue-600 dark:text-blue-400 font-medium" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 500 }}>{exp.company}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>
                      {formatPeriod(exp.startDate, exp.endDate, exp.current)}
                    </p>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>{exp.description.join(' ')}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Education */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 flex items-center" style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 700 }}>
              <span className="w-2 h-8 bg-green-600 dark:bg-green-400 mr-4 rounded-full"></span>
              Education
            </h3>
            <div className="space-y-8">
              {aboutData.education.map((edu, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.6, delay: 1.0 + index * 0.1 }}
                  className="relative pl-8 border-l-2 border-gray-200 dark:border-gray-700"
                >
                  <div className="absolute -left-2 top-0 w-4 h-4 bg-green-600 dark:bg-green-400 rounded-full"></div>
                  <div className="mb-2">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 600 }}>{edu.degree}</h4>
                    <p className="text-green-600 dark:text-green-400 font-medium" style={{ fontFamily: 'var(--font-poppins)', fontWeight: 500 }}>{edu.school}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}>
                      {formatPeriod(edu.startDate, edu.endDate, edu.current)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
