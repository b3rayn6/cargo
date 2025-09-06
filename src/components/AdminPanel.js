import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash, Save, Image, Check, ZoomIn, Lock, ChevronLeft, ChevronRight, Edit } from 'lucide-react';
import { supabase } from '../supabaseClient';

const AdminPanel = ({ isOpen, onClose, categories, onProductChange }) => {
  const [activeTab, setActiveTab] = useState('add');
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState({
    id: null, // For editing existing products
    name: '',
    category: '',
    description: '',
    price: '',
    images: [],
    specs: {},
    features: ['', '', '', '']
  });
  const [newSpec, setNewSpec] = useState({ key: '', value: '' });
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imagesToView, setImagesToView] = useState([]);

  const CORRECT_PASSWORD = 'cargo2026';

  // Load products from Supabase on mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data: machinesData, error: machinesError } = await supabase
      .from('machines')
      .select('*');

    if (machinesError) {
      console.error('Error fetching machines:', machinesError);
      showNotification('Error al cargar máquinas', 'error');
      return;
    }

    const { data: imagesData, error: imagesError } = await supabase
      .from('machine_images')
      .select('*');

    if (imagesError) {
      console.error('Error fetching images:', imagesError);
      showNotification('Error al cargar imágenes', 'error');
      return;
    }

    const { data: specsData, error: specsError } = await supabase
      .from('machine_specs')
      .select('*');

    if (specsError) {
      console.error('Error fetching specs:', specsError);
      showNotification('Error al cargar especificaciones', 'error');
      return;
    }

    const { data: featuresData, error: featuresError } = await supabase
      .from('machine_features')
      .select('*');

    if (featuresError) {
      console.error('Error fetching features:', featuresError);
      showNotification('Error al cargar características', 'error');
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
        // Add parts array for compatibility, though not stored in DB yet
        parts: [] 
      };
    });
    setProducts(combinedProducts);
    onProductChange(combinedProducts); // Notify parent component about product changes
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (password === CORRECT_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      showNotification('Contraseña incorrecta', 'error');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleSpecKeyChange = (e) => {
    setNewSpec(prev => ({ ...prev, key: e.target.value }));
  };

  const handleSpecValueChange = (e) => {
    setNewSpec(prev => ({ ...prev, value: e.target.value }));
  };

  const addSpec = () => {
    if (newSpec.key.trim() && newSpec.value.trim()) {
      setNewProduct(prev => ({
        ...prev,
        specs: { ...prev.specs, [newSpec.key]: newSpec.value }
      }));
      setNewSpec({ key: '', value: '' });
    }
  };

  const removeSpec = (key) => {
    const updatedSpecs = { ...newProduct.specs };
    delete updatedSpecs[key];
    setNewProduct(prev => ({ ...prev, specs: updatedSpecs }));
  };

  const handleFeatureChange = (index, value) => {
    const updatedFeatures = [...newProduct.features];
    updatedFeatures[index] = value;
    setNewProduct(prev => ({ ...prev, features: updatedFeatures }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const remainingSlots = 8 - newProduct.images.length;
      const filesToProcess = files.slice(0, remainingSlots);
      
      Promise.all(
        filesToProcess.map(file => {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(file);
          });
        })
      ).then(images => {
        setNewProduct(prev => ({
          ...prev,
          images: [...prev.images, ...images].slice(0, 8)
        }));
      });
    }
  };

  const removeImage = (index) => {
    setNewProduct(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const validateProduct = () => {
    if (!newProduct.name.trim()) return 'El nombre del producto es obligatorio';
    if (!newProduct.category) return 'Debes seleccionar una categoría';
    if (!newProduct.description.trim()) return 'La descripción es obligatoria';
    if (!newProduct.price || isNaN(Number(newProduct.price))) return 'El precio debe ser un número válido';
    if (newProduct.images.length === 0) return 'Debes subir al menos una imagen';
    if (Object.keys(newProduct.specs).length === 0) return 'Debes añadir al menos una especificación';
    if (!newProduct.features.some(f => f.trim())) return 'Debes añadir al menos una característica';
    
    return null;
  };

  const resetForm = () => {
    setNewProduct({
      id: null,
      name: '',
      category: '',
      description: '',
      price: '',
      images: [],
      specs: {},
      features: ['', '', '', '']
    });
    setNewSpec({ key: '', value: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateProduct();
    if (validationError) {
      showNotification(validationError, 'error');
      return;
    }
    
    const filteredFeatures = newProduct.features.filter(f => f.trim());
    
    const productData = {
      name: newProduct.name,
      category: newProduct.category,
      description: newProduct.description,
      price: Number(newProduct.price),
    };

    let machineId;
    if (newProduct.id) {
      // Update existing product
      const { data, error } = await supabase
        .from('machines')
        .update(productData)
        .eq('id', newProduct.id)
        .select();

      if (error) {
        console.error('Error updating machine:', error);
        showNotification('Error al actualizar la máquina', 'error');
        return;
      }
      machineId = data[0].id;
      showNotification('Producto actualizado correctamente', 'success');

      // Delete old images, specs, features
      await supabase.from('machine_images').delete().eq('machine_id', machineId);
      await supabase.from('machine_specs').delete().eq('machine_id', machineId);
      await supabase.from('machine_features').delete().eq('machine_id', machineId);

    } else {
      // Add new product
      const { data, error } = await supabase
        .from('machines')
        .insert([productData])
        .select();

      if (error) {
        console.error('Error inserting machine:', error);
        showNotification('Error al añadir la máquina', 'error');
        return;
      }
      machineId = data[0].id;
      showNotification('Producto añadido correctamente', 'success');
    }

    // Insert images
    const imagesToInsert = newProduct.images.map((url, index) => ({
      machine_id: machineId,
      url,
      order_index: index
    }));
    if (imagesToInsert.length > 0) {
      const { error: imagesError } = await supabase
        .from('machine_images')
        .insert(imagesToInsert);
      if (imagesError) console.error('Error inserting images:', imagesError);
    }

    // Insert specs
    const specsToInsert = Object.entries(newProduct.specs).map(([key, value]) => ({
      machine_id: machineId,
      spec_key: key,
      spec_value: value
    }));
    if (specsToInsert.length > 0) {
      const { error: specsError } = await supabase
        .from('machine_specs')
        .insert(specsToInsert);
      if (specsError) console.error('Error inserting specs:', specsError);
    }

    // Insert features
    const featuresToInsert = filteredFeatures.map(text => ({
      machine_id: machineId,
      feature_text: text
    }));
    if (featuresToInsert.length > 0) {
      const { error: featuresError } = await supabase
        .from('machine_features')
        .insert(featuresToInsert);
      if (featuresError) console.error('Error inserting features:', featuresError);
    }

    resetForm();
    fetchProducts(); // Refresh product list
  };

  const handleEditProduct = (product) => {
    setNewProduct({
      id: product.id,
      name: product.name,
      category: product.category,
      description: product.description,
      price: product.price,
      images: product.images,
      specs: product.specs,
      features: product.features.concat(Array(4 - product.features.length).fill('')) // Ensure 4 feature inputs
    });
    setActiveTab('add');
  };

  const deleteProduct = async (id) => {
    const { error } = await supabase
      .from('machines')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting machine:', error);
      showNotification('Error al eliminar la máquina', 'error');
      return;
    }
    showNotification('Producto eliminado correctamente', 'success');
    fetchProducts(); // Refresh product list
  };

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

  const openImageViewer = (images, startIndex = 0) => {
    setImagesToView(images);
    setCurrentImageIndex(startIndex);
    setImageViewerOpen(true);
  };

  const closeImageViewer = () => {
    setImageViewerOpen(false);
    setImagesToView([]);
    setCurrentImageIndex(0);
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % imagesToView.length);
  };

  const goToPrevImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + imagesToView.length) % imagesToView.length);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {!isAuthenticated ? (
            <motion.div
              className="w-full max-w-md p-8 rounded-xl text-center"
              style={{ backgroundColor: 'var(--bg-secondary)' }}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
            >
              <Lock className="w-16 h-16 mx-auto mb-6 text-cargo-yellow" />
              <h2 className="text-2xl font-bold mb-4">Acceso Restringido</h2>
              <p className="text-gray-400 mb-6">Introduce la contraseña para acceder al panel de administración.</p>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg text-center"
                  style={{ 
                    backgroundColor: 'rgba(128, 128, 128, 0.1)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-color)'
                  }}
                  placeholder="Contraseña"
                />
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-cargo-yellow text-black font-bold rounded-lg hover:bg-yellow-500 transition-colors"
                >
                  Acceder
                </button>
              </form>
              <button
                onClick={onClose}
                className="mt-4 text-gray-400 hover:text-gray-200 transition-colors"
              >
                Cerrar
              </button>
            </motion.div>
          ) : (
            <motion.div
              className="w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col rounded-xl"
              style={{ backgroundColor: 'var(--bg-secondary)' }}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
            >
              {/* Header */}
              <div className="p-6 border-b flex justify-between items-center" style={{ borderColor: 'var(--border-color)' }}>
                <h2 className="text-2xl font-bold">Panel de Administración</h2>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-gray-700 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex border-b" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  className={`flex-1 py-4 px-2 font-medium transition-all ${
                    activeTab === 'add' 
                      ? 'text-cargo-yellow border-b-2 border-cargo-yellow' 
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                  onClick={() => { setActiveTab('add'); resetForm(); }}
                >
                  Añadir Producto
                </button>
                <button
                  className={`flex-1 py-4 px-2 font-medium transition-all ${
                    activeTab === 'manage' 
                      ? 'text-cargo-yellow border-b-2 border-cargo-yellow' 
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                  onClick={() => setActiveTab('manage')}
                >
                  Gestionar Productos ({products.length})
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {activeTab === 'add' ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block mb-2 font-medium">Nombre del Producto</label>
                        <input
                          type="text"
                          name="name"
                          value={newProduct.name}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 rounded-lg"
                          style={{ 
                            backgroundColor: 'rgba(128, 128, 128, 0.1)',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-color)'
                          }}
                          placeholder="Ej: Excavadora 336"
                        />
                      </div>
                      
                      <div>
                        <label className="block mb-2 font-medium">Categoría</label>
                        <select
                          name="category"
                          value={newProduct.category}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 rounded-lg"
                          style={{ 
                            backgroundColor: 'rgba(128, 128, 128, 0.1)',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-color)'
                          }}
                        >
                          <option value="">Seleccionar categoría</option>
                          {categories.map(category => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block mb-2 font-medium">Precio</label>
                        <input
                          type="number"
                          name="price"
                          value={newProduct.price}
                          onChange={handleInputChange}
                          className="w-full px-4 py-2 rounded-lg"
                          style={{ 
                            backgroundColor: 'rgba(128, 128, 128, 0.1)',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-color)'
                          }}
                          placeholder="Ej: 450000"
                        />
                      </div>
                      
                      <div className="md:col-span-2">
                        <label className="block mb-2 font-medium">Descripción</label>
                        <textarea
                          name="description"
                          value={newProduct.description}
                          onChange={handleInputChange}
                          rows="3"
                          className="w-full px-4 py-2 rounded-lg"
                          style={{ 
                            backgroundColor: 'rgba(128, 128, 128, 0.1)',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-color)'
                          }}
                          placeholder="Descripción detallada del producto..."
                        ></textarea>
                      </div>
                    </div>
                    
                    {/* Images */}
                    <div>
                      <label className="block mb-2 font-medium">Imágenes (máximo 8)</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                        {newProduct.images.map((image, index) => (
                          <div key={index} className="relative aspect-square rounded-lg overflow-hidden">
                            <img 
                              src={image} 
                              alt={`Preview ${index}`} 
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-2 right-2 p-1 rounded-full bg-red-500 text-white"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openImageViewer(newProduct.images, index)}
                              className="absolute bottom-2 left-2 p-1 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70"
                            >
                              <ZoomIn className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        
                        {newProduct.images.length < 8 && (
                          <label className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-gray-700 transition-colors"
                            style={{ borderColor: 'var(--border-color)' }}
                          >
                            <Image className="w-8 h-8 mb-2 text-gray-400" />
                            <span className="text-sm text-gray-400">Añadir imagen</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">
                        {newProduct.images.length} de 8 imágenes
                      </p>
                    </div>
                    
                    {/* Specifications */}
                    <div>
                      <label className="block mb-2 font-medium">Especificaciones</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input
                          type="text"
                          value={newSpec.key}
                          onChange={handleSpecKeyChange}
                          className="px-4 py-2 rounded-lg"
                          style={{ 
                            backgroundColor: 'rgba(128, 128, 128, 0.1)',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-color)'
                          }}
                          placeholder="Nombre (ej: Peso)"
                        />
                        <div className="flex">
                          <input
                            type="text"
                            value={newSpec.value}
                            onChange={handleSpecValueChange}
                            className="flex-1 px-4 py-2 rounded-l-lg"
                            style={{ 
                              backgroundColor: 'rgba(128, 128, 128, 0.1)',
                              borderColor: 'var(--border-color)',
                              color: 'var(--text-color)'
                            }}
                            placeholder="Valor (ej: 37,200 kg)"
                          />
                          <button
                            type="button"
                            onClick={addSpec}
                            className="px-4 py-2 bg-cargo-yellow text-black font-medium rounded-r-lg"
                          >
                            <Plus className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {Object.entries(newProduct.specs).map(([key, value]) => (
                          <div key={key} className="flex items-center justify-between p-3 rounded-lg"
                            style={{ backgroundColor: 'rgba(128, 128, 128, 0.1)' }}
                          >
                            <div>
                              <span className="font-medium">{key}:</span> {value}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeSpec(key)}
                              className="p-1 text-red-500 hover:bg-red-500/10 rounded-full"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Features */}
                    <div>
                      <label className="block mb-2 font-medium">Características</label>
                      <div className="space-y-3">
                        {newProduct.features.map((feature, index) => (
                          <input
                            key={index}
                            type="text"
                            value={feature}
                            onChange={(e) => handleFeatureChange(index, e.target.value)}
                            className="w-full px-4 py-2 rounded-lg"
                            style={{ 
                              backgroundColor: 'rgba(128, 128, 128, 0.1)',
                              borderColor: 'var(--border-color)',
                              color: 'var(--text-color)'
                            }}
                            placeholder={`Característica ${index + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-6 py-3 bg-cargo-yellow text-black font-bold rounded-lg flex items-center gap-2"
                      >
                        <Save className="w-5 h-5" />
                        {newProduct.id ? 'Actualizar Producto' : 'Guardar Producto'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    {products.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-gray-400 mb-4">No hay productos añadidos</p>
                        <button
                          onClick={() => setActiveTab('add')}
                          className="px-6 py-2 bg-cargo-yellow text-black font-medium rounded-lg"
                        >
                          Añadir Producto
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {products.map(product => (
                          <div key={product.id} className="p-4 rounded-lg flex flex-col sm:flex-row gap-4"
                            style={{ backgroundColor: 'rgba(128, 128, 128, 0.1)' }}
                          >
                            <div className="sm:w-32 h-32 rounded-lg overflow-hidden flex-shrink-0 relative">
                              <img 
                                src={product.images && product.images.length > 0 ? product.images[0] : "https://via.placeholder.com/400x400?text=No+Image"}
                                alt={product.name} 
                                className="w-full h-full object-cover"
                              />
                              {product.images && product.images.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => openImageViewer(product.images)}
                                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white opacity-0 hover:opacity-100 transition-opacity"
                                >
                                  <ZoomIn className="w-8 h-8" />
                                </button>
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h3 className="font-bold text-lg">{product.name}</h3>
                                  <span className="inline-block px-2 py-1 text-xs rounded bg-cargo-yellow text-black font-medium mb-2">
                                    {product.category}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold">${product.price.toLocaleString()}</span>
                                  <button
                                    onClick={() => handleEditProduct(product)}
                                    className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-full"
                                  >
                                    <Edit className="w-5 h-5" />
                                  </button>
                                  <button
                                    onClick={() => deleteProduct(product.id)}
                                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-full"
                                  >
                                    <Trash className="w-5 h-5" />
                                  </button>
                                </div>
                              </div>
                              <p className="text-sm text-gray-400 line-clamp-2">{product.description}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {product.specs && Object.entries(product.specs).slice(0, 3).map(([key, value]) => (
                                  <span key={key} className="text-xs px-2 py-1 rounded"
                                    style={{ backgroundColor: 'rgba(128, 128, 128, 0.2)' }}
                                  >
                                    {key}: {value}
                                  </span>
                                ))}
                                {product.specs && Object.keys(product.specs).length > 3 && (
                                  <span className="text-xs px-2 py-1 rounded"
                                    style={{ backgroundColor: 'rgba(128, 128, 128, 0.2)' }}
                                  >
                                    +{Object.keys(product.specs).length - 3} más
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
          
          {/* Notification */}
          <AnimatePresence>
            {notification.show && (
              <motion.div
                className={`fixed bottom-6 right-6 px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 ${
                  notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                }`}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
              >
                {notification.type === 'success' ? (
                  <Check className="w-5 h-5 text-white" />
                ) : (
                  <X className="w-5 h-5 text-white" />
                )}
                <span className="text-white">{notification.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Image Viewer */}
          <AnimatePresence>
            {imageViewerOpen && imagesToView.length > 0 && (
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
                  <ChevronRight className="w-8 h-8" />
                </motion.button>

                <motion.img
                  key={currentImageIndex}
                  src={imagesToView[currentImageIndex]}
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
      )}
    </AnimatePresence>
  );
};

export default AdminPanel;