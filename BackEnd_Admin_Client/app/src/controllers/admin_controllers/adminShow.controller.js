import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';

const model = initModels(sequelize);

const allShow = async (req, res) => {
   try {
      const shows = await model.suatchieu.findAll({
         include: [
            { 
              model: model.phim, 
              as: "id_phim_phim", 
              attributes: ["ten_phim"] 
            },
            { 
              model: model.phongchieu, 
              as: "id_phong_phongchieu", 
              attributes: ["ten_phong", "id_rap"],
              include: [
                { model: model.rap, as: "id_rap_rap", attributes: ["ten_rap"] } 
              ]
            }
         ],
         order: [["thoi_gian", "ASC"]],
         attributes: ['id_suat_chieu','thoi_gian', 'chat_luong_suat_chieu', 'ngon_ngu', 'gia_tien_goc']
      });

      return res.status(200).json(shows);

   } catch (error) {
      res.status(500).json({ message: error.message });
   }
}


const addShow = async (req, res) => {
   try {
      const { id_phim, id_phong, thoi_gian, chat_luong_suat_chieu, ngon_ngu, gia_tien_goc } = req.body;
      const checkPhim = await model.phim.findByPk(id_phim);
      const checkPhong = await model.phongchieu.findByPk(id_phong);
      if (!checkPhim || !checkPhong) {
         return res.status(404).json({ message: "Admin cần check lại thông tin để thực hiện tạo suất chiếu" })
      }
      const checkExist = await model.suatchieu.findOne({
         where: {
            id_phong,
            thoi_gian
         }
      });

      if (checkExist) {
         return res.status(400).json({ message: "Đã có suất chiếu ở thời gian này trong phòng này rồi" });
      }

      const newShow = await model.suatchieu.create({
         id_phim,
         id_phong,
         thoi_gian,
         chat_luong_suat_chieu,
         ngon_ngu,
         gia_tien_goc
      })
      return res.status(201).json({
         message: "Tạo suất chiếu thành công",
         suatchieu: {
            ten_phim: checkPhim.ten_phim,
            ten_phong: checkPhong.ten_phong,
            thoi_gian,
            chat_luong_suat_chieu,
            ngon_ngu,
            gia_tien_goc
         }
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const updateShow = async (req, res) => {
  try {
    const { id_suat_chieu } = req.params;
    const { id_phim, id_phong, thoi_gian, chat_luong_suat_chieu, ngon_ngu, gia_tien_goc } = req.body;

    const show = await model.suatchieu.findByPk(id_suat_chieu);
    if (!show) return res.status(404).json({ message: "Không tìm thấy suất chiếu này" });

    // Nếu có truyền id_phim hoặc id_phong thì kiểm tra tồn tại
    if (id_phim) {
      const phim = await model.phim.findByPk(id_phim);
      if (!phim) return res.status(400).json({ message: "Phim không tồn tại" });
    }

    if (id_phong) {
      const phong = await model.phongchieu.findByPk(id_phong);
      if (!phong) return res.status(400).json({ message: "Phòng chiếu không tồn tại" });
    }

    await show.update({
      id_phim: id_phim || show.id_phim,
      id_phong: id_phong || show.id_phong,
      thoi_gian: thoi_gian || show.thoi_gian,
      chat_luong_suat_chieu: chat_luong_suat_chieu || show.chat_luong_suat_chieu,
      ngon_ngu: ngon_ngu || show.ngon_ngu,
      gia_tien_goc: gia_tien_goc || show.gia_tien_goc
    });

    // Lấy thêm thông tin phim & phòng
    const updated = await model.suatchieu.findByPk(id_suat_chieu, {
      include: [
        { model: model.phim, as: "id_phim_phim", attributes: ["ten_phim"] },
        { model: model.phongchieu, as: "id_phong_phongchieu", attributes: ["ten_phong"] }
      ]
    });

    res.status(200).json({
      message: "Cập nhật suất chiếu thành công",
      suatchieu: {
        ten_phim: updated.id_phim_phim.ten_phim,
        ten_phong: updated.id_phong_phongchieu.ten_phong,
        thoi_gian: updated.thoi_gian,
        chat_luong_suat_chieu: updated.chat_luong_suat_chieu,
        ngon_ngu: updated.ngon_ngu,
        gia_tien_goc: updated.gia_tien_goc
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteShow = async (req, res) => {
   try {
      const { id_suat_chieu } = req.params;
      const show = await model.suatchieu.findByPk(id_suat_chieu);

      if (!show) return res.status(404).json({ message: "Không tìm thấy suất chiếu" });

      await show.destroy();
      res.status(200).json({ message: "Xóa suất chiếu thành công" });
   } catch (error) {
      res.status(500).json({ message: error.message });
   }
};

export {
   addShow,
   allShow,
   updateShow,
   deleteShow
}

