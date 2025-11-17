// models/Alert.js
import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  // Link this alert to a specific dependency
  dependencyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dependency', // Reference the Dependency model
    required: true,
  },
  
  // The name of the package for quick lookup
  dependencyName: {
    type: String,
    required: true,
  },

  // Type: NEW_VERSION, MAJOR_BUMP, DEPRECATION, etc.
  alertType: {
    type: String,
    enum: ['NEW_VERSION', 'MAJOR_BUMP', 'MINOR_BUMP', 'DEPRECATION'],
    required: true,
  },
  
  // Detailed message for the user
  message: {
    type: String,
    required: true,
  },
  
  // Has the user seen/read this alert?
  isRead: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true // Adds createdAt and updatedAt
});

const Alert = mongoose.model('Alert', alertSchema);

export default Alert;