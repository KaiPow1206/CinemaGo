import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { allTrangThaiGhe, createTrangThaiGhe, updateTrangThaiGhe } from "../services/fetchFromApi";
import { toast } from "react-toastify";

const TrangThaiGhe = () => {
   const navigate = useNavigate();
   const { suatchieuId } = useParams();
   const [seatStatus, setSeatStatus] = useState([]);
   const [loading, setLoading] = useState(true);
   const [hasStatus, setHasStatus] = useState(false);

   useEffect(() => {
      const loadStatus = async () => {
         try {
            const data = await allTrangThaiGhe(suatchieuId);
            if (data && data.danh_sach && data.danh_sach.length > 0) {
               setSeatStatus(data.danh_sach);
               setHasStatus(true);
            } else {
               setHasStatus(false);
            }
         } catch (err) {
            console.log(err)
            if (err.response?.status === 404) {
               setHasStatus(false);
            } else {
               toast.error(err.response?.data?.message || "Lỗi khi load trạng thái ghế");
            }
         }
         setLoading(false);
      };
      loadStatus();
   }, [suatchieuId]);

   const handleAddStatus = async () => {
      try {
         const data = await createTrangThaiGhe(suatchieuId);
         toast.success(data.message || "Đã tạo trạng thái ghế thành công");
         const newData = await allTrangThaiGhe(suatchieuId);
         setSeatStatus(newData.danh_sach || []);
         setHasStatus(true);
      } catch (err) {
         toast.error(err.response?.data?.message || "Lỗi khi tạo trạng thái ghế");
      }
   };

   // Xác định màu theo trạng thái ghế
   const seatColor = (status) => {
      switch (status) {
         case "TRONG":
            return "bg-green-400"; 
         case "DA_DAT":
            return "bg-gray-400";  
         case "GIU_CHO":
            return "bg-yellow-400";  
      }
   };

   // Toggle ghế: chỉ đổi DA_DAT hoặc GIU_CHO → TRONG
   const toggleSeatStatus = async (seatId) => {
      const currentSeat = seatStatus.find(s => s.id_ghe === seatId);
      if (!currentSeat) return;

      if (currentSeat.tinh_trang_ghe === "TRONG") {
         toast.info(`Ghế ${currentSeat.hang_ghe}${currentSeat.so_thu_tu} đang trống, không thể đổi`);
         return;
      }

      try {
         await updateTrangThaiGhe(suatchieuId, { danh_sach_ghe: [seatId] });
         const data = await allTrangThaiGhe(suatchieuId);
         setSeatStatus(data.danh_sach || []);
         toast.success(`Ghế ${currentSeat.hang_ghe}${currentSeat.so_thu_tu} đã được đổi thành trống`);
      } catch (err) {
         toast.error(err.response?.data?.message || "Lỗi khi cập nhật ghế");
      }
   };

   const groupedSeats = seatStatus.reduce((acc, seat) => {
      if (!acc[seat.hang_ghe]) acc[seat.hang_ghe] = [];
      acc[seat.hang_ghe].push(seat);
      return acc;
   }, {});


   return (
      <div className="p-5">
         <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">
               Trạng thái ghế - Suất chiếu {suatchieuId}
            </h2>
            <button
               onClick={() => navigate("/CinemaGo-admin/suat-chieu")}
               className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
               ← Quay lại
            </button>
         </div>


         {!hasStatus && (
            <button
               onClick={handleAddStatus}
               className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
               Tạo trạng thái ghế
            </button>
         )}

         {hasStatus && (
            <div className="border p-3 flex flex-col items-center mt-4">
               <div className="mt-10 mb-10 w-4/5 h-12 bg-gray-700 text-center text-white flex items-center justify-center text-lg rounded-lg shadow-lg">
                  MÀN HÌNH
               </div>

               <div className="flex flex-col gap-4 w-full items-center">
                  {Object.keys(groupedSeats).map((hang) => (
                     <div key={hang} className="flex items-center gap-4 w-full justify-center">
                        <div className="flex gap-2">
                           {groupedSeats[hang].map((g) => (
                              <div
                                 key={g.id_ghe}
                                 onClick={() => toggleSeatStatus(g.id_ghe)}
                                 className={`w-10 h-10 flex items-center justify-center text-xs font-bold text-white rounded cursor-pointer ${seatColor(g.tinh_trang_ghe)} hover:scale-110 transition-transform`}
                                 title={g.tinh_trang_ghe}
                              >
                                 {hang}{g.so_thu_tu}
                              </div>
                           ))}
                        </div>

                        <span className="text-xs font-semibold px-2 py-1 rounded flex flex-col">
                           <span className="flex items-center gap-1">
                              <span className="w-3 h-3 bg-green-400 inline-block rounded-sm"></span> TRỐNG
                           </span>
                           <span className="flex items-center gap-1">
                              <span className="w-3 h-3 bg-gray-400 inline-block rounded-sm"></span> ĐÃ ĐẶT
                           </span>
                           <span className="flex items-center gap-1">
                              <span className="w-3 h-3 bg-yellow-400 inline-block rounded-sm"></span> GIỮ CHỖ ( 15 phút)
                           </span>
                        </span>

                     </div>
                  ))}
               </div>
            </div>
         )}
      </div>
   );
};

export default TrangThaiGhe;
