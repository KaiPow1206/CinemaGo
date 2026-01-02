import express from 'express';
import { allDetailOrder, allOrder, updateOrderStatus } from '../../controllers/admin_controllers/adminOrder.controller.js';


const adminOrder = express.Router();

adminOrder.get('/all-order',allOrder);
adminOrder.get('/detail-order/:id_dat_ve',allDetailOrder);
adminOrder.put('/update-order/:id_dat_ve',updateOrderStatus);

export default adminOrder;