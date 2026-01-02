import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import LoginForAdmin from "./components/loginForAdmin";
import { ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import DashBoard from "./components/dashBoard";
import Welcome from "./pages/welcome";
import QuanLi from "./pages/quanLi";
import Voucher from "./pages/voucher";
import SuatChieu from "./pages/suatChieu";
import Rap from "./pages/rap";
import Phim from "./pages/phim";
import PhongChieu from "./pages/phongchieu";
import Ghe from "./pages/ghe";
import TrangThaiGhe from "./pages/trangthaighe";
import NguoiDung from "./pages/nguoidung";
import ThongKe from "./pages/thongKe";


function RedirectOnRefresh() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // nếu không phải "/" thì khi reload cũng quay về "/"
    if (location.pathname !== "/") {
      navigate("/", { replace: true });
    }
  }, []);

  return null;
}

function App() {
  return (
    <>
      <ToastContainer
        position="bottom-right"
        autoClose={1200}
        pauseOnFocusLoss={false} />
      <BrowserRouter>
        <RedirectOnRefresh />
        <Routes>
          <Route path="/" element={<LoginForAdmin />} />

          {/* Route cha */}
          <Route path="/CinemaGo-admin/*" element={<DashBoard />}>
            {/* Route con */}
            <Route index element={<Welcome />} />
            <Route path="thong-ke" element={<ThongKe />} />
            <Route path="quan-li" element={<QuanLi />} />
            <Route path="phim" element={<Phim />} />
            <Route path="rap" element={<Rap />} />
            <Route path="rap/phongchieu/:rapId" element={<PhongChieu />} />
            <Route path="suat-chieu" element={<SuatChieu />} />
            <Route path="suat-chieu/trangthai/:suatchieuId" element={<TrangThaiGhe />} />
            <Route path="voucher" element={<Voucher />} />
            <Route path="ghe" element={<Ghe />} />
            <Route path="nguoi-dung" element={<NguoiDung />} />
          </Route>
        </Routes>

      </BrowserRouter>
    </>
  );
}

export default App;
