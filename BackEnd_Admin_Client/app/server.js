import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import bodyParser from 'body-parser';
import rootRoutes from './src/routes/root.router.js';

dotenv.config();

const app = express();

// Middleware để bypass ngrok browser warning
app.use((req, res, next) => {
  // Bypass ngrok browser warning cho VNPay callback
  if (req.path.includes('check-payment-vnpay')) {
    res.setHeader('ngrok-skip-browser-warning', 'true');
  }
  next();
});

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true })); // Cần cho VNPay callback với query params
app.use(rootRoutes);
const port = process.env.PORT;


app.get('/', (req,res) => {
  res.send('Web API For CinemaGo ')
}
)

app.listen(port,'0.0.0.0', () => {
  console.log(`Server is listening at http://localhost:${port}`);
});
