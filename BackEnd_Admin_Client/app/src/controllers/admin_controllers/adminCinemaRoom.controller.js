import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';

const model = initModels(sequelize);


const allCinemaRoomByTheater = async (req, res) => {
   try {
      const { id_rap } = req.params;
      if (!id_rap) {
         return res.status(400).json({
            message: "Vui lòng kiểm tra xem thông tin có tồn tại hay có sai sót gì không"
         })
      }
      const checkRap = await model.rap.findByPk(id_rap);

      if (!checkRap) {
         return res.status(404).json({
            message: `Không tìm thấy rạp chiếu với tên rạp đã cung cấp`
         })
      }
      const allRoomByTheater = await model.phongchieu.findAll({
         where: { id_rap },
         attributes: ["id_phong", "ten_phong", "chat_luong"]
      })

      if (allRoomByTheater.length == 0) {
         return res.status(200).json({
            message: "Chưa có phòng nào được tạo cho rạp này"
         })
      }
      return res.status(200).json({
         message: "Danh sách phòng chiếu của rạp này",
         room: allRoomByTheater
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const addCinemaRoom = async (req, res) => {
   try {
      const { id_rap } = req.params;
      const { ten_phong, chat_luong } = req.body;
      const checkRap = await model.rap.findByPk(id_rap);
      if (!checkRap) {
         return res.status(404).json({
            message: `Không tìm thấy rạp chiếu với tên rạp đã cung cấp`
         })
      }
      const checkPhongChieu = await model.phongchieu.findOne({
         where: {
            id_rap,
            ten_phong
         }
      })
      if (checkPhongChieu) {
         return res.status(400).json({
            message: `Phòng chiếu ${ten_phong} đã tồn tại. Vui lòng tạo tên rạp khác`
         })
      }
      const newPhong = await model.phongchieu.create({
         id_rap: Number(id_rap),
         ten_phong,
         chat_luong
      });
      return res.status(201).json({
         message: "Tạo phòng chiếu thành công!",
         phong_chieu: newPhong
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const fixCinemaRoom = async (req, res) => {
   try {
      const { id_phong } = req.params;
      const { ten_phong, chat_luong } = req.body;
      const updatePhongChieu = await model.phongchieu.findByPk(id_phong);
      if (!updatePhongChieu) {
         return res.status(404).json({
            message: "Không tìm thấy phòng chiếu cần chỉnh sửa"
         });
      }
      await updatePhongChieu.update({
         ten_phong,
         chat_luong
      })
      return res.status(200).json({
         message: `Đã chỉnh sửa thành công phòng ${ten_phong}`
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const deleteCinemaRoom = async (req, res) => {
   try {
      const { id_phong } = req.params;
      const removeCinemaRoom = await model.phongchieu.findOne({
         where: {
            id_phong
         }
      })
      if (!removeCinemaRoom) {
         return res.status(400).json({
            message: "Không tìm được phòng chiếu cần xóa!!!"
         })
      }
      await removeCinemaRoom.destroy();
      return res.status(200).json({
         message: `Đã loại bỏ thành công phòng chiếu ${removeCinemaRoom.ten_phong}`
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}


export {
   allCinemaRoomByTheater,
   addCinemaRoom,
   deleteCinemaRoom,
   fixCinemaRoom
}