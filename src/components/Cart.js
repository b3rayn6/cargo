import React, { useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CartContext } from '../context/CartContext';
import { X, ShoppingCart, Plus, Minus, Trash } from 'lucide-react';

const Cart = () => {
  const { 
    cart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    getCartCount, 
    getCartTotal,
    isCartOpen, 
    toggleCart 
  } = useContext(CartContext);

  const getWhatsAppLink = () => {
    const items = cart.map(item => 
      `• ${item.quantity}x ${item.name} (${item.category}) - $${item.price.toLocaleString()}`
    ).join('\n');
    
    const total = getCartTotal().toLocaleString();
    
    const message = `Hola, estoy interesado en comprar los siguientes productos:\n\n${items}\n\nTotal estimado: $${total}\n\nPor favor, contáctenme para finalizar mi compra.`;
    
    return `https://wa.me/524424103721?text=${encodeURIComponent(message)}`;
  };

  return (
    <>
      {/* Cart Button */}
      <motion.button
        className="fixed top-24 right-6 z-40 bg-cargo-yellow text-black p-3 rounded-full shadow-lg flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleCart}
      >
        <ShoppingCart className="w-6 h-6" />
        {getCartCount() > 0 && (
          <motion.span
            className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
          >
            {getCartCount()}
          </motion.span>
        )}
      </motion.button>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-black bg-opacity-50"
              onClick={toggleCart}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Cart Panel */}
            <motion.div
              className="relative w-full max-w-md h-full overflow-y-auto"
              style={{ backgroundColor: 'var(--bg-secondary)' }}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Tu Carrito</h2>
                  <button
                    onClick={toggleCart}
                    className="p-2 rounded-full hover:bg-gray-800 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {cart.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-400">Tu carrito está vacío</p>
                    <button
                      onClick={toggleCart}
                      className="mt-4 px-6 py-2 bg-cargo-yellow text-black font-medium rounded-lg hover:bg-yellow-500 transition-colors"
                    >
                      Continuar Comprando
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4 mb-8">
                      {cart.map((item) => (
                        <motion.div
                          key={item.id}
                          className="flex items-center gap-4 p-3 rounded-lg"
                          style={{ backgroundColor: 'rgba(128, 128, 128, 0.1)' }}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          layout
                        >
                          <img
                            src={item.images && item.images.length > 0 ? item.images[0] : item.image}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium">{item.name}</h3>
                            <p className="text-sm text-gray-400">{item.category}</p>
                            <p className="text-sm font-bold text-cargo-yellow">${item.price.toLocaleString()}</p>
                            <div className="flex items-center mt-2">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="p-1 rounded-full hover:bg-gray-700 transition-colors"
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="mx-2 min-w-[30px] text-center">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="p-1 rounded-full hover:bg-gray-700 transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                          >
                            <Trash className="w-5 h-5" />
                          </button>
                        </motion.div>
                      ))}
                    </div>

                    <div className="border-t pt-4 mt-4" style={{ borderColor: 'var(--border-color)' }}>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-bold">Total:</span>
                        <span className="text-lg font-bold text-cargo-yellow">${getCartTotal().toLocaleString()}</span>
                      </div>
                      <button
                        onClick={clearCart}
                        className="w-full py-2 border border-gray-600 rounded-lg text-gray-400 hover:bg-gray-800 transition-colors mb-3"
                      >
                        Vaciar Carrito
                      </button>
                      <a
                        href={getWhatsAppLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full py-3 bg-green-600 text-white font-medium rounded-lg text-center hover:bg-green-700 transition-colors"
                      >
                        Finalizar Compra por WhatsApp
                      </a>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Cart;