import express from 'express';
import syncVideoRouter from '../routes/admin_routes/adminSyncData.router.js';
import movieRouter from '../routes/admin_routes/movieCinemaGo.router.js';
import movieClientRouter from './client_routes/movieForClient.router.js';
import adminCinemaGo from './admin_routes/admin.router.js';
import adminVoucher from './admin_routes/adminVoucher.router.js';
import adminTheater from './admin_routes/adminTheater.router.js';
import adminCinemaRoom from './admin_routes/adminCinemaRoom.router.js';
import adminSeat from './admin_routes/adminSeat.router.js';
import adminShow from './admin_routes/adminShow.router.js';
import adminStatusSeat from './admin_routes/adminStatusSeat.router.js';
import adminOrder from './admin_routes/adminOrder.router.js';
import adminPayment from './admin_routes/adminPayment.router.js';
import authClientRouter from './client_routes/authForClient.router.js';
import userClientRouter from './client_routes/userForClient.router.js';
import paymentClientRouter from './client_routes/paymentForClient.router.js';

const rootRoutes = express.Router();
// admin
rootRoutes.use('/admin', adminCinemaGo);
rootRoutes.use('/adminsync', syncVideoRouter);
rootRoutes.use('/phim',movieRouter);
rootRoutes.use('/voucher',adminVoucher);
rootRoutes.use('/theater',adminTheater);
rootRoutes.use('/cinemaroom',adminCinemaRoom);
rootRoutes.use('/seat',adminSeat);
rootRoutes.use('/show',adminShow);
rootRoutes.use('/status',adminStatusSeat);   /////
rootRoutes.use('/order',adminOrder);
rootRoutes.use('/payment',adminPayment);
// client 
rootRoutes.use('/phim-client', movieClientRouter);
rootRoutes.use('/auth',authClientRouter);
rootRoutes.use('/user', userClientRouter);
rootRoutes.use('/payment-client', paymentClientRouter);
export default rootRoutes;