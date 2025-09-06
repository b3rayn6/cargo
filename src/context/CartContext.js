import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    // Check if cart is stored in localStorage
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    // Save cart to localStorage when it changes
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (machine) => {
    setCart(prevCart => {
      // Check if the machine is already in the cart
      const existingItem = prevCart.find(item => item.id === machine.id);
      
      if (existingItem) {
        // If it exists, increase the quantity
        return prevCart.map(item => 
          item.id === machine.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      } else {
        // If it doesn't exist, add it with quantity 1
        return [...prevCart, { ...machine, quantity: 1 }];
      }
    });
    
    // Show cart notification
    setIsCartOpen(true);
  };

  const removeFromCart = (machineId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== machineId));
  };

  const updateQuantity = (machineId, quantity) => {
    if (quantity < 1) return;
    
    setCart(prevCart => 
      prevCart.map(item => 
        item.id === machineId 
          ? { ...item, quantity } 
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price || 0) * item.quantity, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const toggleCart = () => {
    setIsCartOpen(!isCartOpen);
  };

  return (
    <CartContext.Provider 
      value={{ 
        cart, 
        addToCart, 
        removeFromCart, 
        updateQuantity, 
        clearCart, 
        getCartTotal, 
        getCartCount,
        isCartOpen,
        toggleCart,
        setIsCartOpen
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartProvider;