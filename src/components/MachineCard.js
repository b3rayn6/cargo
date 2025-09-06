import React, { useContext } from 'react';
import { motion } from 'framer-motion';
import { ThemeContext } from '../context/ThemeContext';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, Eye } from 'lucide-react';

const MachineCard = ({ machine, onClick }) => {
  const { theme } = useContext(ThemeContext);
  const { addToCart } = useContext(CartContext);
  
  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(machine);
  };
  
  return (
    <motion.div 
      className="machine-card rounded-xl overflow-hidden"
      whileHover={{ 
        y: -10,
        boxShadow: theme === 'dark' 
          ? "0 20px 25px -5px rgba(255, 204, 0, 0.2), 0 10px 10px -5px rgba(255, 204, 0, 0.1)"
          : "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
      }}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative overflow-hidden h-64">
        <motion.img 
          src={machine.images && machine.images.length > 0 ? machine.images[0] : machine.image || "https://via.placeholder.com/400x400?text=No+Image"}
          alt={machine.name}
          className="w-full h-full object-cover"
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.5 }}
        />
        <div className="absolute inset-0 gradient-overlay flex items-end p-6">
          <div>
            <span className="text-sm font-medium text-cargo-yellow uppercase tracking-wider">
              {machine.category}
            </span>
            <h3 className="text-2xl font-bold text-white mt-1">{machine.name}</h3>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <p className="text-gray-300 mb-4">{machine.description}</p>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          {machine.specs && Object.entries(machine.specs).slice(0, 4).map(([key, value]) => (
            <div key={key} className="spec-item p-3 rounded-lg">
              <span className="block text-gray-400 text-sm">{key}</span>
              <span className="block font-bold">{value}</span>
            </div>
          ))}
          {(!machine.specs || Object.keys(machine.specs).length === 0) && (
            <div className="col-span-2 text-gray-400">No hay especificaciones</div>
          )}
        </div>
        
        <div className="space-y-3">
          <motion.button
            className="w-full py-3 bg-cargo-yellow text-black font-bold rounded-lg hover:bg-yellow-500 transition duration-300 flex items-center justify-center gap-2"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onClick(machine)}
          >
            <Eye className="w-5 h-5" />
            VER DETALLES
          </motion.button>
          
          <motion.button
            className="w-full py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition duration-300 flex items-center justify-center gap-2"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="w-5 h-5" />
            AÑADIR AL CARRITO
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default MachineCard;