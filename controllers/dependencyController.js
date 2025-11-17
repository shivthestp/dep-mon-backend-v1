// controllers/dependencyController.js
import Dependency from '../models/Dependency.js';

// @desc    Add a new dependency
// @route   POST /api/dependencies
// @access  Public (Can be restricted later)
const createDependency = async (req, res) => {
  const { name, currentVersion, platform, sourceUrl } = req.body;

  if (!name || !currentVersion || !platform) {
    return res.status(400).json({ message: 'Please provide name, currentVersion, and platform.' });
  }

  try {
    // Check if dependency already exists
    const exists = await Dependency.findOne({ name });
    if (exists) {
      return res.status(400).json({ message: 'Dependency already exists.' });
    }

    const newDependency = await Dependency.create({
      name,
      currentVersion,
      platform,
      sourceUrl,
      // Status and latestVersion will be updated by the monitoring job initially
    });

    res.status(201).json(newDependency);
  } catch (error) {
    // Handles validation errors or database errors
    res.status(500).json({ message: 'Error creating dependency.', error: error.message });
  }
};

// @desc    Get all dependencies
// @route   GET /api/dependencies
// @access  Public
const getDependencies = async (req, res) => {
  try {
    // Find all dependencies and sort by creation date
    const dependencies = await Dependency.find({}).sort({ createdAt: -1 }); 
    res.status(200).json(dependencies);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dependencies.', error: error.message });
  }
};

// @desc    Update a dependency
// @route   PUT /api/dependencies/:id
// @access  Public
const updateDependency = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    const updatedDependency = await Dependency.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true } // {new: true} returns the updated document
    );

    if (!updatedDependency) {
      return res.status(404).json({ message: 'Dependency not found.' });
    }

    res.status(200).json(updatedDependency);
  } catch (error) {
    res.status(500).json({ message: 'Error updating dependency.', error: error.message });
  }
};

// @desc    Delete a dependency
// @route   DELETE /api/dependencies/:id
// @access  Public
const deleteDependency = async (req, res) => {
  const { id } = req.params;
  
  try {
    const deletedDependency = await Dependency.findByIdAndDelete(id);

    if (!deletedDependency) {
      return res.status(404).json({ message: 'Dependency not found.' });
    }

    // You might also want to delete related alerts here if implemented
    
    res.status(200).json({ message: 'Dependency deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting dependency.', error: error.message });
  }
};


export { 
  createDependency, 
  getDependencies, 
  updateDependency, 
  deleteDependency 
};