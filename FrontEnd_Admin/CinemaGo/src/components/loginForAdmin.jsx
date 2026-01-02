import React, { useState } from "react";
import { FaUser, FaLock } from "react-icons/fa";
import { loginAdmin } from "./../services/fetchFromApi.js";
import { toast } from "react-toastify";
import { useNavigate} from "react-router-dom";



const LoginForAdmin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await loginAdmin({ email, password });
      localStorage.setItem("user", JSON.stringify(res.user.name));
      toast.success(res.message || "Đăng nhập thành công ");
      navigate("/CinemaGo-admin");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Đăng nhập thất bại ");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-sm sm:max-w-md lg:max-w-lg">
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-center text-gray-800">
          Login Admin
        </h2>

        <form className="space-y-5" onSubmit={handleLogin}>
          {/* Email */}
          <div className="relative">
            <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Nhập email"
              required
            />
          </div>

          {/* Mật khẩu */}
          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Nhập mật khẩu"
              required
            />
          </div>

          {/* Nút đăng nhập */}
          <button
            type="submit"
            className="w-full py-2 sm:py-3 rounded-lg text-white font-semibold shadow-md
                       bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600
                       transition duration-300 text-sm sm:text-base"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginForAdmin;