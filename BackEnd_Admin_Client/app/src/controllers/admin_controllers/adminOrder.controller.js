import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';


const model = initModels(sequelize);


const allOrder = async (req, res) => {
   try {
      const orders = await model.datve.findAll({
         include: [
            {
               model: model.nguoidung,
               as: "id_user_nguoidung",
               attributes: ["id_user", "ho_ten", "email"]
            },
            {
               model: model.suatchieu,
               as: "id_suat_chieu_suatchieu",
               attributes: ["id_suat_chieu", "thoi_gian", "id_phim"],
               include: [{
                  model: model.phim,
                  as: "id_phim_phim",
                  attributes: ["id_phim", "ten_phim"]
               }]
            },
            {
               model: model.thanhtoan,
               as: "thanhtoans",
               attributes: ["id_thanh_toan", "so_tien", "phuong_thuc", "trang_thai", "ma_giao_dich"]
            },
            {
               model: model.ghedadat,
               as: "ghedadats",
               include: [
                  {
                     model: model.trangthaighe,
                     as: "id_trang_thai_trangthaighe",
                     include: [
                        {
                           model: model.ghe,
                           as: "id_ghe_ghe",
                           attributes: ["id_ghe", "hang_ghe", "so_thu_tu", "loai_ghe"]
                        }
                     ]
                  }
               ]
            },
            {
               model: model.voucherdatve,
               as: "voucherdatves",
               include: [
                  {
                     model: model.voucher,
                     as: "id_voucher_voucher",
                     attributes: ["id_voucher", "ma_voucher", "giam_tien"]
                  }
               ]
            }
         ],
         order: [["ngay_tao", "DESC"]]
      });

      return res.status(200).json({
         tong_don: orders.length,
         danh_sach: orders
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const allDetailOrder = async (req, res) => {
   try {
      const { id_dat_ve } = req.params;
      const order = await model.datve.findByPk(id_dat_ve, {
         include: [
            {
               model: model.nguoidung,
               as: "id_user_nguoidung",
               attributes: ["id_user", "ho_ten", "email"]
            },
            {
               model: model.suatchieu,
               as: "id_suat_chieu_suatchieu",
               attributes: ["id_suat_chieu", "thoi_gian", "id_phim"],
               include: [{
                  model: model.phim,
                  as: "id_phim_phim",
                  attributes: ["id_phim", "ten_phim"]
               }]
            },
            {
               model: model.thanhtoan,
               as: "thanhtoans",
               attributes: ["id_thanh_toan", "so_tien", "phuong_thuc", "trang_thai", "ma_giao_dich"]
            },
            {
               model: model.ghedadat,
               as: "ghedadats",
               include: [
                  {
                     model: model.trangthaighe,
                     as: "id_trang_thai_trangthaighe",
                     include: [
                        {
                           model: model.ghe,
                           as: "id_ghe_ghe",
                           attributes: ["id_ghe", "hang_ghe", "so_thu_tu", "loai_ghe"]
                        }
                     ]
                  }
               ]
            },
            {
               model: model.voucherdatve,
               as: "voucherdatves",
               include: [
                  {
                     model: model.voucher,
                     as: "id_voucher_voucher",
                     attributes: ["id_voucher", "ma_voucher", "giam_tien"]
                  }
               ]
            }
         ]
      });

      if (!order) {
         return res.status(404).json({ message: "Không tìm thấy đơn đặt vé" });
      }

      return res.status(200).json(order);
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const updateOrderStatus = async (req, res) => {
   try {
      const { id_dat_ve } = req.params;
      const { trang_thai } = req.body;

      const validStatuses = ["CHO_THANH_TOAN", "THANH_TOAN", "DA_THANH_TOAN", "HUY", "HOAN_TIEN"];
      if (!validStatuses.includes(trang_thai)) {
         return res.status(400).json({ message: "Trạng thái không hợp lệ" });
      }

      const order = await model.datve.findByPk(id_dat_ve);
      if (!order) {
         return res.status(404).json({ message: "Không tìm thấy đơn đặt vé" });
      }

      order.trang_thai = trang_thai;
      await order.save();

      res.status(200).json({
         message: "Cập nhật trạng thái đơn đặt vé thành công",
         id_dat_ve,
         trang_thai_moi: trang_thai
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

export {
   allOrder,
   allDetailOrder,
   updateOrderStatus
}
