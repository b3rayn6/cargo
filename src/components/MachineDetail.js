import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Info, Truck, Tool, Weight, Zap, Maximize, ShoppingCart, ChevronLeft, ChevronRight as ChevronRightIcon, ZoomIn } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { CartContext } from '../context/CartContext';

const MachineDetail = ({ machine, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [activePart, setActivePart] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const { theme } = useContext(ThemeContext);
  const { addToCart } = useContext(CartContext);
  
  const tabs = [
    { id: 'overview', label: 'Descripción', icon: Info },
    { id: 'specs', label: 'Especificaciones', icon: Zap },
    { id: 'parts', label: 'Componentes', icon: Tool }
  ];

  const handleAddToCart = () => {
    addToCart(machine);
    onClose();
  };

  const getWhatsAppLink = () => {
    const message = `Hola, estoy interesado en la ${machine.name} (${machine.category}). ¿Podrían proporcionarme más información?`;
    return `https://wa.me/524424103721?text=${encodeURIComponent(message)}`;
  };

  const openImageViewer = (index) => {
    setCurrentImageIndex(index);
    setImageViewerOpen(true);
  };

  const closeImageViewer = () => {
    setImageViewerOpen(false);
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % machine.images.length);
  };

  const goToPrevImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + machine.images.length) % machine.images.length);
  };

  return (
    <motion.div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div 
        className="rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--bg-secondary)' }}
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25 }}
      >
        <div className="relative">
          <motion.img 
            src={machine.images && machine.images.length > 0 ? machine.images[currentImageIndex] : machine.image || "https://via.placeholder.com/800x400?text=No+Image"}
            alt={machine.name}
            className="w-full h-64 md:h-96 object-cover cursor-pointer"
            layoutId={`machine-image-${machine.id}`}
            onClick={() => openImageViewer(currentImageIndex)}
          />
          
          {machine.images && machine.images.length > 1 && (
            <>
              <motion.button
                className="absolute top-1/2 left-4 -translate-y-1/2 p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 transition"
                onClick={goToPrevImage}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronLeft className="w-6 h-6" />
              </motion.button>
              <motion.button
                className="absolute top-1/2 right-4 -translate-y-1/2 p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 transition"
                onClick={goToNextImage}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronRightIcon className="w-6 h-6" />
              </motion.button>
            </>
          )}

          <div className="absolute inset-0 gradient-overlay flex flex-col justify-between p-6">
            <div className="flex justify-between items-start">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <span className="inline-block px-3 py-1 bg-cargo-yellow text-black font-bold rounded-full text-sm">
                  {machine.category}
                </span>
              </motion.div>
              
              <motion.button
                className="bg-black bg-opacity-50 p-2 rounded-full text-white hover:bg-opacity-70 transition"
                onClick={onClose}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-6 h-6" />
              </motion.button>
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-4xl font-bold text-white mb-2">{machine.name}</h2>
              <p className="text-gray-200 text-lg max-w-2xl">{machine.description}</p>
            </motion.div>
          </div>
        </div>
        
        {/* Image Thumbnails */}
        {machine.images && machine.images.length > 1 && (
          <div className="flex justify-center gap-2 p-4 overflow-x-auto border-b" style={{ borderColor: 'var(--border-color)' }}>
            {machine.images.map((img, index) => (
              <motion.img
                key={index}
                src={img}
                alt={`Thumbnail ${index + 1}`}
                className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 ${
                  index === currentImageIndex ? 'border-cargo-yellow' : 'border-transparent'
                } transition-all duration-200`}
                onClick={() => setCurrentImageIndex(index)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              />
            ))}
          </div>
        )}

        <div className="flex border-b" style={{ borderColor: 'var(--border-color)' }}>
          {tabs.map((tab, index) => {
            const TabIcon = tab.icon;
            return (
              <motion.button
                key={tab.id}
                className={`flex-1 py-4 px-2 flex items-center justify-center gap-2 font-medium transition-all ${
                  activeTab === tab.id 
                    ? 'text-cargo-yellow border-b-2 border-cargo-yellow' 
                    : 'text-gray-400 hover:text-gray-200'
                }`}
                onClick={() => setActiveTab(tab.id)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                {TabIcon && <TabIcon className="w-5 h-5" />}
                <span>{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="mb-6">
                  <h3 className="text-2xl font-bold mb-3">Descripción General</h3>
                  <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
                    {machine.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Características Principales</h3>
                    <ul className="space-y-3">
                      {machine.features && machine.features.length > 0 ? (
                        machine.features.map((feature, index) => (
                          <motion.li 
                            key={index}
                            className="flex items-start gap-3"
                            style={{ color: 'var(--text-secondary)' }}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <ChevronRight className="w-5 h-5 text-cargo-yellow flex-shrink-0 mt-1" />
                            <span>{feature}</span>
                          </motion.li>
                        ))
                      ) : (
                        <li className="text-gray-400">No hay características disponibles</li>
                      )}
                    </ul>
                  </div>
                  
                  <motion.div 
                    className="rounded-xl p-6 rotate-3d"
                    style={{ backgroundColor: 'rgba(128, 128, 128, 0.1)' }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <h3 className="text-xl font-bold mb-4">Especificaciones Clave</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {machine.specs && Object.entries(machine.specs).slice(0, 4).map(([key, value]) => (
                        <div key={key} className="spec-item p-3 rounded-lg" style={{ backgroundColor: 'rgba(128, 128, 128, 0.1)' }}>
                          <span className="block text-gray-400 text-sm">{key}</span>
                          <span className="block font-bold">{value}</span>
                        </div>
                      ))}
                      {(!machine.specs || Object.keys(machine.specs).length === 0) && (
                        <div className="col-span-2 text-gray-400">No hay especificaciones disponibles</div>
                      )}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
            
            {activeTab === 'specs' && (
              <motion.div
                key="specs"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-2xl font-bold mb-6">Especificaciones Técnicas</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {machine.specs && Object.entries(machine.specs).map(([key, value], index) => {
                    // Determine icon based on spec type
                    let SpecIcon = Info;
                    if (key.toLowerCase().includes('weight')) SpecIcon = Weight;
                    else if (key.toLowerCase().includes('capacity')) SpecIcon = Truck;
                    else if (key.toLowerCase().includes('power')) SpecIcon = Zap;
                    else if (key.toLowerCase().includes('reach') || key.toLowerCase().includes('depth')) SpecIcon = Maximize;
                    
                    // Format key for display
                    const formattedKey = key
                      .replace(/([A-Z])/g, ' $1')
                      .replace(/^./, str => str.toUpperCase())
                      .replace(/([a-z])([A-Z])/g, '$1 $2');
                    
                    return (
                      <motion.div
                        key={key}
                        className="spec-animation-container"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <motion.div 
                          className="spec-animation flex items-center p-4 rounded-xl transition-all duration-300"
                          style={{ backgroundColor: 'rgba(128, 128, 128, 0.1)' }}
                          whileHover={{ 
                            scale: 1.02,
                            backgroundColor: "rgba(255, 204, 0, 0.1)" 
                          }}
                        >
                          <div className="p-3 rounded-lg mr-4" style={{ backgroundColor: 'rgba(128, 128, 128, 0.2)' }}>
                            <SpecIcon className="w-6 h-6 text-cargo-yellow" />
                          </div>
                          <div>
                            <span className="block text-gray-400 text-sm">{formattedKey}</span>
                            <span className="block font-bold text-lg">{value}</span>
                          </div>
                        </motion.div>
                      </motion.div>
                    );
                  })}
                  {(!machine.specs || Object.keys(machine.specs).length === 0) && (
                    <div className="col-span-2 text-center py-8 text-gray-400">
                      No hay especificaciones técnicas disponibles
                    </div>
                  )}
                </div>
              </motion.div>
            )}
            
            {activeTab === 'parts' && (
              <motion.div
                key="parts"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <h3 className="text-2xl font-bold mb-2">Componentes Principales</h3>
                <p style={{ color: 'var(--text-secondary)' }} className="mb-6">Selecciona un componente para ver más detalles</p>
                
                {machine.parts && machine.parts.length > 0 ? (
                  <div className="relative">
                    <div className="relative h-[400px] overflow-hidden rounded-xl">
                      <img 
                        src={machine.images && machine.images.length > 0 ? machine.images[0] : machine.image || "https://via.placeholder.com/800x400?text=No+Image"}
                        alt={machine.name} 
                        className="w-full h-full object-cover"
                      />
                      
                      {machine.parts.map((part, index) => {
                        // Position dots at different locations on the image
                        const positions = [
                          { top: '20%', left: '30%' },
                          { top: '40%', left: '60%' },
                          { top: '70%', left: '40%' }
                        ];
                        const pos = positions[index % positions.length];
                        
                        return (
                          <motion.div
                            key={part.name}
                            className="part-highlight absolute"
                            style={pos}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: index * 0.2 }}
                          >
                            <motion.button
                              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                activePart === part.name 
                                  ? 'bg-cargo-yellow text-black' 
                                  : 'bg-black bg-opacity-70 text-white border-2 border-cargo-yellow'
                              }`}
                              onClick={() => setActivePart(part.name)}
                              whileHover={{ scale: 1.2 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              {index + 1}
                            </motion.button>
                          </motion.div>
                        );
                      })}
                    </div>
                    
                    <AnimatePresence>
                      {activePart && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 20 }}
                          className="mt-6 p-6 rounded-xl"
                          style={{ backgroundColor: 'rgba(128, 128, 128, 0.1)' }}
                        >
                          {machine.parts.map(part => {
                            if (part.name === activePart) {
                              return (
                                <div key={part.name} className="flex flex-col md:flex-row gap-6">
                                  <div className="md:w-1/3">
                                    <img 
                                      src={part.image || "https://via.placeholder.com/400x300?text=No+Image"}
                                      alt={part.name} 
                                      className="w-full h-48 object-cover rounded-lg"
                                    />
                                  </div>
                                  <div className="md:w-2/3">
                                    <h4 className="text-xl font-bold text-cargo-yellow mb-2">{part.name}</h4>
                                    <p style={{ color: 'var(--text-secondary)' }}>{part.description}</p>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400">
                    No hay componentes disponibles para este producto
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="p-6 border-t flex flex-col sm:flex-row gap-4" style={{ borderColor: 'var(--border-color)' }}>
          <motion.button
            className="flex-1 py-3 bg-cargo-yellow text-black font-bold rounded-lg hover:bg-yellow-500 transition duration-300 flex items-center justify-center gap-2"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="w-5 h-5" />
            AÑADIR AL CARRITO
          </motion.button>
          
          <motion.a
            href={getWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition duration-300 flex items-center justify-center gap-2"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            CONSULTAR POR WHATSAPP
          </motion.a>
        </div>
      </motion.div>

      {/* Image Viewer */}
      <AnimatePresence>
        {imageViewerOpen && machine.images && machine.images.length > 0 && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-90"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              className="absolute top-4 right-4 p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 z-10"
              onClick={closeImageViewer}
            >
              <X className="w-6 h-6" />
            </motion.button>

            <motion.button
              className="absolute left-4 p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 z-10"
              onClick={goToPrevImage}
            >
              <ChevronLeft className="w-8 h-8" />
            </motion.button>

            <motion.button
              className="absolute right-4 p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 z-10"
              onClick={goToNextImage}
            >
              <ChevronRightIcon className="w-8 h-8" />
            </motion.button>

            <motion.img
              key={currentImageIndex}
              src={machine.images[currentImageIndex]}
              alt={`Product Image ${currentImageIndex + 1}`}
              className="max-w-[90vw] max-h-[90vh] object-contain"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default MachineDetail;