import React, { useEffect, useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import ImageCarousel from './ImageCarousel';
import AdminPanel from './AdminPanel';

const IntroVideo = ({ onProductChange }) => {
  const { theme } = useContext(ThemeContext);
  const [clickCount, setClickCount] = useState(0);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [lastClickTime, setLastClickTime] = useState(0);
  
  const scrollToContent = () => {
    document.getElementById('catalog-section').scrollIntoView({ 
      behavior: 'smooth' 
    });
  };

  const handleTitleClick = () => {
    const currentTime = new Date().getTime();
    
    // Reset click count if more than 1 second has passed since last click
    if (currentTime - lastClickTime > 1000) {
      setClickCount(1);
    } else {
      setClickCount(prevCount => prevCount + 1);
    }
    
    setLastClickTime(currentTime);
  };

  // Check for triple click to open admin panel
  useEffect(() => {
    if (clickCount === 3) {
      setIsAdminOpen(true);
      setClickCount(0);
    }
  }, [clickCount]);

  // Get all unique categories for the admin panel
  const categories = [
    "BARREDORAS DE CARRETERA",
    "VIBROCOMPACTADOR SENCILLO",
    "CARGADORES",
    "EXCAVADORAS",
    "RETROEXCAVADORAS",
    "CAMION ORQUESTA",
    "LOWBOY (CAMA BAJA)",
    "ELEVADORES PLATAFORMAS"
  ];

  return (
    <div className="video-container">
      {/* Carrusel de imágenes */}
      <ImageCarousel />
      
      <div className="video-overlay">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="container mx-auto px-4 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              duration: 0.8, 
              delay: 0.2,
              type: "spring",
              stiffness: 200
            }}
            className="mb-6"
          >
            <img 
              src="https://utfs.io/f/2vMRHqOYUHc0blnGHJKDNMSTyYFBwi9AfJR5ZG84XoHxg1c6" 
              alt="Cargo Maquinaria Logo" 
              className="h-32 mx-auto object-contain"
              style={{ filter: 'drop-shadow(0 0 10px rgba(255, 204, 0, 0.5))' }}
            />
          </motion.div>
          
          <motion.h1 
            className="text-5xl md:text-7xl font-bold mb-4 text-shadow cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            onClick={handleTitleClick}
          >
            POTENCIA <span className="cargo-yellow">IMPARABLE</span>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-gray-200"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.3 }}
          >
            Maquinaria pesada CAT diseñada para superar los desafíos más exigentes
          </motion.p>
          
          <motion.button
            className="bg-cargo-yellow text-black font-bold py-3 px-8 rounded-full text-lg hover:bg-yellow-500 transition duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 1.6 }}
            onClick={scrollToContent}
          >
            DESCUBRIR AHORA
          </motion.button>
        </motion.div>
        
        <motion.div 
          className="scroll-down"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          onClick={scrollToContent}
        >
          <ChevronDown className="w-10 h-10 text-white cursor-pointer" />
        </motion.div>
      </div>
      
      {/* Admin Panel */}
      <AdminPanel 
        isOpen={isAdminOpen} 
        onClose={() => setIsAdminOpen(false)} 
        categories={categories}
        onProductChange={onProductChange}
      />
    </div>
  );
};

export default IntroVideo;