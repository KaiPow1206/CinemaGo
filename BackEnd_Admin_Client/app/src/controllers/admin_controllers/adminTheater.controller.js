import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';

const model = initModels(sequelize);

const addTheater = async (req, res) => {
   try {
      const { ten_rap, dia_chi } = req.body;
      if (!ten_rap || !dia_chi) {
         return res.status(400).json({ message: "Admin vui lòng điền đầy đủ thông tin cần thiết" });
      }
      const checkTheater = await model.rap.findOne({
         where: {
            ten_rap
         }
      })
      if (checkTheater) {
         return res.status(400).json({ message: "Rạp đã có rồi. Vui lòng nhập thông tin rạp mới" });
      }
      const newTheater = await model.rap.create({
         ten_rap,
         dia_chi,
         ngay_tao_rap: new Date()
      })
      return res.status(200).json({
         message: "Đã thêm được rạp mới",
         theater: newTheater
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const alllTheater = async (req, res) => {
   try {
      const theater = await model.rap.findAll();
      if (theater.length == 0) {
         return res.status(200).json({
            message: "Chưa có rạp nào được thêm vào"
         })
      }
      return res.status(200).json(theater);
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const deleteTheater = async (req, res) => {
   try {
      const { id_rap } = req.params;
      const removeTheater = await model.rap.findOne({
         where: {
            id_rap
         }
      })
      if (!removeTheater) {
         return res.status(400).json({
            message: "Không tìm được rạp cần xóa!!!"
         })
      }
      await removeTheater.destroy();
      return res.status(200).json({
         message: `Đã loại bỏ thành công rạp ${removeTheater.ten_rap}`
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const fixTheater = async (req, res) => {
   try {
      const { id_rap } = req.params;
      const { ten_rap, dia_chi } = req.body;
      if (!ten_rap || !dia_chi) {
         return res.status(400).json({ message: "Admin vui lòng điền đầy đủ thông tin cần thiết" });
      }
      const updateTheater = await model.rap.findOne({
         where: {
            id_rap
         }
      })
      if (!updateTheater) {
         return res.status(400).json({
            message: "Không tìm thấy rạp cần chỉnh sửa"
         })
      }
      await updateTheater.update({
         ten_rap,
         dia_chi,
         ngay_tao_rap: new Date()
      })
      return res.status(200).json({
         message: `Đã chỉnh sửa thành công rap ${ten_rap}`
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

export {
   addTheater,
   alllTheater,
   deleteTheater,
   fixTheater,
}