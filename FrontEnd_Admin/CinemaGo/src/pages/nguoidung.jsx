import React, { useEffect, useState } from "react";
import { getAllUsers, getDetailUser, fixPassword, banUser } from "../services/fetchFromApi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const NguoiDung = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (id_user) => {
    try {
      const data = await getDetailUser(id_user);
      setSelectedUser(data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi tải chi tiết người dùng");
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim()) {
      toast.warning("Vui lòng nhập mật khẩu mới");
      return;
    }

    setPasswordLoading(true);
    try {
      await fixPassword(selectedUser.users.id_user, newPassword);
      toast.success("Đổi mật khẩu thành công");
      setShowPasswordModal(false);
      setNewPassword("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi đổi mật khẩu");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleBanUser = async (user) => {
    const result = await Swal.fire({
      title: "⚠️ Xác nhận xóa người dùng",
      html: `Bạn có chắc chắn muốn xóa người dùng <b>${user.ho_ten}</b>?<br><br>Hành động này không thể hoàn tác!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
    });

    if (result.isConfirmed) {
      try {
        await banUser(user.id_user);
        toast.success(`Đã xóa người dùng ${user.ho_ten}`);
        fetchUsers();
        if (selectedUser?.users?.id_user === user.id_user) {
          setSelectedUser(null);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Lỗi khi xóa người dùng");
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("vi-VN");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg">Đang tải dữ liệu...</div>
      </div>
    );
  }

  return (
    <div className="p-5">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Quản lý Người dùng</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Danh sách người dùng */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">
              Danh sách người dùng ({users.length})
            </h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {users.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Chưa có người dùng nào
                </div>
              ) : (
                users.map((user) => (
                  <div
                    key={user.id_user}
                    className={`border rounded-lg p-4 transition-all ${selectedUser?.users?.id_user === user.id_user
                        ? "border-pink-500 bg-pink-50"
                        : "border-gray-200 hover:border-gray-300"
                      }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">Họ tên: {user.ho_ten}</h4>
                        <p className="text-sm text-gray-600 mt-1">Email: {user.email}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          📞 Điện thoại:{user.phone || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          📅 Ngày tạo {formatDate(user.ngay_tao_user)}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <button
                          onClick={() => handleViewDetail(user.id_user)}
                          className="px-3 py-1 text-xs text-white rounded bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 transition"
                        >
                          Chi tiết
                        </button>
                        <button
                          onClick={() => {
                            setSelectedUser({ users: user });
                            setShowPasswordModal(true);
                          }}
                          className="px-3 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600 transition"
                        >
                          Đổi mật khẩu
                        </button>
                        <button
                          onClick={() => handleBanUser(user)}
                          className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Chi tiết người dùng */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">Chi tiết người dùng</h3>
            {selectedUser ? (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">
                    {selectedUser.users?.ho_ten}
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Email:</span> {selectedUser.users?.email}
                    </p>
                    <p>
                      <span className="font-medium">Số điện thoại:</span>{" "}
                      {selectedUser.users?.phone || "N/A"}
                    </p>
                    <p>
                      <span className="font-medium">Ngày tạo:</span>{" "}
                      {formatDate(selectedUser.users?.ngay_tao_user)}
                    </p>
                  </div>
                </div>

                {selectedUser.thong_tin_ve && (
                  <div className="border-t pt-4">
                    <h5 className="font-semibold text-gray-700 mb-2">Thông tin vé</h5>
                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="font-medium">Tổng vé đã đặt:</span>{" "}
                        {selectedUser.thong_tin_ve.tong_ve_da_dat || 0}
                      </p>
                      <p>
                        <span className="font-medium">Ngày đặt gần nhất:</span>{" "}
                        {selectedUser.thong_tin_ve.ngay_dat_gan_nhat
                          ? formatDate(selectedUser.thong_tin_ve.ngay_dat_gan_nhat)
                          : "Chưa đặt vé"}
                      </p>
                    </div>

                    {selectedUser.thong_tin_ve.danh_sach_ve &&
                      selectedUser.thong_tin_ve.danh_sach_ve.length > 0 && (
                        <div className="mt-3">
                          <h6 className="font-medium text-gray-700 mb-2 text-xs">
                            Danh sách vé ({selectedUser.thong_tin_ve.danh_sach_ve.length}):
                          </h6>
                          <div className="max-h-40 overflow-y-auto space-y-1">
                            {selectedUser.thong_tin_ve.danh_sach_ve.map((ve, index) => {
                              const voucher = ve.voucherdatves?.[0]?.id_voucher_voucher;
                              return (
                                <div
                                  key={index}
                                  className="text-xs bg-gray-50 p-2 rounded border border-gray-200"
                                >
                                  <p>Mã vé: {ve.id_dat_ve}</p>
                                  <p>Trạng thái: {ve.trang_thai}</p>
                                  <p>Tổng tiền: {ve.tong_tien?.toLocaleString("vi-VN")} ₫</p>
                                  {voucher && (
                                    <p className="text-xs bg-gray-50 p-2 rounded border border-gray-200">
                                      🎫 Voucher: {voucher.ma_voucher} (-{Number(voucher.giam_tien).toLocaleString("vi-VN")} ₫)
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Chọn một người dùng để xem chi tiết
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal đổi mật khẩu */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-96">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Đổi mật khẩu cho {selectedUser.users?.ho_ten}
            </h2>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nhập mật khẩu mới..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setNewPassword("");
                }}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium"
              >
                Hủy
              </button>
              <button
                onClick={handleResetPassword}
                disabled={passwordLoading}
                className="px-4 py-2 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-medium disabled:bg-gray-400"
              >
                {passwordLoading ? "Đang xử lý..." : "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NguoiDung;

