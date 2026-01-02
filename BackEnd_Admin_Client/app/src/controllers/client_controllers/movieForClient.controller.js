import sequelize from '../../config/connect.js';
import initModels from "../../models/init-models.js";
import { Op } from 'sequelize';
const model = initModels(sequelize);


const allMoviesFroClient = async (req, res) => {
   try {
      const movies = await model.phim.findAll({
         attributes: ['id_phim','ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu','poster_url'],
         where: { is_true: true }
      });
      res.status(200).json(movies);
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}
const detailsMovieForClient = async (req, res) => {
   try {
      const { id } = req.params;
      const detailsmovie = await model.phim.findOne({
         where: {
            id_phim: id,
            is_true: true
         },
         attributes: ['id_phim','ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu', 'trailer_url', 'poster_url', 'backdrop_url'],
      });
      if (!detailsmovie) {
         return res.status(404).json({ message: "Phim không tồn tại" });
      }
      res.status(200).json(detailsmovie);
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}

const findMovieForClient = async (req, res) => {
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
            is_true: true
         },
         attributes: ['ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu','poster_url']
      });
      if (movies.length === 0) {
         return res.status(404).json({ message: "Không tìm thấy phim" });
      }
      res.status(200).json(movies);
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}

const allMoviesWithGenreForClient = async (req, res) => {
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
                  ten_the_loai: { [Op.like]: `%${ten}%` } // tìm gần giống
               },
               attributes: [] // không cần trả info thể loại
            }
         ],
         where: { is_true: true },
         attributes: ['id_phim','ten_phim', 'thoi_luong', 'mo_ta', 'danh_gia', 'ngay_cong_chieu']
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

const showtimeByMoive = async (req, res) => {
   try {
      const { id } = req.params;

      const showtimes = await model.suatchieu.findAll({
         where: { id_phim: id },
         include: [
            {
               model: model.phongchieu,
               as: "id_phong_phongchieu",
               attributes: ["id_phong", "ten_phong"],
               include: [
                  {
                     model: model.rap,
                     as: "id_rap_rap",
                     attributes: ["id_rap", "ten_rap", "dia_chi"],
                  },
               ],
            },
         ],
         order: [["thoi_gian", "ASC"]],
      });

      if (!showtimes.length) {
         return res.status(404).json({ message: "Không có suất chiếu cho phim này" });
      }

      const groupByRap = {};

      showtimes.forEach((sc) => {
         const rap = sc.id_phong_phongchieu.id_rap_rap;
         const rapId = rap.id_rap;

         if (!groupByRap[rapId]) {
            groupByRap[rapId] = {
               id_rap: rapId,
               ten_rap: rap.ten_rap,
               dia_chi: rap.dia_chi,
               suat_chieu: [],
            };
         }

         groupByRap[rapId].suat_chieu.push({
            id_suat_chieu: sc.id_suat_chieu,
            thoi_gian: sc.thoi_gian,
            phong: sc.id_phong_phongchieu.ten_phong,
         });
      });

      return res.json({
         id_phim: id,
         danh_sach_rap: Object.values(groupByRap),
      });
   } catch (error) {
      console.error(error);
      return res.status(500).json({ message: error.message });
   }
};


const seatMapByShowtime = async (req, res) => {
   try {
      const { id } = req.params;
      
      // Lấy thông tin suất chiếu để có gia_tien_goc
      const suatChieu = await model.suatchieu.findOne({
         where: { id_suat_chieu: id },
         attributes: ["gia_tien_goc"]
      });
      
      const seatList = await model.ghe.findAll({
         include: [{
            model: model.trangthaighe,
            where: { id_suat_chieu: id },
            as: 'trangthaighes',
            attributes: ["tinh_trang_ghe"]
         },
         {
            model: model.phongchieu,
            as: 'id_phong_phongchieu',
            attributes: ["ten_phong"]
         }],
         order: [['id_ghe', 'ASC']]
      })
      if (!seatList.length) {
         return res.status(404).json({ message: "Không có ghế cho suất chiếu này" });
      }
      const phong = seatList[0]?.id_phong_phongchieu?.ten_phong || null;
      return res.json({
         id_suat_chieu:id,
         phong,
         gia_tien_goc: suatChieu?.gia_tien_goc || 0,
         danh_sach_ghe: seatList.map((ghe) => ({
            id_ghe: ghe.id_ghe,
            ten_ghe: `${ghe.hang_ghe}${ghe.so_thu_tu}`, // Tạo ten_ghe từ hang_ghe + so_thu_tu (A1, B2, C10, etc.)
            hang_ghe: ghe.hang_ghe,
            so_thu_tu: ghe.so_thu_tu,
            loai: ghe.loai_ghe,
            trang_thai:ghe.trangthaighes[0]?.tinh_trang_ghe || 'TRONG',
         })),
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}




export {
   findMovieForClient,
   allMoviesFroClient,
   detailsMovieForClient,
   allMoviesWithGenreForClient,
   showtimeByMoive,
   seatMapByShowtime
};
