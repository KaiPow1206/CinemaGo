import { useLocation, Routes, Route } from "react-router-dom";
import { AnimatePresence, motion as MOTION } from "framer-motion";
import Welcome from "../pages/welcome";
import ThongKe from "../pages/thongKe";
import QuanLi from "../pages/quanLi";
import Phim from "../pages/phim";
import Rap from "../pages/rap";
import SuatChieu from "../pages/suatChieu";
import Voucher from "../pages/voucher";
import PhongChieu from "../pages/phongchieu";
import Ghe from "../pages/ghe";
import TrangThaiGhe from "../pages/trangthaighe";
import NguoiDung from "../pages/nguoidung";

export function AnimatedOutlet() {
  const location = useLocation();

  return (
    <div className="relative w-full h-full overflow-x-hidden">
      <AnimatePresence mode="wait">
        <MOTION.div
          key={location.pathname}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="absolute top-0 left-0 w-full h-full will-change-opacity"
        >
          {/* Routes con chạy animation */}
          <Routes location={location}>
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
          </Routes>
        </MOTION.div>
      </AnimatePresence>
    </div>
  );
}
