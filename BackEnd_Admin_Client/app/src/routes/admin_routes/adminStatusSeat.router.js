import express from 'express'
import { addStatusSeat, allStatusSeat, updateStatusSeat } from '../../controllers/admin_controllers/adminStatusSeat.controller.js';

const adminStatusSeat = express.Router();

adminStatusSeat.post('/add-status/:id_suat_chieu',addStatusSeat);
adminStatusSeat.get('/all-status/:id_suat_chieu',allStatusSeat);
adminStatusSeat.put('/update-status/:id_suat_chieu',updateStatusSeat);
export default adminStatusSeat