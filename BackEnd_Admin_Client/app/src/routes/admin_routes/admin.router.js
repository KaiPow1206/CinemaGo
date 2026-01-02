import express from 'express';
import { adminLogin, banUser, fixPassword, getAllUsers, getDetailUser } from '../../controllers/admin_controllers/admin.controller.js';
import { getStatistics } from '../../controllers/admin_controllers/adminStatistics.controller.js';

const adminCinemaGo = express.Router();

adminCinemaGo.post('/login', adminLogin);
adminCinemaGo.get('/all-users', getAllUsers);
adminCinemaGo.get('/details-user/:id_user', getDetailUser);
adminCinemaGo.put('/forget-password/:user', fixPassword);
adminCinemaGo.delete('/ban-user/:user',banUser);
adminCinemaGo.get('/statistics', getStatistics);

export default adminCinemaGo;