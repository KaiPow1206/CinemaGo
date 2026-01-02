import express from 'express';
import { addVoucher, allVoucher, deleteVoucher, fixVoucher } from '../../controllers/admin_controllers/adminVoucher.controller.js';


const adminVoucher=express.Router();
adminVoucher.get('/all-voucher',allVoucher);
adminVoucher.post('/add-voucher',addVoucher);
adminVoucher.put('/update-voucher/:id_voucher',fixVoucher);
adminVoucher.delete('/delete-voucher/:id_voucher',deleteVoucher)


export default adminVoucher;