// services/monitoringService.js
import schedule from 'node-schedule';
import axios from 'axios';
import semver from 'semver'; 
import Dependency from '../models/Dependency.js'; 
import Alert from '../models/Alert.js'; 

const checkNPMUpdates = async () => {
  try {
    const npmDependencies = await Dependency.find({ platform: 'NPM' }); 
    
    console.log(`[Monitor] Checking ${npmDependencies.length} NPM dependencies...`);

    for (const dep of npmDependencies) {
      const current = dep.currentVersion;
      let latest = dep.latestVersion; // Use existing latest for comparison if fetch fails
      let newStatus = dep.status;
      let updateFound = false;

      try {
        // 1. Fetch the latest version from NPM Registry
        const response = await axios.get(`https://registry.npmjs.org/${dep.name}/latest`);
        latest = response.data.version;

        // 2. Validate Semver strings
        if (!semver.valid(current) || !semver.valid(latest)) {
            console.error(`[Monitor Error] Invalid semver for ${dep.name}: Current=${current}, Latest=${latest}`);
            newStatus = 'UNKNOWN';
        } else if (semver.lt(current, latest)) {
          // 3. Compare versions using semver
          updateFound = true;
          
          if (semver.major(latest) > semver.major(current)) {
            newStatus = 'MAJOR_UPDATE'; 
          } else if (semver.minor(latest) > semver.minor(current)) {
            newStatus = 'MINOR_UPDATE'; 
          } else if (semver.patch(latest) > semver.patch(current)) { 
            // New: Explicitly track Patch updates
            newStatus = 'PATCH_UPDATE'; 
          } else {
            // Should not happen if semver.lt is true, but as fallback
            newStatus = 'MINOR_UPDATE';
          }
        } else {
            newStatus = 'UP_TO_DATE';
        }

      } catch (error) {
        // Handle specific NPM Registry errors
        if (error.response) {
            if (error.response.status === 404) {
                // 404: Package not found, mark as DEPRECATED (assuming it was removed)
                newStatus = 'DEPRECATED';
                dep.isDeprecated = true;
            } else {
                // General API error (e.g., rate limit, server error)
                newStatus = 'UNKNOWN';
                console.error(`[Monitor API Error] ${dep.name}: Status ${error.response.status}`);
            }
        } else {
            // Network error
            console.error(`[Monitor Network Error] ${dep.name}: ${error.message.substring(0, 50) + '...'}`);
            newStatus = 'UNKNOWN'; 
        }
      }
      
      // 4. Update and Alert Logic (Only if status or latest version has changed)
      if (latest !== dep.latestVersion || newStatus !== dep.status || dep.isDeprecated !== dep.get('isDeprecated')) {
          
          // --- ALERT CREATION LOGIC ---
          if (newStatus !== 'UP_TO_DATE' && newStatus !== dep.status) {
              
              const alertTypeMap = {
                  'MAJOR_UPDATE': 'MAJOR_BUMP',
                  'MINOR_UPDATE': 'MINOR_BUMP',
                  'PATCH_UPDATE': 'MINOR_BUMP', // Treat patch alerts as minor for simplicity in the UI
                  'DEPRECATED': 'DEPRECATION',
              };

              const alertType = alertTypeMap[newStatus] || 'NEW_VERSION';
              
              await Alert.create({
                  dependencyId: dep._id,
                  dependencyName: dep.name,
                  alertType: alertType,
                  message: `${dep.name} update available: ${current} -> ${latest} (${newStatus.replace('_', ' ')})`,
                  isRead: false,
              });
              console.log(`🚨 ALERT created for ${dep.name}. Status: ${newStatus}`);
          }
          // --- END ALERT CREATION LOGIC ---

          // Update the dependency record
          await Dependency.updateOne(
              { _id: dep._id },
              { 
                  latestVersion: latest, 
                  status: newStatus, 
                  isDeprecated: dep.isDeprecated, // Update deprecation status
                  lastChecked: new Date() 
              }
          );
      } else {
          // If nothing changed, just update the check time (for accurate monitoring reports)
          await Dependency.updateOne(
              { _id: dep._id },
              { lastChecked: new Date() }
          );
      }
    }
    console.log('[Monitor] Check finished.');

  } catch (dbError) {
    console.error('[Monitor Critical Error] Failed to fetch dependencies from DB:', dbError.message);
  }
};

// Use the 6-field pattern for second-level scheduling (e.g., every 10 seconds for testing)
// const monitoringJob = schedule.scheduleJob('*/10 * * * * *', checkNPMUpdates); 

// Change this line to run at the start of every 4th hour (e.g., 00:00, 04:00, 08:00, 12:00, 16:00, 20:00)
const monitoringJob = schedule.scheduleJob('0 */4 * * *', checkNPMUpdates);

export default monitoringJob;