import { NavLink, useNavigate } from "react-router-dom";
import { AnimatedOutlet } from "../styles/AnimatedOutlet";
import { useState } from "react";
import { toast } from "react-toastify";

const DashBoard = () => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    toast.success("Đăng xuất thành công");
    navigate("/");
  };

  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="h-screen w-full flex items-center justify-center">
      <div className="w-11/12 h-[90%] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden relative z-10">
        {/* Navbar */}
        <header className="w-full h-16 bg-gradient-to-r from-pink-400 via-rose-500 to-red-500 text-white flex items-center px-6 shadow-md">
          <h1 className="text-xl font-bold tracking-wide">
            Dashboard CinemaGo Admin
          </h1>
        </header>

        <div className="flex flex-1">
          {/* Sidebar */}
          <aside className="w-64 bg-gray-50 border-r border-gray-200 p-6 flex flex-col">
            {/* phần trên: user + nav */}
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-700 mb-6">
                Xin chào, <span className="text-indigo-600">{user}</span>
              </h2>
              <nav className="flex flex-col gap-3">
                {[
                  { to: "thong-ke", label: "Thống Kê" },
                  { to: "quan-li", label: "Quản Lí" },
                  { to: "nguoi-dung", label: "Người Dùng" },
                  { to: "phim", label: "Phim" },
                  { to: "rap", label: "Rạp" },
                  { to: "suat-chieu", label: "Suất Chiếu" },
                  { to: "voucher", label: "Voucher" },
                  { to: "ghe", label: "Ghế" },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `px-4 py-2 rounded-lg font-medium text-center shadow-md transition-transform ${isActive
                        ? "bg-gradient-to-r from-pink-400 via-rose-500 to-red-500 text-white scale-105"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>

            {/* nút logout dưới cùng */}
            <button
              onClick={() => setShowLogoutModal(true)}
              className="mt-6 w-full px-4 py-2 rounded-lg font-semibold text-center shadow-md bg-gradient-to-r from-red-500 to-red-700 text-white hover:from-red-600 hover:to-red-800 transition transform hover:scale-105"
            >
              Đăng xuất
            </button>
          </aside>

          {/* Main content */}
          <main className="flex-1 p-8 bg-gray-50 overflow-y-auto">
            <AnimatedOutlet />
          </main>
        </div>
      </div>

      {/* Modal xác nhận logout */}
      {showLogoutModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-96">
            <h2 className="text-lg font-semibold text-gray-800">
              Xác nhận đăng xuất
            </h2>
            <p className="text-gray-600 mt-2">
              Bạn có muốn đăng xuất khỏi hệ thống?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium"
              >
                Hủy
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashBoard;
