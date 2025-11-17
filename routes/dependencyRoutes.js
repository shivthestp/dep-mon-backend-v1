// routes/dependencyRoutes.js
import express from 'express';
import { 
  createDependency, 
  getDependencies, 
  updateDependency, 
  deleteDependency 
} from '../controllers/dependencyController.js';

const router = express.Router();

// Route for creating a dependency and getting all dependencies
router.route('/')
  .post(createDependency) // POST /api/dependencies
  .get(getDependencies); // GET /api/dependencies

// Route for specific dependency operations by ID
router.route('/:id')
  .put(updateDependency)    // PUT /api/dependencies/:id
  .delete(deleteDependency); // DELETE /api/dependencies/:id

export default router;