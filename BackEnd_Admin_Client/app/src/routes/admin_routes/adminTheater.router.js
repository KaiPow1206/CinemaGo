import express from 'express';
import { addTheater, alllTheater, deleteTheater, fixTheater } from '../../controllers/admin_controllers/adminTheater.controller.js';

const adminTheater = express.Router();
adminTheater.post('/add-theater',addTheater);
adminTheater.get('/all-theater', alllTheater);
adminTheater.delete('/delete-theater/:id_rap',deleteTheater);
adminTheater.put('/update-theater/:id_rap',fixTheater)

export default adminTheater;