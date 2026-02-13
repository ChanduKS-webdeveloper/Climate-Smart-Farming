import React from 'react';
import CropAdvisory from '../CropAdvisory';

// Lightweight wrapper to expose CropAdvisory under a farmer-specific name
function ClimateResilientCropAdvisory(props) {
  return <CropAdvisory {...props} />;
}

export default ClimateResilientCropAdvisory;
