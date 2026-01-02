import express from 'express';
import { adminSyncGenres, adminSyncMovies } from '../../controllers/admin_controllers/adminSyncData.controller.js';

const syncVideoRouter = express.Router();
syncVideoRouter.post('/sync-genres', adminSyncGenres);
syncVideoRouter.post('/sync-movies', adminSyncMovies);

export default syncVideoRouter;