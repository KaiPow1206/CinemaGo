import express from 'express'
import { addSeat, allSeat, deleteSeat, updateSeat } from '../../controllers/admin_controllers/adminSeat.controller.js';

const adminSeat = express.Router();

adminSeat.get('/all-seat/:id_phong',allSeat)
adminSeat.post('/add-seat/:id_phong',addSeat);
adminSeat.delete('/delete-seat/:id_phong',deleteSeat);
adminSeat.put('/update-seat/:id_phong',updateSeat)
export default adminSeat;