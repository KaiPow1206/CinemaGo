import sequelize from '../../config/connect.js';
import initModels from "../../models/init-models.js";
import bcrypt from 'bcrypt';

const model = initModels(sequelize);

const getUserById = async (req, res) => {
   try {
      const userID = req.user.id_user;
      const user = await model.nguoidung.findOne({
         where: {
            id_user: userID
         },
         attributes: ["ho_ten", "email", "phone"]
      })
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      return res.status(200).json({
         username: user.ho_ten,
         email: user.email,
         phone: user.phone
      })
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const updateUserById = async (req, res) => {
   try {
      const userID = req.user.id_user;
      const { ho_ten } = req.body;
      if (!ho_ten) {
         return res.status(400).json({ message: " Vui lòng nhập đầy đủ thông tin" })
      }
      const user = await model.nguoidung.findOne({
         where: {
            id_user: userID
         }
      })
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      await model.nguoidung.update(
         { ho_ten },
         { where: { id_user: userID } }
      );
      return res.status(200).json({ message: `Tên ${ho_ten} đã được cập nhật thành công.` });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const changePassword = async (req, res) => {
   try {
      const userID = req.user.id_user;
      const { password_hash } = req.body;
      if (!password_hash) {
         return res.status(400).json({ message: " Vui lòng nhập đầy đủ thông tin" })
      }
      const user = await model.nguoidung.findOne({
         where: {
            id_user: userID
         }
      })
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      const hashedPassword = bcrypt.hashSync(password_hash, 10);
      await user.update({ password_hash: hashedPassword });
      return res.status(200).json({ message: "Mật khẩu đã được cập nhật thành công." });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const historyPayment = async (req, res) => {
   try {
      const userID = req.user.id_user;
      const bookingHistory = await model.datve.findAll({
         where: {
            id_user: userID
         },
         include: [{
            model: model.suatchieu,
            as: "id_suat_chieu_suatchieu",
            attributes: ["thoi_gian"],
            include: [{
               model: model.phim,
               as: "id_phim_phim",
               attributes: ["ten_phim"]
            }]
         }
            , {
            model: model.nguoidung,
            as: "id_user_nguoidung",
            attributes: ["ho_ten"]
         },
         {
            model: model.thanhtoan,
            as: "thanhtoans",
            attributes: ["phuong_thuc", "trang_thai"],
            required: false,
            where: {
               trang_thai: "THANH_CONG"
            }
         }
         ],
         attributes: ["id_dat_ve", "tong_tien", "trang_thai"],
         order: [["ngay_tao", "DESC"]]
      });

      if (!bookingHistory || bookingHistory.length === 0) {
         return res.status(404).json({ message: "Không có lịch sử đặt vé." });
      }
      const data = bookingHistory.map(booking => {
         const thanhToan = booking.thanhtoans?.[0];
         const phuongThucThanhToan = thanhToan?.phuong_thuc || null;
         return {
            id_dat_ve: booking.id_dat_ve,
            ho_ten: booking.id_user_nguoidung?.ho_ten,
            ten_phim: booking.id_suat_chieu_suatchieu?.id_phim_phim?.ten_phim,
            thoi_gian: booking.id_suat_chieu_suatchieu?.thoi_gian,
            trang_thai: booking.trang_thai,
            tong_tien: booking.tong_tien,
            phuong_thuc_thanh_toan: phuongThucThanhToan
         };
      })
      return res.status(200).json({
         message: "Lấy lịch sử đặt vé thành công",
         data
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const historyPaymentById = async (req, res) => {
   try {
      const userID = req.user.id_user;
      const { id_dat_ve } = req.params;

      const booking = await model.datve.findOne({
         where: { id_user: userID, id_dat_ve },
         attributes: ["id_dat_ve", "tong_tien", "trang_thai", "ngay_tao"],
         include: [
            {
               model: model.nguoidung,
               as: "id_user_nguoidung",
               attributes: ["ho_ten", "email"],
            },
            {
               model: model.suatchieu,
               as: "id_suat_chieu_suatchieu",
               attributes: ["thoi_gian", "gia_tien_goc"],
               include: [
                  {
                     model: model.phim,
                     as: "id_phim_phim",
                     attributes: ["ten_phim"],
                  },
                  {
                     model: model.phongchieu,
                     as: "id_phong_phongchieu",
                     attributes: ["ten_phong"],
                     include: [
                        {
                           model: model.rap,
                           as: "id_rap_rap",
                           attributes: ["ten_rap"],
                        },
                     ],
                  },
               ],
            },
            {
               model: model.ghedadat,
               as: "ghedadats",
               include: [
                  {
                     model: model.trangthaighe,
                     as: "id_trang_thai_trangthaighe",
                     attributes: ["seat_hold_expire"],
                     include: [
                        {
                           model: model.ghe,
                           as: "id_ghe_ghe",
                           attributes: ["hang_ghe", "so_thu_tu", "loai_ghe"],
                        },
                     ],
                  },
               ],
            },
            {
               model: model.voucherdatve,
               as: "voucherdatves",
               include: [
                  {
                     model: model.voucher,
                     as: "id_voucher_voucher",
                     attributes: ["ma_voucher", "giam_tien"],
                  },
               ],
               required: false,
            },
            {
               model: model.thanhtoan,
               as: "thanhtoans",
               attributes: ["phuong_thuc", "trang_thai"],
               required: false,
            },
         ],
      });

      if (!booking) {
         return res.status(404).json({ message: "Không tìm thấy vé này." });
      }

      // Fix: Sử dụng đúng alias từ Sequelize
      const suatChieu = booking.id_suat_chieu_suatchieu;
      const phim = suatChieu?.id_phim_phim;
      const phongChieu = suatChieu?.id_phong_phongchieu;
      const rap = phongChieu?.id_rap_rap;
      const voucherDatVe = booking.voucherdatves?.[0];
      const voucher = voucherDatVe?.id_voucher_voucher;

      // Tính giá gốc: tổng giá của tất cả ghế (tính theo loại ghế)
      let giaGoc = 0;
      if (suatChieu?.gia_tien_goc && booking.ghedadats?.length > 0) {
         const giaGocMotGhe = Number(suatChieu.gia_tien_goc);
         booking.ghedadats.forEach((ghedadat) => {
            const ghe = ghedadat.id_trang_thai_trangthaighe?.id_ghe_ghe;
            if (ghe) {
               let giaGhe = giaGocMotGhe;
               if (ghe.loai_ghe === "VIP") giaGhe *= 1.2;
               if (ghe.loai_ghe === "CAP_DOI") giaGhe *= 1.5;
               giaGoc += giaGhe;
            }
         });
      }

      const giamGia = voucher ? Number(voucher.giam_tien || 0) : 0;
      const tongTienThucTe = Number(booking.tong_tien || 0); // Sử dụng tong_tien từ datve, không tính lại

      const danhSachGhe = booking.ghedadats?.map((g) => {
         const ghe = g.id_trang_thai_trangthaighe?.id_ghe_ghe;
         return ghe ? `${ghe.hang_ghe}${ghe.so_thu_tu}` : null;
      }).filter(Boolean) || [];

      // Lấy thời gian hết hạn từ seat_hold_expire của trangthaighe đầu tiên
      const thoiGianHetHan = booking.ghedadats?.[0]?.id_trang_thai_trangthaighe?.seat_hold_expire || null;

      // Lấy phương thức thanh toán từ thanhtoan đầu tiên (nếu có)
      const thanhToan = booking.thanhtoans?.[0];
      const phuongThucThanhToan = thanhToan?.phuong_thuc || null;

      const result = {
         ho_ten: booking.id_user_nguoidung?.ho_ten,
         email: booking.id_user_nguoidung?.email,
         phim: phim?.ten_phim || null,
         thoi_gian: suatChieu?.thoi_gian || null,
         phong: phongChieu?.ten_phong || null,
         rap: rap?.ten_rap || null,
         ghe: danhSachGhe,
         gia_goc: giaGoc,
         voucher: voucher
            ? {
               ma_voucher: voucher.ma_voucher,
               giam_tien: giamGia,
            }
            : null,
         tong_tien: tongTienThucTe,
         trang_thai: booking.trang_thai,
         ngay_tao: booking.ngay_tao,
         thoi_gian_het_han: thoiGianHetHan,
         phuong_thuc_thanh_toan: phuongThucThanhToan,
      };

      return res.status(200).json({
         message: "Chi tiết lịch sử đặt vé",
         data: result,
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
};





export {
   getUserById,
   updateUserById,
   changePassword,
   historyPayment,
   historyPaymentById
}