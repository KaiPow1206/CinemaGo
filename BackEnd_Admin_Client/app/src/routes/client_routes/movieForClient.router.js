import express from 'express';
import { allMoviesFroClient, allMoviesWithGenreForClient, detailsMovieForClient, findMovieForClient, seatMapByShowtime, showtimeByMoive } from '../../controllers/client_controllers/movieForClient.controller.js';


const movieClientRouter = express.Router();
movieClientRouter.get("/all-phim", allMoviesFroClient);
movieClientRouter.get("/tim-phim", findMovieForClient);
movieClientRouter.get("/chi-tiet-phim/:id",  detailsMovieForClient);
movieClientRouter.get("/tim-phim-theo-the-loai", allMoviesWithGenreForClient);
movieClientRouter.get("/suat-chieu-phim/:id",showtimeByMoive);
movieClientRouter.get("/so-do-ghe/:id",seatMapByShowtime);


export default movieClientRouter;