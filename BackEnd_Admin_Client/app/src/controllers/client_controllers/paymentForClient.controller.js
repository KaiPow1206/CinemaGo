import sequelize from '../../config/connect.js';
import initModels from "../../models/init-models.js";
import { Op} from 'sequelize';

const model = initModels(sequelize);

const releaseExpiredSeats = async () => {
  try {
    const now = new Date();

    // 1️⃣ Kiểm tra xem có ghế nào GIU_CHO hết hạn không
    const countExpired = await model.trangthaighe.count({
      where: {
        tinh_trang_ghe: "GIU_CHO",
        seat_hold_expire: { [Op.lte]: now },
      },
    });

    if (countExpired === 0) {
      // Không có ghế hết hạn => không làm gì cả
      return;
    }

    // 2️⃣ Lấy ghế hết hạn kèm thông tin liên kết vé
    const expiredSeats = await model.trangthaighe.findAll({
      where: {
        tinh_trang_ghe: "GIU_CHO",
        seat_hold_expire: { [Op.lte]: now },
      },
      include: [
        { model: model.ghedadat, as: "ghedadats" },
      ],
    });

    const datVeIdsToCancel = new Set();

    for (const seat of expiredSeats) {
      seat.tinh_trang_ghe = "TRONG";
      seat.seat_hold_expire = null;
      await seat.save();

      seat.ghedadats.forEach(gd => datVeIdsToCancel.add(gd.id_dat_ve));
    }

    // 3️⃣ Hủy vé CHO_THANH_TOAN liên quan
    if (datVeIdsToCancel.size > 0) {
      await model.datve.update(
        { trang_thai: "HUY" },
        {
          where: {
            id_dat_ve: Array.from(datVeIdsToCancel),
            trang_thai: "CHO_THANH_TOAN",
          },
        }
      );
      console.log(`Đã hủy ${datVeIdsToCancel.size} đơn đặt vé hết hạn.`);
    }

  } catch (error) {
    console.error("Lỗi giải phóng ghế:", error);
  }
};

setInterval(releaseExpiredSeats, 60 * 1000);

releaseExpiredSeats();


const createPaymentForClient = async (req, res) => {
   try {
      const userID = req.user.id_user;
      const { id_phim, id_suat_chieu, danh_sach_ghe } = req.body;

      if (!id_phim || !id_suat_chieu || !Array.isArray(danh_sach_ghe) || danh_sach_ghe.length === 0) {
         return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin" });
      }

      // 1️⃣ Kiểm tra suất chiếu hợp lệ
      const checkShowTime = await model.suatchieu.findOne({
         where: { id_suat_chieu, id_phim },
         include: [{ model: model.phongchieu, as: "id_phong_phongchieu" }],
      });
      if (!checkShowTime) {
         return res.status(404).json({ message: "Suất chiếu không tồn tại hoặc không khớp với phim." });
      }

      // 2️⃣ Lấy danh sách id_ghe theo yêu cầu
      const listSeat = await model.ghe.findAll({
         where: {
            id_phong: checkShowTime.id_phong,
            hang_ghe: danh_sach_ghe.map(g => g.hang_ghe),
            so_thu_tu: danh_sach_ghe.map(g => g.so_thu_tu),
         },
      });
      if (listSeat.length !== danh_sach_ghe.length) {
         return res.status(400).json({ message: "Một số ghế không hợp lệ trong phòng chiếu này." });
      }

      const idListSeat = listSeat.map(g => g.id_ghe);

      // 3️⃣ Kiểm tra trạng thái ghế
      const statusListSeat = await model.trangthaighe.findAll({
         where: { id_suat_chieu, id_ghe: idListSeat },
      });

      const gheBiDat = statusListSeat.filter(g => g.tinh_trang_ghe !== "TRONG");
      if (gheBiDat.length > 0) {
         return res.status(400).json({
            message: "Một số ghế đã có người đặt hoặc đang giữ chỗ.",
            ghe_bi_trung: gheBiDat.map(g => g.id_ghe),
         });
      }

      let tongTien = 0;
      for (const ghe of listSeat) {
         let gia = Number(checkShowTime.gia_tien_goc);
         if (ghe.loai_ghe === "VIP") gia *= 1.2;
         if (ghe.loai_ghe === "CAP_DOI") gia *= 1.5;
         tongTien += gia;
      }

      // 5️⃣ Tạo đơn đặt vé
      const datVe = await model.datve.create({
         id_user: userID,
         id_suat_chieu,
         tong_tien: tongTien,
         trang_thai: "CHO_THANH_TOAN",
      });

      // 6️⃣ Liên kết ghế và giữ chỗ
      for (const trangThai of statusListSeat) {
         await model.ghedadat.create({
            id_dat_ve: datVe.id_dat_ve,
            id_trang_thai: trangThai.id_trang_thai,
         });

         trangThai.tinh_trang_ghe = "GIU_CHO";
         trangThai.seat_hold_expire = new Date(Date.now() + 15 * 60 * 1000); // Giữ 10 phút
         await trangThai.save();
      }

      // 7️⃣ Trả về kết quả
      return res.status(200).json({
         message: "Đã đặt vé giữ chỗ thành công. Vui lòng hoàn tất thanh toán trong 10 phút.",
         data: {
            id_dat_ve: datVe.id_dat_ve,
            phim: checkShowTime.id_phim,
            phong: checkShowTime.id_phong,
            danh_sach_ghe: listSeat.map(g => ({
               hang_ghe: g.hang_ghe,
               so_thu_tu: g.so_thu_tu,
               loai_ghe: g.loai_ghe,
            })),
            tong_tien: tongTien,
            trang_thai: datVe.trang_thai,
         },
      });
   } catch (error) {
      console.error(error);
      return res.status(500).json({ message: error.message });
   }
};

const paymentClientByCash = async (req, res) => {
   try {
      const userID = req.user.id_user;
      const { id_dat_ve, ma_voucher } = req.body;

      const datVe = await model.datve.findOne({
         where: { id_dat_ve, id_user: userID },
         include: [
            {
               model: model.suatchieu,
               as: "id_suat_chieu_suatchieu",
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
         ],
      });

      if (!datVe) {
         return res.status(404).json({ message: "Không tìm thấy vé này." });
      }

      let tongTien = datVe.tong_tien;
      let voucherInfo = null;

      if (ma_voucher) {
         const voucher = await model.voucher.findOne({ where: { ma_voucher } });
         if (!voucher || !voucher.kich_hoat) {
            return res.status(400).json({ message: "Voucher không hợp lệ hoặc đã hết hạn." });
         }

         if (tongTien < voucher.gia_tri_don_hang_toi_thieu) {
            return res.status(400).json({ message: `Voucher chỉ áp dụng cho đơn >= ${voucher.gia_tri_don_hang_toi_thieu}` });
         }

         // Giảm tiền
         tongTien -= Number(voucher.giam_tien);
         if (tongTien < 0) tongTien = 0;

         // Cập nhật số lần sử dụng và kích hoạt
         voucher.da_su_dung += 1;
         if (voucher.da_su_dung >= voucher.gioi_han_su_dung) voucher.kich_hoat = false;
         await voucher.save();

         // Lưu mối quan hệ DatVe - Voucher
         await model.voucherdatve.create({
            id_dat_ve: datVe.id_dat_ve,
            id_voucher: voucher.id_voucher,
         });

         voucherInfo = {
            ma_voucher: voucher.ma_voucher,
            giam_tien: voucher.giam_tien,
         };
      }

      // 3️⃣ Cập nhật trạng thái ghế thành "DA_DAT"
      const idTrangThaiList = datVe.ghedadats.map(g => g.id_trang_thai);
      await model.trangthaighe.update(
         { tinh_trang_ghe: "DA_DAT" },
         { where: { id_trang_thai: idTrangThaiList } }
      );

      // 4️⃣ Cập nhật trạng thái đặt vé thành "THANH_TOAN"
      await datVe.update({ trang_thai: "THANH_TOAN", tong_tien: tongTien });

      // 5️⃣ Tạo bản ghi thanh toán
      await model.thanhtoan.create({
         id_dat_ve,
         so_tien: tongTien,
         phuong_thuc: "TIEN_MAT",
         trang_thai: "THANH_CONG",
      });

      // 6️⃣ Trả về kết quả
      return res.status(200).json({
         message: "Quý khách đã đật vé thành công thông qua phương thức tiền mặt. Vui lòng đến quầy làm thủ tục trước thời gian chiếu",
         data: {
            ho_ten: req.user.ho_ten,
            ten_phim: datVe.id_suat_chieu_suatchieu.id_phim_phim.ten_phim,
            thoi_gian: datVe.id_suat_chieu_suatchieu.thoi_gian,
            phong: datVe.id_suat_chieu_suatchieu.id_phong_phongchieu.ten_phong,
            danh_sach_ghe: datVe.ghedadats.map(g => {
               const ghe = g.id_trang_thai_trangthaighe.id_ghe_ghe;
               return `${ghe.hang_ghe}${ghe.so_thu_tu} (${ghe.loai_ghe})`;
            }),
            tong_tien: tongTien,
            trang_thai_dat_ve: datVe.trang_thai,
            voucher: voucherInfo || {},
         },
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}


export {
   createPaymentForClient,
   paymentClientByCash,
};
