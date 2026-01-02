import express from 'express';
import { addShow, allShow, deleteShow, updateShow } from '../../controllers/admin_controllers/adminShow.controller.js';

const adminShow = express.Router();

adminShow.post('/add-show',addShow);
adminShow.get('/all-show',allShow);
adminShow.put('/update-show/:id_suat_chieu',updateShow);
adminShow.delete('/delete-show/:id_suat_chieu',deleteShow);
export default adminShow;