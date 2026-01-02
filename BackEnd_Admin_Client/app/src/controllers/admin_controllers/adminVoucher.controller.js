import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';

const model = initModels(sequelize);

const allVoucher = async (req, res) => {
   try {
      const voucher = await model.voucher.findAll();
      if (voucher.length == 0) {
         return res.status(200).json({
            message: "Chưa có voucher nào được tạo"
         })
      }
      return res.status(200).json({
         message: "Tất cả voucher đang có",
         voucher: voucher
      })

   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const addVoucher = async (req, res) => {
   try {
      const { ma_voucher, mo_ta, giam_tien, gia_tri_don_hang_toi_thieu, gioi_han_su_dung } = req.body;
      if (!ma_voucher || !mo_ta || !giam_tien || !gia_tri_don_hang_toi_thieu || !gioi_han_su_dung) {
         return res.status(400).json({ message: "Admin vui lòng điền đầy đủ thông tin cần thiết" });
      }
      const checkVoucher = await model.voucher.findOne({
         where: {
            ma_voucher
         }
      })
      if (checkVoucher) {
         return res.status(400).json({ message: "Voucher đã có rồi. Vui lòng nhập thông tin voucher mới" });
      }
      const newVoucher = await model.voucher.create({
         ma_voucher,
         mo_ta,
         giam_tien,
         gia_tri_don_hang_toi_thieu,
         gioi_han_su_dung,
         ngay_tao_voucher: new Date()
      })
      return res.status(200).json({
         message: "Đã thêm được voucher mới",
         voucher: newVoucher
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const fixVoucher = async (req, res) => {
   try {
      const { id_voucher } = req.params;
      const { ma_voucher, mo_ta, giam_tien, gia_tri_don_hang_toi_thieu, gioi_han_su_dung} = req.body;
      if (!ma_voucher || !mo_ta || !giam_tien || !gia_tri_don_hang_toi_thieu || !gioi_han_su_dung) {
         return res.status(400).json({ message: "Admin vui lòng điền đầy đủ thông tin cần thiết" });
      }
      const updateVoucher = await model.voucher.findOne({
         id_voucher
      })
      if (!updateVoucher) {
         return res.status(400).json({
            message: "Không tìm thấy voucher cần chỉnh sửa"
         })
      }
      await updateVoucher.update({
         ma_voucher,
         mo_ta,
         giam_tien,
         gia_tri_don_hang_toi_thieu,
         gioi_han_su_dung,
         ngay_tao_voucher: new Date()
      })
      return res.status(200).json({
         message: `Đã chỉnh sửa thành công ${ma_voucher}`
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const deleteVoucher = async (req,res) => {
   try {
      const {id_voucher} = req.params;
      const removeVoucher = await model.voucher.findOne({
         where: {
            id_voucher
         },
         attributes:["ma_voucher"]
      })
      if (!removeVoucher){
         return res.status(400).json({
            message:"Không tìm thấy voucher cần xóa!!!"
         })
      }
      await removeVoucher.destroy();
      return res.status(200).json({
         message: `Đã loại bỏ thành công voucher ${removeVoucher.ma_voucher}`
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

export {
   allVoucher,
   addVoucher,
   fixVoucher,
   deleteVoucher
}