import express from 'express';
import { allPayment, detailPayment, updatePaymentStatus } from '../../controllers/admin_controllers/adminPayment.controller.js';


const adminPayment = express.Router();

adminPayment.get('/all-payment',allPayment);
adminPayment.get('/detail-payment/:id_thanh_toan',detailPayment);
adminPayment.put('/update-payment/:id_thanh_toan',updatePaymentStatus);

export default adminPayment;