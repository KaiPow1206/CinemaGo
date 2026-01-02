import React, { useEffect, useState } from "react";
import { getStatistics } from "../services/fetchFromApi";
import { toast } from "react-toastify";

const ThongKe = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      const data = await getStatistics();
      setStatistics(data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi tải thống kê");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const exportToCSV = () => {
    if (!statistics) {
      toast.error("Không có dữ liệu để xuất");
      return;
    }

    // Tạo dữ liệu CSV
    const csvRows = [];

    // Header
    csvRows.push("THỐNG KÊ TỔNG QUAN - CINEMAGO");
    csvRows.push(`Ngày xuất: ${new Date().toLocaleString("vi-VN")}`);
    csvRows.push("");

    // Thống kê chính
    csvRows.push("THỐNG KÊ CHÍNH");
    csvRows.push("Chỉ số,Giá trị");
    csvRows.push(`Tổng người dùng,${statistics.tong_so_nguoi_dung}`);
    csvRows.push(`Tổng đơn đặt vé,${statistics.tong_so_don_dat_ve}`);
    csvRows.push(`Tổng doanh thu,${statistics.tong_doanh_thu}`);
    csvRows.push(`Tổng số phim,${statistics.tong_so_phim}`);
    csvRows.push("");

    // Trạng thái đơn hàng
    csvRows.push("TRẠNG THÁI ĐƠN HÀNG");
    csvRows.push("Trạng thái,Số lượng");
    csvRows.push(`Đã thanh toán,${statistics.don_da_thanh_toan}`);
    csvRows.push(`Chưa thanh toán,${statistics.don_chua_thanh_toan}`);
    csvRows.push(`Đã hủy,${statistics.don_da_huy}`);
    csvRows.push("");

    // Hệ thống
    csvRows.push("HỆ THỐNG");
    csvRows.push("Loại,Số lượng");
    csvRows.push(`Rạp,${statistics.tong_so_rap}`);
    csvRows.push(`Phòng chiếu,${statistics.tong_so_phong}`);
    csvRows.push(`Suất chiếu,${statistics.tong_so_suat_chieu}`);
    csvRows.push(`Voucher,${statistics.tong_so_voucher}`);
    csvRows.push("");

    // Thanh toán
    csvRows.push("THANH TOÁN");
    csvRows.push("Loại,Số lượng/Doanh thu");
    csvRows.push(`Thanh toán thành công,${statistics.tong_so_thanh_toan_thanh_cong}`);
    csvRows.push(`Doanh thu VNPay,${statistics.doanh_thu_theo_phuong_thuc.vnpay}`);
    csvRows.push(`Doanh thu Tiền mặt,${statistics.doanh_thu_theo_phuong_thuc.tien_mat}`);
    csvRows.push("");

    // Top phim bán chạy
    csvRows.push("TOP 5 PHIM BÁN CHẠY NHẤT");
    csvRows.push("Thứ hạng,Tên phim,Số đơn đặt");
    if (statistics.top_phim_ban_chay && statistics.top_phim_ban_chay.length > 0) {
      statistics.top_phim_ban_chay.forEach((phim, index) => {
        csvRows.push(`${index + 1},"${phim.ten_phim}",${phim.so_luong_dat}`);
      });
    } else {
      csvRows.push("Chưa có dữ liệu");
    }

    // Chuyển đổi sang CSV string
    const csvContent = csvRows.join("\n");

    // Tạo blob và download
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", `thong_ke_cinemago_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Xuất file CSV thành công!");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg">Đang tải dữ liệu...</div>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-red-500">Không thể tải dữ liệu thống kê</div>
      </div>
    );
  }

  return (
    <div className="p-5">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Thống kê tổng quan</h2>
        <button
          onClick={exportToCSV}
          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-2 px-6 rounded-lg shadow-md transition-all duration-200 flex items-center gap-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Xuất CSV
        </button>
      </div>

      {/* Thống kê chính */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div>
            <p className="text-gray-600 text-sm mb-1">Tổng người dùng</p>
            <p className="text-3xl font-bold text-blue-600">{statistics.tong_so_nguoi_dung}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div>
            <p className="text-gray-600 text-sm mb-1">Tổng đơn đặt vé</p>
            <p className="text-3xl font-bold text-green-600">{statistics.tong_so_don_dat_ve}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div>
            <p className="text-gray-600 text-sm mb-1">Tổng doanh thu</p>
            <p className="text-2xl font-bold text-orange-600">
              {formatCurrency(statistics.tong_doanh_thu)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div>
            <p className="text-gray-600 text-sm mb-1">Tổng số phim</p>
            <p className="text-3xl font-bold text-purple-600">{statistics.tong_so_phim}</p>
          </div>
        </div>
      </div>

      {/* Thống kê đơn hàng */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Trạng thái đơn hàng</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Đã thanh toán:</span>
              <span className="font-bold text-green-600">{statistics.don_da_thanh_toan}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Chưa thanh toán:</span>
              <span className="font-bold text-yellow-600">{statistics.don_chua_thanh_toan}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Đã hủy:</span>
              <span className="font-bold text-red-600">{statistics.don_da_huy}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Hệ thống</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Rạp:</span>
              <span className="font-bold">{statistics.tong_so_rap}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Phòng chiếu:</span>
              <span className="font-bold">{statistics.tong_so_phong}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Suất chiếu:</span>
              <span className="font-bold">{statistics.tong_so_suat_chieu}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Voucher:</span>
              <span className="font-bold">{statistics.tong_so_voucher}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Thanh toán</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Thành công:</span>
              <span className="font-bold text-green-600">
                {statistics.tong_so_thanh_toan_thanh_cong}
              </span>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-gray-600 text-sm mb-2">Doanh thu theo phương thức:</p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">VNPay:</span>
                  <span className="font-bold text-blue-600">
                    {formatCurrency(statistics.doanh_thu_theo_phuong_thuc.vnpay)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Tiền mặt:</span>
                  <span className="font-bold text-green-600">
                    {formatCurrency(statistics.doanh_thu_theo_phuong_thuc.tien_mat)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top phim bán chạy */}
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Top 5 phim bán chạy nhất</h3>
        {statistics.top_phim_ban_chay && statistics.top_phim_ban_chay.length > 0 ? (
          <div className="space-y-3">
            {statistics.top_phim_ban_chay.map((phim, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-orange-500">#{index + 1}</span>
                  <span className="font-semibold text-gray-800">{phim.ten_phim}</span>
                </div>
                <span className="font-bold text-blue-600">{phim.so_luong_dat} đơn</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">Chưa có dữ liệu phim bán chạy</p>
        )}
      </div>
    </div>
  );
};

export default ThongKe;

