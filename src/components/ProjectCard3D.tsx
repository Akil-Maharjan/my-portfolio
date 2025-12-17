'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Github, ArrowLeft, ArrowRight } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { Suspense } from 'react';
import Image from 'next/image';

interface Project {
  _id?: string;
  title: string;
  description: string;
  longDescription?: string;
  image: string;
  subImages?: string[];
  imageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  technologies: string[];
  category: 'Web App' | 'Mobile App' | 'API' | 'Tool' | 'Other';
  featured: boolean;
  status: 'completed' | 'in-progress' | 'planned';
  tags: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

// 3D Floating Icon Component
function FloatingIcon({ color, isHovered }: { color: string; isHovered: boolean }) {
  return (
    <Float speed={isHovered ? 4 : 2} rotationIntensity={isHovered ? 3 : 1.5} floatIntensity={isHovered ? 1 : 0.6}>
      <mesh>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color} 
          emissiveIntensity={isHovered ? 0.8 : 0.5}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>
    </Float>
  );
}

// Helper function to generate random particles (called outside render)
const generateParticles = () => {
  return [...Array(20)].map(() => ({
    x: Math.random() * 100 - 50,
    y: Math.random() * 100 - 50,
    duration: 3 + Math.random() * 2,
    delay: Math.random() * 2,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`
  }));
};

export default function ProjectCard3D({ project, index }: { project: Project; index: number }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const isMobile = typeof window !== 'undefined' && 'ontouchstart' in window;

  // Generate random particle positions and animations once using useMemo
  const particles = useMemo(() => generateParticles(), []);

  // Combine main image with sub-images for rotation
  const allImages = project.subImages && project.subImages.length > 0 
    ? [project.image, ...project.subImages]
    : [
        project.image,
        // Demo subImages for testing - remove these when real subImages are added
        "https://picsum.photos/seed/project1/400/300.jpg",
        "https://picsum.photos/seed/project2/400/300.jpg",
        "https://picsum.photos/seed/project3/400/300.jpg"
      ];

  // Global image change for synchronized image rotation
  const handleGlobalImageChange = () => {
    // Dispatch custom event for all cards to change images together
    const event = new CustomEvent('globalImageChange', { detail: {} });
    window.dispatchEvent(event);
  };

  // Listen for global image change events
  useEffect(() => {
    const handleGlobalImageChangeEvent = () => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % allImages.length);
    };

    window.addEventListener('globalImageChange', handleGlobalImageChangeEvent as EventListener);
    
    return () => {
      window.removeEventListener('globalImageChange', handleGlobalImageChangeEvent as EventListener);
    };
  }, [allImages.length]);

  // No auto-animation - only image rotation

  // Master timer for synchronized image rotation (only runs on first card)
  useEffect(() => {
    // Only the first card (index 0) controls the global timing
    if (index !== 0 || isFlipped || allImages.length <= 1) return;

    const interval = setInterval(() => {
      handleGlobalImageChange();
    }, 5000);

    return () => clearInterval(interval);
  }, [isFlipped, allImages.length, index]);

  const handleMouseEnter = () => {
    if (isMobile) return;
    setIsHovering(true);
    // Only flip this card, not all cards
    setIsFlipped(true);
  };

  const handleMouseLeave = () => {
    if (isMobile) return;
    setIsHovering(false);
    // Don't reset image index - let rotation continue
    // Only flip this card back, not all cards
    setIsFlipped(false);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Only flip on mobile/touch devices
    if (isMobile) {
      e.preventDefault();
      setIsFlipped(!isFlipped);
    }
  };

  const handleLinkClick = (e: React.MouseEvent) => {
    // Stop event propagation to prevent card flip when clicking links
    e.stopPropagation();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, rotateY: -180 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ duration: 1.2, delay: index * 0.15 }}
      className="relative w-full h-80 sm:h-96 perspective-1000"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleCardClick}
      id={`project-card-${index}`}
    >
      {/* 3D Card Container */}
      <motion.div
        className="relative w-full h-full preserve-3d cursor-pointer"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        
        {/* FRONT SIDE - Image Display */}
        <motion.div
          className="absolute inset-0 w-full h-full backface-hidden rounded-2xl overflow-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* Glass morphism background with gradient */}
          <div className="absolute inset-0 bg-linear-to-br from-blue-600/20 via-purple-600/20 to-pink-600/20 backdrop-blur-xl border border-white/10 rounded-2xl">
            {/* Animated gradient overlay */}
            <motion.div
              animate={{
                background: [
                  'linear-gradient(45deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1))',
                  'linear-gradient(135deg, rgba(147, 51, 234, 0.1), rgba(236, 72, 153, 0.1))',
                  'linear-gradient(225deg, rgba(236, 72, 153, 0.1), rgba(59, 130, 246, 0.1))',
                  'linear-gradient(315deg, rgba(59, 130, 246, 0.1), rgba(147, 51, 234, 0.1))',
                ]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-2xl"
            />
          </div>

          {/* 3D Canvas Overlay */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
              <Suspense fallback={null}>
                <ambientLight intensity={0.3} />
                <pointLight position={[5, 5, 5]} intensity={0.8} />
                <FloatingIcon color={project.featured ? "#f59e0b" : "#3b82f6"} isHovered={isHovering} />
                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={isHovering ? 5 : 2} />
              </Suspense>
            </Canvas>
          </div>

          {/* Main Image with Rotation */}
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <motion.div
              key={currentImageIndex}
              initial={{ opacity: 0, scale: 0.9, rotateY: 90 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="relative w-full h-full rounded-xl overflow-hidden"
            >
              {typeof allImages[currentImageIndex] === 'string' && allImages[currentImageIndex].startsWith('http') ? (
                <Image 
                  src={allImages[currentImageIndex]} 
                  alt={`${project.title} - Image ${currentImageIndex + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-blue-500/20 to-purple-600/20 rounded-xl">
                  <div className="text-white text-4xl sm:text-6xl font-bold opacity-60">
                    {project.title.charAt(0)}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Image Indicators */}
          {allImages.length > 1 && (
            <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-2">
              {allImages.map((_, idx) => (
                <motion.div
                  key={idx}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    idx === currentImageIndex 
                      ? 'bg-white scale-150 shadow-lg shadow-white/50' 
                      : 'bg-white/40 hover:bg-white/60'
                  }`}
                  whileHover={{ scale: 1.5 }}
                />
              ))}
            </div>
          )}

          {/* Featured Badge */}
          {project.featured && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="absolute top-4 right-4 bg-linear-to-r from-yellow-400 to-orange-500 text-black px-3 py-1 rounded-full text-sm font-bold shadow-lg"
              style={{ fontFamily: 'var(--font-poppins)', fontWeight: 700 }}
            >
              Featured
            </motion.div>
          )}

          {/* Flip Hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            className="absolute bottom-4 right-4 text-white/80 text-xs flex items-center gap-1"
          >
            <ArrowRight size={12} />
            Click to flip
          </motion.div>
        </motion.div>

        {/* BACK SIDE - Details */}
        <motion.div
          className="absolute inset-0 w-full h-full backface-hidden rounded-2xl overflow-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)'
          }}
        >
          {/* Glass morphism background */}
          <div className="absolute inset-0 bg-linear-to-br from-slate-900/90 via-purple-900/90 to-slate-900/90 backdrop-blur-xl border border-white/20 rounded-2xl">
            {/* Animated particles effect */}
            <div className="absolute inset-0">
              {particles.map((particle, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-white/30 rounded-full"
                  animate={{
                    x: [0, particle.x],
                    y: [0, particle.y],
                    opacity: [0, 1, 0]
                  }}
                  transition={{
                    duration: particle.duration,
                    repeat: Infinity,
                    delay: particle.delay
                  }}
                  style={{
                    left: particle.left,
                    top: particle.top
                  }}
                />
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="relative z-10 p-6 h-full flex flex-col justify-between">
            {/* Header */}
            <div>
              <motion.h3
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-2xl font-bold text-white mb-3"
                style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 800 }}
              >
                {project.title}
              </motion.h3>
              
              <motion.p
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-gray-300 text-sm mb-4 line-clamp-3"
                style={{ fontFamily: 'var(--font-inter)', fontWeight: 400 }}
              >
                {project.description}
              </motion.p>
            </div>

            {/* Tags */}
            <div className="mb-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap gap-2"
              >
                {project.technologies.slice(0, 4).map((tech, techIndex) => (
                  <motion.span
                    key={techIndex}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.4 + techIndex * 0.1 }}
                    className="px-3 py-1 bg-linear-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 text-blue-300 text-xs rounded-full backdrop-blur-sm"
                    style={{ fontFamily: 'var(--font-poppins)', fontWeight: 500 }}
                  >
                    {tech}
                  </motion.span>
                ))}
                {project.technologies.length > 4 && (
                  <span className="px-3 py-1 bg-white/10 text-gray-400 text-xs rounded-full">
                    +{project.technologies.length - 4}
                  </span>
                )}
              </motion.div>
            </div>

            {/* Action Links */}
            <div className="flex gap-3">
              {project.githubUrl && (
                <motion.a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLinkClick}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-gray-700/50 to-gray-600/50 border border-gray-500/30 text-white rounded-lg backdrop-blur-sm hover:from-gray-600/50 hover:to-gray-500/50 transition-all"
                  style={{ fontFamily: 'var(--font-poppins)', fontWeight: 600 }}
                >
                  <Github size={16} />
                  <span className="text-sm">Code</span>
                </motion.a>
              )}
              {project.liveUrl && (
                <motion.a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLinkClick}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-blue-600/50 to-purple-600/50 border border-blue-400/30 text-white rounded-lg backdrop-blur-sm hover:from-blue-500/50 hover:to-purple-500/50 transition-all"
                  style={{ fontFamily: 'var(--font-poppins)', fontWeight: 600 }}
                >
                  <ExternalLink size={16} />
                  <span className="text-sm">Live Demo</span>
                </motion.a>
              )}
            </div>

            {/* Back hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
              className="absolute bottom-4 right-4 text-white/60 text-xs flex items-center gap-1"
            >
              <ArrowLeft size={12} />
              Click back
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

