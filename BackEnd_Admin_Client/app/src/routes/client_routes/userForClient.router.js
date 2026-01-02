import express from 'express'
import { changePassword, getUserById, historyPayment, historyPaymentById, updateUserById } from '../../controllers/client_controllers/userForClient.controller.js';
import { middlewareToken } from '../../config/jwt.js';


const userClientRouter = express.Router();

userClientRouter.get('/user-info',middlewareToken,getUserById);
userClientRouter.put('/change-name',middlewareToken,updateUserById);
userClientRouter.put('/change-password',middlewareToken,changePassword);
userClientRouter.get('/history-payment',middlewareToken,historyPayment);
userClientRouter.get('/history-payment/:id_dat_ve',middlewareToken,historyPaymentById);

export default userClientRouter;