import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';

const model = initModels(sequelize);


const addStatusSeat = async (req, res) => {
   try {
      const { id_suat_chieu } = req.params;

      const show = await model.suatchieu.findByPk(id_suat_chieu);
      if (!show) {
         return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
      }

      // --- Lấy danh sách ghế của phòng chiếu ---
      const listSeat = await model.ghe.findAll({
         where: { id_phong: show.id_phong }
      });

      if (listSeat.length === 0) {
         return res.status(400).json({ message: "Phòng này chưa có ghế, không thể tạo trạng thái" });
      }

      // --- Kiểm tra đã có trạng thái ghế chưa ---
      const alreadyExist = await model.trangthaighe.findOne({
         where: { id_suat_chieu }
      });
      if (alreadyExist) {
         return res.status(400).json({
            message: "Đã có trạng thái ghế cho suất chiếu này rồi"
         });
      }

      // --- Sinh danh sách trạng thái ghế ---
      const listState = listSeat.map(ghe => ({
         id_suat_chieu,
         id_ghe: ghe.id_ghe,
         tinh_trang_ghe: 'TRONG'
      }));

      await model.trangthaighe.bulkCreate(listState);

      return res.status(200).json({
         message: "Đã tạo trạng thái ghế cho suất chiếu thành công",
         id_suat_chieu,
         tong_ghe: listState.length
      });
   } catch (error) {
      console.error(error);
      return res.status(500).json({ message: error.message });
   }
};

const allStatusSeat = async (req, res) => {
   try {
      const { id_suat_chieu } = req.params;

      // --- Kiểm tra suất chiếu ---
      const show = await model.suatchieu.findByPk(id_suat_chieu);
      if (!show) {
         return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
      }

      // --- Lấy toàn bộ trạng thái ghế, kèm thông tin ghế ---
      const listState = await model.trangthaighe.findAll({
         where: { id_suat_chieu },
         include: [
            {
               model: model.ghe,
               as: "id_ghe_ghe",
               attributes: ["id_ghe", "hang_ghe", "so_thu_tu", "loai_ghe"]
            }
         ],
         order: [
            [{ model: model.ghe, as: "id_ghe_ghe" }, "hang_ghe", "ASC"],
            [{ model: model.ghe, as: "id_ghe_ghe" }, "so_thu_tu", "ASC"]
         ]
      });

      if (listState.length === 0) {
         return res.status(404).json({
            message: "Chưa có dữ liệu trạng thái ghế cho suất chiếu này"
         });
      }

      // --- Trả kết quả ---
      const data = listState.map(item => ({
         id_ghe: item.id_ghe,
         hang_ghe: item.id_ghe_ghe.hang_ghe, // sửa lại ở đây
         so_thu_tu: item.id_ghe_ghe.so_thu_tu,
         loai_ghe: item.id_ghe_ghe.loai_ghe,
         tinh_trang_ghe: item.tinh_trang_ghe
      }));

      return res.status(200).json({
         id_suat_chieu,
         tong_ghe: data.length,
         danh_sach: data
      });
   } catch (error) {
      console.error(error);
      return res.status(500).json({ message: error.message });
   }
};

const updateStatusSeat = async (req, res) => {
   try {
      const { id_suat_chieu } = req.params;
      const { danh_sach_ghe } = req.body; 

      if (!danh_sach_ghe || !Array.isArray(danh_sach_ghe) || danh_sach_ghe.length === 0) {
         return res.status(400).json({ message: "Vui lòng truyền danh_sach_ghe dạng mảng id" });
      }

      const show = await model.suatchieu.findByPk(id_suat_chieu);
      if (!show) {
         return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
      }

      await model.trangthaighe.update(
         { tinh_trang_ghe: "TRONG", seat_hold_expire: null },
         {
            where: {
               id_suat_chieu,
               id_ghe: danh_sach_ghe
            }
         }
      );

      // Lấy danh sách trạng thái ghế sau khi update
      const listState = await model.trangthaighe.findAll({
         where: { id_suat_chieu },
         include: [
            {
               model: model.ghe,
               as: "id_ghe_ghe",
               attributes: ["id_ghe", "hang_ghe", "so_thu_tu", "loai_ghe"]
            }
         ],
         order: [
            [{ model: model.ghe, as: "id_ghe_ghe" }, "hang_ghe", "ASC"],
            [{ model: model.ghe, as: "id_ghe_ghe" }, "so_thu_tu", "ASC"]
         ]
      });

      const data = listState.map(item => ({
         id_ghe: item.id_ghe,
         hang_ghe: item.id_ghe_ghe.hang_ghe,
         so_thu_tu: item.id_ghe_ghe.so_thu_tu,
         loai_ghe: item.id_ghe_ghe.loai_ghe,
         tinh_trang_ghe: item.tinh_trang_ghe
      }));

      return res.status(200).json({
         message: "Đã cập nhật trạng thái ghế thành công",
         id_suat_chieu,
         tong_ghe: data.length,
         danh_sach: data
      });

   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
};



export {
   addStatusSeat,
   allStatusSeat,
   updateStatusSeat
}
