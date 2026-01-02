import express from 'express'
import { loginUser, signUpUser } from '../../controllers/client_controllers/authForClient.controller.js'


const authClientRouter = express.Router()

authClientRouter.post('/sign-up',signUpUser);
authClientRouter.post('/login',loginUser)

export default authClientRouter