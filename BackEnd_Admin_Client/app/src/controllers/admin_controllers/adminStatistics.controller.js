import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';

const model = initModels(sequelize);

const getStatistics = async (req, res) => {
  try {
    // 1. Tổng số người dùng (khách hàng)
    const totalUsers = await model.nguoidung.count({
      where: { role_user: 'khach_hang' }
    });

    // 2. Tổng số đơn đặt vé
    const totalOrders = await model.datve.count();

    // 3. Tổng số đơn đã thanh toán
    const paidOrders = await model.datve.count({
      where: {
        trang_thai: ['THANH_TOAN', 'DA_THANH_TOAN']
      }
    });

    // 4. Tổng số đơn chưa thanh toán
    const unpaidOrders = await model.datve.count({
      where: { trang_thai: 'CHO_THANH_TOAN' }
    });

    // 5. Tổng số đơn đã hủy
    const cancelledOrders = await model.datve.count({
      where: { trang_thai: 'HUY' }
    });

    // 6. Tổng doanh thu (từ các đơn đã thanh toán)
    const allPaidOrders = await model.datve.findAll({
      where: {
        trang_thai: ['THANH_TOAN', 'DA_THANH_TOAN']
      },
      attributes: ['tong_tien']
    });

    let totalRevenue = 0;
    allPaidOrders.forEach(order => {
      totalRevenue += Number(order.tong_tien || 0);
    });

    // 7. Tổng số phim
    const totalMovies = await model.phim.count({
      where: { is_true: true }
    });

    // 8. Tổng số rạp
    const totalTheaters = await model.rap.count();

    // 9. Tổng số phòng chiếu
    const totalRooms = await model.phongchieu.count();

    // 10. Tổng số suất chiếu
    const totalShowtimes = await model.suatchieu.count();

    // 11. Tổng số thanh toán thành công
    const successfulPayments = await model.thanhtoan.count({
      where: { trang_thai: 'THANH_CONG' }
    });

    // 12. Tổng số voucher
    const totalVouchers = await model.voucher.count();

    // 13. Top 5 phim bán chạy nhất (theo số đơn đặt vé)
    const allOrders = await model.datve.findAll({
      include: [{
        model: model.suatchieu,
        as: "id_suat_chieu_suatchieu",
        attributes: ["id_phim"],
        include: [{
          model: model.phim,
          as: "id_phim_phim",
          attributes: ["id_phim", "ten_phim"]
        }]
      }]
    });

    const movieCount = {};
    allOrders.forEach(order => {
      const phim = order.id_suat_chieu_suatchieu?.id_phim_phim;
      if (phim && phim.ten_phim) {
        if (!movieCount[phim.ten_phim]) {
          movieCount[phim.ten_phim] = 0;
        }
        movieCount[phim.ten_phim]++;
      }
    });

    const topMoviesList = Object.entries(movieCount)
      .map(([ten_phim, so_luong_dat]) => ({ ten_phim, so_luong_dat }))
      .sort((a, b) => b.so_luong_dat - a.so_luong_dat)
      .slice(0, 5);

    // 14. Doanh thu theo phương thức thanh toán
    const vnpayPayments = await model.thanhtoan.findAll({
      where: {
        phuong_thuc: 'VNPAY',
        trang_thai: 'THANH_CONG'
      },
      attributes: ['so_tien']
    });

    const cashPayments = await model.thanhtoan.findAll({
      where: {
        phuong_thuc: 'TIEN_MAT',
        trang_thai: 'THANH_CONG'
      },
      attributes: ['so_tien']
    });

    let vnpayRevenue = 0;
    vnpayPayments.forEach(payment => {
      vnpayRevenue += Number(payment.so_tien || 0);
    });

    let cashRevenue = 0;
    cashPayments.forEach(payment => {
      cashRevenue += Number(payment.so_tien || 0);
    });

    res.status(200).json({
      message: "Lấy thống kê thành công",
      data: {
        tong_so_nguoi_dung: totalUsers,
        tong_so_don_dat_ve: totalOrders,
        don_da_thanh_toan: paidOrders,
        don_chua_thanh_toan: unpaidOrders,
        don_da_huy: cancelledOrders,
        tong_doanh_thu: totalRevenue,
        tong_so_phim: totalMovies,
        tong_so_rap: totalTheaters,
        tong_so_phong: totalRooms,
        tong_so_suat_chieu: totalShowtimes,
        tong_so_thanh_toan_thanh_cong: successfulPayments,
        tong_so_voucher: totalVouchers,
        top_phim_ban_chay: topMoviesList,
        doanh_thu_theo_phuong_thuc: {
          vnpay: vnpayRevenue,
          tien_mat: cashRevenue
        }
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { getStatistics };

