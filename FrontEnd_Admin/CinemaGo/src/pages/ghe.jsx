import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { allRap, allPhong, allGhe, createGhe, updateGhe, deleteGhe } from "../services/fetchFromApi";

const Ghe = () => {
   const [raps, setRaps] = useState([]);
   const [phongs, setPhongs] = useState([]);
   const [seats, setSeats] = useState({});
   const [phongCoGhe, setPhongCoGhe] = useState(false);
   const [rapId, setRapId] = useState("");
   const [phongId, setPhongId] = useState("");
   const [soHang, setSoHang] = useState("");
   const [soGheMoiHang, setSoGheMoiHang] = useState("");
   const [editHang, setEditHang] = useState("");
   const [selectedLoai, setSelectedLoai] = useState("VIP");

   // Load rạp
   useEffect(() => {
      const loadRaps = async () => {
         try {
            const res = await allRap();
            setRaps(Array.isArray(res) ? res : []);
         } catch {
            toast.error("Lỗi khi load danh sách rạp");
         }
      };
      loadRaps();
   }, []);

   // Khi chọn rạp -> load phòng
   useEffect(() => {
      setPhongs([]);
      setPhongId("");
      setSeats({});
      setPhongCoGhe(false);
      if (rapId) {
         allPhong(rapId)
            .then((res) => setPhongs(Array.isArray(res.room) ? res.room : []))
            .catch(() => toast.error("Lỗi khi load danh sách phòng"));
      }
   }, [rapId]);

   // Khi chọn phòng -> load ghế
   useEffect(() => {
      loadSeats();
   }, [phongId]);

   const loadSeats = async () => {
      if (!phongId) return;
      setSeats({});
      setPhongCoGhe(false);

      try {
         const res = await allGhe(phongId);
         const dataSeats = res.data || {};
         if (Object.keys(dataSeats).length > 0) {
            setSeats(dataSeats);
            setPhongCoGhe(true);
         } else {
            setSeats({});
            setPhongCoGhe(false);
            toast.info(res.data?.message || "Phòng này hiện chưa có ghế");
         }
      } catch (err) {
         toast.error(err.response?.data?.message || "Lỗi khi load ghế");
      }
   };

   const taoGhe = async () => {
      if (!soHang || !soGheMoiHang) return;
      try {
         const res = await createGhe(phongId, { so_hang: +soHang, so_ghe_moi_hang: +soGheMoiHang });
         toast.success(res.data?.message || "Tạo ghế thành công");
         loadSeats();
         setSoHang("");
         setSoGheMoiHang("");
      } catch (err) {
         toast.error(err.response?.data?.message || "Lỗi khi tạo ghế");
      }
   };

   const capNhatLoaiGhe = async () => {
      if (!editHang) return;
      try {
         const res = await updateGhe(phongId, { hang_ghe: editHang, loai_ghe: selectedLoai });
         toast.success(res.message || `Cập nhật hàng ${editHang} thành loại ${selectedLoai}`);
         loadSeats();
         setEditHang("");
      } catch (err) {
         toast.error(err.response?.data?.message || "Lỗi khi cập nhật loại ghế");
      }
   };

   const xoaHang = async (hang) => {
      if (!hang) return;
      try {
         const res = await deleteGhe(phongId, { hang_ghe: hang });
         toast.success(res.message || `Đã xóa hàng ${hang}`);
         loadSeats();
      } catch (err) {
         toast.error(err.response?.data?.message || "Lỗi khi xóa hàng");
      }
   };

   // Map màu theo loại ghế
   const seatColor = (loai) => {
      switch (loai) {
         case "VIP": return "bg-yellow-400";
         case "CAP_DOI": return "bg-pink-400";
         default: return "bg-gray-300";
      }
   };

   return (
      <div className="p-5">
         <h2 className="text-xl font-bold mb-4">Quản lý ghế</h2>

         {/* Chọn rạp + phòng */}
         <div className="grid grid-cols-3 gap-3 mb-5">
            <select className="border p-2" value={rapId} onChange={(e) => setRapId(e.target.value)}>
               <option value="">Chọn rạp</option>
               {Array.isArray(raps) && raps.map((r) => <option key={r.id_rap} value={r.id_rap}>{r.ten_rap}</option>)}
            </select>

            <select className="border p-2" value={phongId} onChange={(e) => setPhongId(e.target.value)} disabled={!rapId}>
               <option value="">Chọn phòng</option>
               {phongs.map((p) => <option key={p.id_phong} value={p.id_phong}>{p.ten_phong}</option>)}
            </select>
         </div>

         {/* Tạo ghế nếu chưa có ghế */}
         {!phongCoGhe && phongId && (
            <div className="border p-3 mb-5">
               <h3 className="font-semibold mb-2">Tạo ghế cho phòng</h3>
               <input placeholder="Số hàng" className="border p-2 mr-2" value={soHang} onChange={(e) => setSoHang(e.target.value)} />
               <input placeholder="Ghế mỗi hàng" className="border p-2 mr-2" value={soGheMoiHang} onChange={(e) => setSoGheMoiHang(e.target.value)} />
               <button
                  className={`px-3 py-2 text-white rounded ${soHang && soGheMoiHang ? "bg-green-500" : "bg-gray-400 cursor-not-allowed"}`}
                  disabled={!soHang || !soGheMoiHang}
                  onClick={taoGhe}
               >
                  Tạo ghế
               </button>
            </div>
         )}

         {/* Sơ đồ ghế */}
         {phongCoGhe && (
            <div className="border p-3 flex flex-col items-center">
               {/* Màn hình */}
               <div className="mt-10 mb-20 w-4/5 h-16 bg-gray-600 flex items-center justify-center text-white text-lg font-bold rounded-lg shadow-lg">
                  MÀN HÌNH
               </div>


               {/* Ghế */}
               <div className="flex flex-col gap-4 w-full items-center">
                  {Object.keys(seats).map((hang) => (

                     <div key={hang} className="flex items-center gap-4 w-full justify-center">
                        {/* Ghế */}
                        <div className="flex gap-2">
                           {Array.isArray(seats[hang]) &&
                              seats[hang].map((g) => (
                                 <div key={g.so_thu_tu} className={`w-10 h-10 flex items-center justify-center text-xs font-bold text-white rounded ${seatColor(g.loai_ghe)} hover:scale-110 transition-transform`}>
                                    {hang}{g.so_thu_tu}
                                 </div>

                              ))
                           }
                        </div>

                        {/* Nút đổi loại */}
                        <button className="bg-green-500 text-white px-2 py-1 text-xs rounded" onClick={() => setEditHang(hang)}>
                           Đổi loại
                        </button>

                        {/* Nút xóa hàng */}
                        <button
                           className="bg-red-500 text-white px-2 py-1 text-xs rounded"
                           onClick={() => {
                              Swal.fire({
                                 title: `Xác nhận xóa hàng ${hang}?`,
                                 text: "Hành động này không thể hoàn tác!",
                                 icon: "warning",
                                 showCancelButton: true,
                                 confirmButtonColor: "#d33",
                                 cancelButtonColor: "#6c757d",
                                 confirmButtonText: "Xóa",
                                 cancelButtonText: "Hủy"
                              }).then((result) => {
                                 if (result.isConfirmed) {
                                    xoaHang(hang).then(() => {
                                       Swal.fire("Đã xóa!", `Hàng ${hang} đã được xóa.`, "success");
                                    }).catch((err) => {
                                       Swal.fire("Lỗi!", err.response?.data?.message || "Xảy ra lỗi khi xóa hàng", "error");
                                    });
                                 }
                              });
                           }}
                        >
                           Xoá hàng
                        </button>



                     </div>
                  ))}
               </div>
               <div className="mt-5">
                  <div className="flex gap-4 mt-4">
                     <div className="flex items-center gap-1">
                        <div className="w-5 h-5 rounded bg-yellow-400 border"></div>
                        <span className="text-xs font-semibold">VIP</span>
                     </div>
                     <div className="flex items-center gap-1">
                        <div className="w-5 h-5 rounded bg-gray-300 border"></div>
                        <span className="text-xs font-semibold">THƯỜNG</span>
                     </div>
                     <div className="flex items-center gap-1">
                        <div className="w-5 h-5 rounded bg-pink-400 border"></div>
                        <span className="text-xs font-semibold">CẶP ĐÔI</span>
                     </div>
                  </div>
               </div>

            </div>
         )}

         {/* Popup đổi loại ghế */}
         {editHang && (
            <div className="mt-4 flex items-center gap-2">
               <span>Đổi hạng ghế cho hàng {editHang} → </span>
               <select value={selectedLoai} onChange={(e) => setSelectedLoai(e.target.value)} className="border px-2 py-1 rounded">
                  <option value="VIP">VIP</option>
                  <option value="THUONG">THUONG</option>
                  <option value="CAP_DOI">CAP_DOI</option>
               </select>
               <button className="bg-blue-500 text-white px-3 py-1 rounded" onClick={capNhatLoaiGhe}>Xác nhận</button>
               <button className="ml-2 text-red-500" onClick={() => setEditHang("")}>Hủy</button>
            </div>
         )}
      </div>
   );
};

export default Ghe;
