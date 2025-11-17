// server.js
import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import dependencyRoutes from './routes/dependencyRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import monitoringJob from './services/monitoringService.js'; // Ensure this is imported to start the scheduler

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json()); // For parsing application/json

// Database Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully!');
    console.log('⏰ Monitoring scheduler loaded.'); // Job starts automatically upon import
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    // Exit process with failure
    process.exit(1);
  }
};

// Routes
app.use('/api/dependencies', dependencyRoutes);
app.use('/api/alerts', alertRoutes);

app.get('/', (req, res) => {
  res.send('Dependency Monitoring API is running.');
});


// ----------------------------------------------------
// 💡 New Shutdown Logic for Robustness
// ----------------------------------------------------
const shutdown = async (signal) => {
    console.log(`\n\nReceived ${signal}. Shutting down server and closing DB connection...`);
    // 1. Close MongoDB Connection
    await mongoose.connection.close();
    console.log('🛑 MongoDB connection closed.');
    // 2. Stop the monitoring job (optional, as the process is exiting, but good practice)
    monitoringJob.cancel(); 
    console.log('🛑 Monitoring job cancelled.');
    // 3. Exit the process
    process.exit(0);
};

// Handle nodemon restarts (SIGUSR2) and manual termination (SIGINT, SIGTERM)
process.on('SIGINT', () => shutdown('SIGINT')); // Ctrl+C
process.on('SIGTERM', () => shutdown('SIGTERM')); // Termination signal
// process.once('SIGUSR2', () => shutdown('SIGUSR2')); // Nodemon signal (can be buggy, SIGINT often covers it)
// ----------------------------------------------------

// Start Server and Connect DB
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
});