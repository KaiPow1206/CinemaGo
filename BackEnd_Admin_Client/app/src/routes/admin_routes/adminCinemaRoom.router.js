import express from 'express';
import { addCinemaRoom, allCinemaRoomByTheater, deleteCinemaRoom, fixCinemaRoom } from '../../controllers/admin_controllers/adminCinemaRoom.controller.js';

const adminCinemaRoom = express.Router();

adminCinemaRoom.get('/all-room/:id_rap',allCinemaRoomByTheater);
adminCinemaRoom.post('/add-room/:id_rap',addCinemaRoom);
adminCinemaRoom.delete('/delete-room/:id_phong',deleteCinemaRoom);
adminCinemaRoom.put('/update-room/:id_phong',fixCinemaRoom)
export default adminCinemaRoom