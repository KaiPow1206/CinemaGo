import sequelize from '../../config/connect.js';
import initModels from "../../models/init-models.js";
import { Op } from 'sequelize';

const model = initModels(sequelize);


const allMovies = async (req, res) => {
   try {
      const movies = await model.phim.findAll({
         attributes: ['id_phim','ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu',"backdrop_url","is_true"],
         order: [['ngay_cong_chieu', 'DESC']]
      });
      res.status(200).json(movies);
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}

const detailsMovie = async (req, res) => {
   try {
      const { id } = req.params;
      const detailsmovie = await model.phim.findOne({
         where: { id_phim: id },
         attributes: ['ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu', 'trailer_url', 'poster_url', 'backdrop_url'],
      });
      res.status(200).json(detailsmovie);
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}

const deleteMovie = async (req, res) => {
   try {
      const { id } = req.params;
      const movie = await model.phim.findOne({ where: { id_phim: id } });
      if (!movie) {
         return res.status(404).json({ message: "Phim không tồn tại" });
      }
      if (!movie.is_true) {
         return res.status(400).json({ message: "Phim đã bị ẩn trước đó" });
      }
      movie.is_true = false;
      await movie.save();
      res.status(200).json({ message: "Xóa phim thành công" });
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}

const rollBackMovie = async (req, res) => {  
   try {
      const { id } = req.params;
      const movie = await model.phim.findOne({ where: { id_phim: id } });
      if (!movie) {
         return res.status(404).json({ message: "Phim không tồn tại" });
      }
      if (movie.is_true) {
         return res.status(400).json({ message: "Phim đã được roll back trước đó" });
      }
      movie.is_true = true;
      await movie.save();
      res.status(200).json({ message: "Rollback phim thành công" });
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}

const findMovie = async (req, res) => {
   try {
      const { tenphim } = req.query;
      if (!tenphim) {
         return res.status(400).json({ message: "Vui lòng cung cấp từ khóa" });
      }

      const movies = await model.phim.findAll({
         where: {
            ten_phim: {
               [Op.like]: `%${tenphim}%`
            },
            // is_true: true chỉ có admin thì tìm được hết thôi con client thì không 
         },
         attributes: ['ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu','is_true', 'backdrop_url']
      });

      res.status(200).json(movies);
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}


const allMoviesWithGenre = async (req, res) => {
   try {
      const { ten } = req.query;

      if (!ten) {
         return res.status(400).json({ message: "Vui lòng cung cấp tên thể loại" });
      }

      const movies = await model.phim.findAll({
         include: [
            {
               model: model.theloai,
               as: 'id_the_loai_theloais',
               where: {
                  ten_the_loai : { [Op.like]: `%${ten}%` }
               },
            }
         ],
         attributes: ['ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu','is_true', 'backdrop_url'],
         order: [['ngay_cong_chieu', 'DESC']]
      });
      if (movies.length === 0) {
         return res.status(404).json({ message: "Không tìm thấy phim nào thuộc thể loại này" });
      }

      res.status(200).json(movies);
   } catch (error) {
      console.log(error);
      res.status(500).json({ message: error.message });
   }
};




export { 
   allMovies,
   detailsMovie,
   deleteMovie,
   rollBackMovie,
   findMovie,
   allMoviesWithGenre
 };