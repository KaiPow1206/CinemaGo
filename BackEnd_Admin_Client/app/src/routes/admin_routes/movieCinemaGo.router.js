import express from 'express';
import { allMovies, allMoviesWithGenre, deleteMovie, detailsMovie, findMovie, rollBackMovie } from '../../controllers/admin_controllers/movieCinemaGo.controller.js';

const movieRouter = express.Router();
movieRouter.get("/all-phim",allMovies);
movieRouter.get("/chi-tiet-phim/:id", detailsMovie);
movieRouter.put("/xoa-phim/:id", deleteMovie);
movieRouter.put("/rollback-phim/:id", rollBackMovie);
movieRouter.get("/tim-phim",findMovie);
movieRouter.get("/tim-phim-theo-the-loai",allMoviesWithGenre);

export default movieRouter;