import React, { useEffect, useState } from "react";
import {
  allDatVe,
  allThanhToan,
  updateDatVe,
  updateThanhToan
} from "../services/fetchFromApi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const QuanLi = () => {
  const [donDatVe, setDonDatVe] = useState([]);
  const [thanhToan, setThanhToan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("orders"); // "orders" or "payments"
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const datVeResp = await allDatVe();
      const datVeList = Array.isArray(datVeResp.danh_sach) ? datVeResp.danh_sach : [];
      setDonDatVe(datVeList);

      const thanhToanResp = await allThanhToan();
      const thanhToanList = Array.isArray(thanhToanResp.danh_sach) ? thanhToanResp.danh_sach : [];
      setThanhToan(thanhToanList);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const result = await Swal.fire({
      title: "⚠️ Xác nhận cập nhật",
      html: `Bạn có chắc chắn muốn cập nhật trạng thái đơn <b>#${orderId}</b> thành <b>${newStatus}</b>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xác nhận",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#6c757d",
    });

    if (result.isConfirmed) {
      try {
        await updateDatVe(orderId, { trang_thai: newStatus });
        toast.success("Cập nhật trạng thái đơn đặt vé thành công");
        fetchAll();
      } catch (err) {
        toast.error(err.response?.data?.message || "Lỗi khi cập nhật trạng thái");
      }
    }
  };

  const handleUpdatePaymentStatus = async (paymentId, newStatus) => {
    const result = await Swal.fire({
      title: "⚠️ Xác nhận cập nhật",
      html: `Bạn có chắc chắn muốn cập nhật trạng thái thanh toán <b>#${paymentId}</b> thành <b>${newStatus}</b>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xác nhận",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#6c757d",
    });

    if (result.isConfirmed) {
      try {
        await updateThanhToan(paymentId, { trang_thai: newStatus });
        toast.success("Cập nhật trạng thái thanh toán thành công");
        fetchAll();
      } catch (err) {
        toast.error(err.response?.data?.message || "Lỗi khi cập nhật trạng thái");
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      CHO_THANH_TOAN: { color: "bg-yellow-100 text-yellow-800", text: "Chờ thanh toán" },
      THANH_TOAN: { color: "bg-blue-100 text-blue-800", text: "Đã thanh toán" },
      DA_THANH_TOAN: { color: "bg-green-100 text-green-800", text: "Đã thanh toán" },
      HUY: { color: "bg-red-100 text-red-800", text: "Đã hủy" },
      HOAN_TIEN: { color: "bg-purple-100 text-purple-800", text: "Hoàn tiền" },
      THANH_CONG: { color: "bg-green-100 text-green-800", text: "Thành công" },
      THAT_BAI: { color: "bg-red-100 text-red-800", text: "Thất bại" },
      DANG_XU_LY: { color: "bg-yellow-100 text-yellow-800", text: "Đang xử lý" },
    };
    const config = statusConfig[status] || { color: "bg-gray-100 text-gray-800", text: status };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const getPaymentMethodBadge = (method) => {
    if (!method) return null;
    const methods = {
      VNPAY: { color: "bg-blue-100 text-blue-800", text: "💳 VNPay" },
      TIEN_MAT: { color: "bg-green-100 text-green-800", text: "💵 Tiền mặt" },
    };
    const config = methods[method] || { color: "bg-gray-100 text-gray-800", text: method };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("vi-VN");
  };

  const formatCurrency = (amount) => {
    if (!amount) return "0 ₫";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  // Filter orders
  const filteredOrders = donDatVe.filter((order) => {
    const matchesStatus = filterStatus === "all" || order.trang_thai === filterStatus;
    const matchesSearch =
      searchTerm === "" ||
      order.id_dat_ve?.toString().includes(searchTerm) ||
      order.id_user_nguoidung?.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id_user_nguoidung?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Filter payments
  const filteredPayments = thanhToan.filter((payment) => {
    const matchesStatus = filterStatus === "all" || payment.trang_thai === filterStatus;
    const matchesSearch =
      searchTerm === "" ||
      payment.id_thanh_toan?.toString().includes(searchTerm) ||
      payment.id_dat_ve_datve?.id_user_nguoidung?.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.id_dat_ve_datve?.id_user_nguoidung?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg">Đang tải dữ liệu...</div>
      </div>
    );
  }

  return (
    <div className="p-5">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Quản lý Đơn đặt vé & Thanh toán</h2>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => {
            setActiveTab("orders");
            setFilterStatus("all");
            setSearchTerm("");
          }}
          className={`px-4 py-2 font-semibold transition ${
            activeTab === "orders"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          Đơn đặt vé ({donDatVe.length})
        </button>
        <button
          onClick={() => {
            setActiveTab("payments");
            setFilterStatus("all");
            setSearchTerm("");
          }}
          className={`px-4 py-2 font-semibold transition ${
            activeTab === "payments"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          Thanh toán ({thanhToan.length})
        </button>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex gap-4">
        <input
          type="text"
          placeholder="Tìm kiếm theo mã đơn, tên, email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Tất cả trạng thái</option>
          {activeTab === "orders" ? (
            <>
              <option value="CHO_THANH_TOAN">Chờ thanh toán</option>
              <option value="THANH_TOAN">Đã thanh toán</option>
              <option value="DA_THANH_TOAN">Đã thanh toán</option>
              <option value="HUY">Đã hủy</option>
            </>
          ) : (
            <>
              <option value="THANH_CONG">Thành công</option>
              <option value="THAT_BAI">Thất bại</option>
              <option value="DANG_XU_LY">Đang xử lý</option>
            </>
          )}
        </select>
      </div>

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-500 bg-white rounded-lg">
              Không có đơn đặt vé nào
            </div>
          ) : (
            filteredOrders.map((order) => {
              const user = order.id_user_nguoidung;
              const suatChieu = order.id_suat_chieu_suatchieu;
              const phim = suatChieu?.id_phim_phim;
              const voucher = order.voucherdatves?.[0]?.id_voucher_voucher;
              const gheList = order.ghedadats?.map((g) => {
                const ghe = g.id_trang_thai_trangthaighe?.id_ghe_ghe;
                return ghe ? `${ghe.hang_ghe}${ghe.so_thu_tu}` : null;
              }).filter(Boolean) || [];

              return (
                <div
                  key={order.id_dat_ve}
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-800">
                          Đơn #{order.id_dat_ve}
                        </h3>
                        {getStatusBadge(order.trang_thai)}
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">
                            <span className="font-semibold">Khách hàng:</span> {user?.ho_ten || "N/A"}
                          </p>
                          <p className="text-gray-600">
                            <span className="font-semibold">Email:</span> {user?.email || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">
                            <span className="font-semibold">Phim:</span> {phim?.ten_phim || "N/A"}
                          </p>
                          <p className="text-gray-600">
                            <span className="font-semibold">Thời gian:</span>{" "}
                            {suatChieu?.thoi_gian ? formatDate(suatChieu.thoi_gian) : "N/A"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 text-sm">
                        <p className="text-gray-600">
                          <span className="font-semibold">Ghế:</span> {gheList.join(", ") || "N/A"}
                        </p>
                        {voucher && (
                          <p className="text-green-600 font-semibold mt-1">
                            🎫 Voucher: {voucher.ma_voucher} (-{formatCurrency(voucher.giam_tien)})
                          </p>
                        )}
                        <p className="text-orange-600 font-bold text-lg mt-2">
                          Tổng tiền: {formatCurrency(order.tong_tien)}
                        </p>
                        <p className="text-gray-500 text-xs mt-1">
                          Ngày tạo: {formatDate(order.ngay_tao)}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      {order.trang_thai !== "THANH_TOAN" && order.trang_thai !== "DA_THANH_TOAN" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id_dat_ve, "THANH_TOAN")}
                          className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition"
                        >
                          Đánh dấu đã thanh toán
                        </button>
                      )}
                      {order.trang_thai !== "HUY" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id_dat_ve, "HUY")}
                          className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition"
                        >
                          Hủy đơn
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Payments Tab */}
      {activeTab === "payments" && (
        <div className="space-y-4">
          {filteredPayments.length === 0 ? (
            <div className="text-center py-8 text-gray-500 bg-white rounded-lg">
              Không có thanh toán nào
            </div>
          ) : (
            filteredPayments.map((payment) => {
              const datVe = payment.id_dat_ve_datve;
              const user = datVe?.id_user_nguoidung;
              const voucher = datVe?.voucherdatves?.[0]?.id_voucher_voucher;

              return (
                <div
                  key={payment.id_thanh_toan}
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-800">
                          Thanh toán #{payment.id_thanh_toan}
                        </h3>
                        {getStatusBadge(payment.trang_thai)}
                        {getPaymentMethodBadge(payment.phuong_thuc)}
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">
                            <span className="font-semibold">Khách hàng:</span> {user?.ho_ten || "N/A"}
                          </p>
                          <p className="text-gray-600">
                            <span className="font-semibold">Email:</span> {user?.email || "N/A"}
                          </p>
                          <p className="text-gray-600">
                            <span className="font-semibold">Mã đơn:</span> {datVe?.id_dat_ve || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">
                            <span className="font-semibold">Mã giao dịch:</span>{" "}
                            {payment.ma_giao_dich || "Không có cho phương thức tiền mặt"}
                          </p>
                          {voucher && (
                            <p className="text-green-600 font-semibold">
                              🎫 Voucher: {voucher.ma_voucher} (-{formatCurrency(voucher.giam_tien)})
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="text-orange-600 font-bold text-lg mt-2">
                        Số tiền: {formatCurrency(payment.so_tien)}
                      </p>
                      <p className="text-gray-500 text-xs mt-1">
                        Ngày tạo: {formatDate(payment.ngay_tao)}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      {payment.trang_thai !== "THANH_CONG" && (
                        <button
                          onClick={() => handleUpdatePaymentStatus(payment.id_thanh_toan, "THANH_CONG")}
                          className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition"
                        >
                          Đánh dấu thành công
                        </button>
                      )}
                      {payment.trang_thai !== "THAT_BAI" && (
                        <button
                          onClick={() => handleUpdatePaymentStatus(payment.id_thanh_toan, "THAT_BAI")}
                          className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition"
                        >
                          Đánh dấu thất bại
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default QuanLi;
