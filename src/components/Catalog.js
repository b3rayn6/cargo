import React, { useState, useContext, useEffect } from 'react';
import { motion } from 'framer-motion';
import MachineCard from './MachineCard';
import MachineDetail from './MachineDetail';
import { ThemeContext } from '../context/ThemeContext';
import { supabase } from '../supabaseClient';

const Catalog = ({ machines, setMachines }) => {
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [filter, setFilter] = useState('all');
  const { theme } = useContext(ThemeContext);
  
  // Fetch machines from Supabase
  useEffect(() => {
    const fetchMachines = async () => {
      const { data: machinesData, error: machinesError } = await supabase
        .from('machines')
        .select('*');

      if (machinesError) {
        console.error('Error fetching machines:', machinesError);
        return;
      }

      const { data: imagesData, error: imagesError } = await supabase
        .from('machine_images')
        .select('*');

      if (imagesError) {
        console.error('Error fetching images:', imagesError);
        return;
      }

      const { data: specsData, error: specsError } = await supabase
        .from('machine_specs')
        .select('*');

      if (specsError) {
        console.error('Error fetching specs:', specsError);
        return;
      }

      const { data: featuresData, error: featuresError } = await supabase
        .from('machine_features')
        .select('*');

      if (featuresError) {
        console.error('Error fetching features:', featuresError);
        return;
      }

      const combinedProducts = machinesData.map(machine => {
        const machineImages = imagesData.filter(img => img.machine_id === machine.id).sort((a, b) => a.order_index - b.order_index).map(img => img.url);
        const machineSpecs = specsData.filter(spec => spec.machine_id === machine.id).reduce((acc, spec) => {
          acc[spec.spec_key] = spec.spec_value;
          return acc;
        }, {});
        const machineFeatures = featuresData.filter(feature => feature.machine_id === machine.id).map(feature => feature.feature_text);

        return {
          ...machine,
          images: machineImages,
          specs: machineSpecs,
          features: machineFeatures,
          parts: [] // Placeholder for parts, as they are not in DB yet
        };
      });
      setMachines(combinedProducts);
    };

    fetchMachines();
  }, [setMachines]); // Dependency array to re-run effect if setMachines changes

  const filteredMachines = filter === 'all' 
    ? machines 
    : machines.filter(machine => machine.category === filter);
  
  // Get unique categories and count machines in each category
  const categoriesWithCount = [
    { name: 'all', count: machines.length }
  ];
  
  const categoryMap = machines.reduce((acc, machine) => {
    if (!acc[machine.category]) {
      acc[machine.category] = 0;
    }
    acc[machine.category]++;
    return acc;
  }, {});
  
  Object.entries(categoryMap).forEach(([category, count]) => {
    categoriesWithCount.push({ name: category, count });
  });
  
  return (
    <section id="catalog-section" className="py-20" style={{ backgroundColor: 'var(--bg-color)' }}>
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Nuestro <span className="cargo-yellow">Catálogo</span> de Maquinaria
          </h2>
          <p className="text-xl max-w-3xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Descubre nuestra línea completa de maquinaria pesada CAT diseñada para maximizar tu productividad y eficiencia
          </p>
        </motion.div>
        
        <motion.div 
          className="flex flex-wrap justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {categoriesWithCount.map((category, index) => (
            <motion.button
              key={category.name}
              className={`px-4 py-2 rounded-full font-medium transition-all text-sm md:text-base ${
                filter === category.name 
                  ? 'bg-cargo-yellow text-black' 
                  : theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setFilter(category.name)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
            >
              {category.name === 'all' ? 'TODAS' : category.name}
              <span className="ml-2 px-2 py-0.5 bg-black bg-opacity-20 rounded-full text-xs">
                {category.count}
              </span>
            </motion.button>
          ))}
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMachines.map((machine, index) => (
            <MachineCard 
              key={machine.id} 
              machine={machine} 
              onClick={setSelectedMachine}
            />
          ))}
        </div>
        
        {filteredMachines.length === 0 && (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
              No se encontraron máquinas en esta categoría.
            </p>
          </motion.div>
        )}
        
        {selectedMachine && (
          <MachineDetail 
            machine={selectedMachine} 
            onClose={() => setSelectedMachine(null)} 
          />
        )}
      </div>
    </section>
  );
};

export default Catalog;