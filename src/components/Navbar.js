import React, { useContext, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ThemeContext } from '../context/ThemeContext';
import { CartContext } from '../context/CartContext';
import { Sun, Moon, Phone, Mail, Menu, X, ShoppingCart } from 'lucide-react';

const Navbar = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { getCartCount, toggleCart } = useContext(CartContext);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);

  return (
    <motion.nav
      className={`navbar fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2 shadow-lg' : 'py-4'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <motion.div 
            className="flex items-center"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <img 
              src="https://utfs.io/f/2vMRHqOYUHc0blnGHJKDNMSTyYFBwi9AfJR5ZG84XoHxg1c6" 
              alt="Cargo Maquinaria Logo" 
              className="h-14 mr-4"
            />
          </motion.div>

          <div className="hidden md:flex items-center space-x-8">
            <motion.div 
              className="flex items-center space-x-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <a href="#" className="font-medium hover:text-cargo-yellow transition-colors">Inicio</a>
              <a href="#catalog-section" className="font-medium hover:text-cargo-yellow transition-colors">Catálogo</a>
              <a href="#" className="font-medium hover:text-cargo-yellow transition-colors">Servicios</a>
              <a href="#" className="font-medium hover:text-cargo-yellow transition-colors">Contacto</a>
            </motion.div>

            <motion.div 
              className="flex items-center space-x-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <a href="tel:4424103721" className="contact-info-item">
                <Phone className="w-4 h-4" />
                <span className="text-sm">(442) 410 3721</span>
              </a>
              <a href="mailto:ventas@cargomaquinaria.com" className="contact-info-item">
                <Mail className="w-4 h-4" />
                <span className="text-sm">ventas@cargomaquinaria.com</span>
              </a>
              <button
                onClick={toggleCart}
                className="relative p-2 hover:text-cargo-yellow transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {getCartCount() > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {getCartCount()}
                  </span>
                )}
              </button>
              <div 
                className={`theme-switch ${theme === 'light' ? 'light' : ''}`}
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                <span className="sr-only">Toggle theme</span>
              </div>
            </motion.div>
          </div>

          <div className="md:hidden flex items-center space-x-4">
            <button
              onClick={toggleCart}
              className="relative p-2 hover:text-cargo-yellow transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {getCartCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </button>
            <div 
              className={`theme-switch ${theme === 'light' ? 'light' : ''}`}
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              <span className="sr-only">Toggle theme</span>
            </div>
            
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-opacity-20 hover:bg-opacity-30 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <motion.div 
          className="md:hidden absolute top-full left-0 right-0 bg-cargo-yellow text-black"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="container mx-auto px-4 py-4 flex flex-col space-y-4">
            <a href="#" className="py-2 font-medium">Inicio</a>
            <a href="#catalog-section" className="py-2 font-medium">Catálogo</a>
            <a href="#" className="py-2 font-medium">Servicios</a>
            <a href="#" className="py-2 font-medium">Contacto</a>
            <div className="pt-2 border-t border-black border-opacity-20">
              <a href="tel:4424103721" className="py-2 flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>(442) 410 3721</span>
              </a>
              <a href="mailto:ventas@cargomaquinaria.com" className="py-2 flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>ventas@cargomaquinaria.com</span>
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;