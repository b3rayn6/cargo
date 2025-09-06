import { supabase } from '../utils/supabase';

export const getMachines = async () => {
  const { data: machines, error: machinesError } = await supabase
    .from('machines')
    .select('*');

  if (machinesError) {
    console.error('Error fetching machines:', machinesError);
    return [];
  }

  const machinesWithDetails = await Promise.all(
    machines.map(async (machine) => {
      // Fetch images
      const { data: images, error: imagesError } = await supabase
        .from('machine_images')
        .select('url')
        .eq('machine_id', machine.id)
        .order('order_index', { ascending: true });

      if (imagesError) {
        console.error(`Error fetching images for machine ${machine.id}:`, imagesError);
      }

      // Fetch specs
      const { data: specs, error: specsError } = await supabase
        .from('machine_specs')
        .select('spec_key, spec_value')
        .eq('machine_id', machine.id);

      if (specsError) {
        console.error(`Error fetching specs for machine ${machine.id}:`, specsError);
      }

      // Fetch features
      const { data: features, error: featuresError } = await supabase
        .from('machine_features')
        .select('feature_text')
        .eq('machine_id', machine.id);

      if (featuresError) {
        console.error(`Error fetching features for machine ${machine.id}:`, featuresError);
      }

      const formattedSpecs = specs ? specs.reduce((acc, spec) => {
        acc[spec.spec_key] = spec.spec_value;
        return acc;
      }, {}) : {};

      const formattedFeatures = features ? features.map(f => f.feature_text) : [];

      return {
        ...machine,
        images: images ? images.map(img => img.url) : [],
        specs: formattedSpecs,
        features: formattedFeatures,
        // Add a placeholder for parts if needed, or fetch them similarly
        parts: [] 
      };
    })
  );

  return machinesWithDetails;
};

export const addMachine = async (machineData) => {
  const { name, category, description, price, images, specs, features } = machineData;

  // Insert main machine data
  const { data: newMachine, error: machineError } = await supabase
    .from('machines')
    .insert([{ name, category, description, price }])
    .select()
    .single();

  if (machineError) {
    console.error('Error adding machine:', machineError);
    throw machineError;
  }

  const machineId = newMachine.id;

  // Insert images
  if (images && images.length > 0) {
    const imageInserts = images.map((url, index) => ({
      machine_id: machineId,
      url,
      order_index: index
    }));
    const { error: imagesError } = await supabase.from('machine_images').insert(imageInserts);
    if (imagesError) {
      console.error('Error adding machine images:', imagesError);
      // Consider rolling back the machine insert or handling this error
    }
  }

  // Insert specs
  if (specs && Object.keys(specs).length > 0) {
    const specInserts = Object.entries(specs).map(([key, value]) => ({
      machine_id: machineId,
      spec_key: key,
      spec_value: value
    }));
    const { error: specsError } = await supabase.from('machine_specs').insert(specInserts);
    if (specsError) {
      console.error('Error adding machine specs:', specsError);
    }
  }

  // Insert features
  if (features && features.length > 0) {
    const featureInserts = features.map(text => ({
      machine_id: machineId,
      feature_text: text
    }));
    const { error: featuresError } = await supabase.from('machine_features').insert(featureInserts);
    if (featuresError) {
      console.error('Error adding machine features:', featuresError);
    }
  }

  return newMachine;
};

export const deleteMachine = async (machineId) => {
  // Supabase handles cascading deletes if foreign keys are set up correctly
  // So, deleting from 'machines' table should delete related records in other tables
  const { error } = await supabase
    .from('machines')
    .delete()
    .eq('id', machineId);

  if (error) {
    console.error('Error deleting machine:', error);
    throw error;
  }
};