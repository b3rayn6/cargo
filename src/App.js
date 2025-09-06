import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import IntroVideo from './components/IntroVideo';
import Catalog from './components/Catalog';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import Cart from './components/Cart';

const App = () => {
  const [machines, setMachines] = useState([]); // State to hold machines fetched from DB

  return (
    <ThemeProvider>
      <CartProvider>
        <div className="min-h-screen">
          <Navbar />
          <IntroVideo onProductChange={setMachines} /> {/* Pass setMachines to IntroVideo for AdminPanel */}
          <Catalog machines={machines} setMachines={setMachines} /> {/* Pass machines and setMachines to Catalog */}
          <Footer />
          <WhatsAppButton phone="524424103721" />
          <Cart />
        </div>
      </CartProvider>
    </ThemeProvider>
  );
};

export default App;