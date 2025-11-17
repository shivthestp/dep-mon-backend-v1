// models/Dependency.js
import mongoose from 'mongoose';

// Statuses: UP_TO_DATE, PATCH_UPDATE, MINOR_UPDATE, MAJOR_UPDATE, DEPRECATED, UNKNOWN
const dependencySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  currentVersion: {
    type: String,
    required: true,
  },
  platform: {
    type: String,
    enum: ['NPM', 'GITHUB', 'CUSTOM'],
    default: 'NPM',
    required: true,
  },
  // New Field: Stores the ID specific to the platform (e.g., owner/repo for GitHub)
  platformId: {
    type: String,
    trim: true,
    nullable: true, 
  },
  latestVersion: {
    type: String,
    default: 'N/A',
  },
  status: {
    type: String,
    enum: ['UP_TO_DATE', 'PATCH_UPDATE', 'MINOR_UPDATE', 'MAJOR_UPDATE', 'DEPRECATED', 'UNKNOWN'],
    default: 'UP_TO_DATE',
  },
  isDeprecated: {
    type: Boolean,
    default: false,
  },
  lastChecked: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

const Dependency = mongoose.model('Dependency', dependencySchema);

export default Dependency;