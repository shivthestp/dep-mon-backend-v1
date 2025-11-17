// routes/alertRoutes.js
import express from 'express';
import { 
  getAlerts, 
  markAlertAsRead 
} from '../controllers/alertController.js';

const router = express.Router();

router.route('/')
  .get(getAlerts); // GET /api/alerts (e.g., ?unreadOnly=true)

router.route('/:id/read')
  .put(markAlertAsRead); // PUT /api/alerts/:id/read

export default router;