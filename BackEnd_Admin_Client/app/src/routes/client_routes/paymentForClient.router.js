import express from "express";
import { createPaymentForClient, paymentClientByCash } from "../../controllers/client_controllers/paymentForClient.controller.js";
import { createVNPayPayment, vnpayReturn, checkPaymentStatus } from "../../controllers/client_controllers/vnpay.controller.js";
import { middlewareToken } from "../../config/jwt.js";

const paymentClientRouter = express.Router();
paymentClientRouter.post('/create',middlewareToken, createPaymentForClient);
paymentClientRouter.post('/cash',middlewareToken, paymentClientByCash);
paymentClientRouter.post('/vnpay/create', middlewareToken, createVNPayPayment);
paymentClientRouter.get('/check-payment-vnpay', vnpayReturn);
paymentClientRouter.get('/payment-status', checkPaymentStatus);

export default paymentClientRouter;