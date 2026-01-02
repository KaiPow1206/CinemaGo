import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';


const model = initModels(sequelize);

const allPayment = async (req, res) => {
   try {
      const payments = await model.thanhtoan.findAll({
         include: [
            {
               model: model.datve,
               as: "id_dat_ve_datve",
               attributes: ["id_dat_ve", "tong_tien", "trang_thai"],
               include: [
                  {
                     model: model.nguoidung,
                     as: "id_user_nguoidung",
                     attributes: ["id_user", "ho_ten", "email"]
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
            }
         ],
         order: [["ngay_tao", "DESC"]]
      });

      res.status(200).json({
         tong_thanh_toan: payments.length,
         danh_sach: payments
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const detailPayment = async (req, res) => {
   try {
      const { id_thanh_toan } = req.params;

      const payment = await model.thanhtoan.findByPk(id_thanh_toan, {
         include: [
            {
               model: model.datve,
               as: "id_dat_ve_datve",
               attributes: ["id_dat_ve", "tong_tien", "trang_thai", "ngay_tao"],
               include: [
                  {
                     model: model.nguoidung,
                     as: "id_user_nguoidung",
                     attributes: ["id_user", "ho_ten", "email"]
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
                  },
                  {
                     model: model.suatchieu,
                     as: "id_suat_chieu_suatchieu",
                     attributes: ["id_suat_chieu", "thoi_gian"]
                  }
               ]
            }
         ]
      });

      if (!payment) {
         return res.status(404).json({ message: "Không tìm thấy thanh toán" });
      }

      res.status(200).json(payment);
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const updatePaymentStatus = async (req, res) => {
  try {
    const { id_thanh_toan } = req.params;
    const { trang_thai } = req.body;

    if (!["THANH_CONG", "THAT_BAI", "DANG_XU_LY"].includes(trang_thai)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ" });
    }

    const payment = await model.thanhtoan.findByPk(id_thanh_toan);
    if (!payment) {
      return res.status(404).json({ message: "Không tìm thấy thanh toán" });
    }

    payment.trang_thai = trang_thai;
    await payment.save();

    res.status(200).json({
      message: "Cập nhật trạng thái thanh toán thành công",
      thanh_toan: payment
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export {
   allPayment,
   detailPayment,
   updatePaymentStatus
}