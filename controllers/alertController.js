// controllers/alertController.js
import Alert from '../models/Alert.js';

// @desc    Get all alerts (can filter by isRead=false)
// @route   GET /api/alerts
// @access  Public 
const getAlerts = async (req, res) => {
  const { unreadOnly } = req.query; 
  const filter = unreadOnly === 'true' ? { isRead: false } : {};

  try {
    const alerts = await Alert.find(filter)
      .sort({ createdAt: -1 }) // Sort newest first
      // Optionally populate the dependency details: .populate('dependencyId', 'currentVersion latestVersion') 
    
    res.status(200).json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching alerts.', error: error.message });
  }
};

// @desc    Mark an alert as read
// @route   PUT /api/alerts/:id/read
// @access  Public
const markAlertAsRead = async (req, res) => {
  const { id } = req.params;

  try {
    const updatedAlert = await Alert.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!updatedAlert) {
      return res.status(404).json({ message: 'Alert not found.' });
    }

    res.status(200).json(updatedAlert);
  } catch (error) {
    res.status(500).json({ message: 'Error updating alert status.', error: error.message });
  }
};

export { 
  getAlerts, 
  markAlertAsRead 
};