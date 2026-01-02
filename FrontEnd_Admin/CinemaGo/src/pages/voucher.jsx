import { useEffect, useState } from "react";
import { allVoucher, creatVoucher, deleteVoucher, updateVoucher } from "../services/fetchFromApi";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

const Voucher = () => {
   const [vouchers, setVouchers] = useState([]);
   const [form, setForm] = useState({ ma_voucher: "", mo_ta: "", giam_tien: "", gia_tri_don_hang_toi_thieu: "", gioi_han_su_dung: "" });
   const [editId, setEditId] = useState(null);

   const loadVoucher = async () => {
      const res = await allVoucher();
      setVouchers(res.voucher || []);
   };

   useEffect(() => {
      loadVoucher();
   }, []);

   const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      try {
         if (editId) {
            await updateVoucher(editId, form);
            toast.success("Cập nhật voucher thành công!");
         } else {
            await creatVoucher(form);
            toast.success("Tạo voucher thành công!");
         }
      } catch (err) {
         toast.error(err.response?.data?.message || "Lỗi server");
      }

      setForm({ ma_voucher: "", mo_ta: "", giam_tien: "", gia_tri_don_hang_toi_thieu: "", gioi_han_su_dung: "" });
      setEditId(null);
      loadVoucher();
   };

   const handleEdit = (v) => {
      setEditId(v.id_voucher);
      setForm({
         ma_voucher: v.ma_voucher,
         mo_ta: v.mo_ta,
         giam_tien: v.giam_tien,
         gia_tri_don_hang_toi_thieu: v.gia_tri_don_hang_toi_thieu,
         gioi_han_su_dung: v.gioi_han_su_dung
      });
   };

   const handleDelete = async (id) => {
      Swal.fire({
         title: "Bạn chắc chắn xoá?",
         text: "Voucher sẽ mất vĩnh viễn!",
         icon: "warning",
         showCancelButton: true,
         confirmButtonText: "Xoá",
         cancelButtonText: "Huỷ",
         confirmButtonColor: "#d33",
         cancelButtonColor: "#6c757d",
      }).then(async (result) => {
         if (result.isConfirmed) {
            try {
               await deleteVoucher(id);
               toast.success("Xoá voucher thành công!");
               loadVoucher();
            } catch {
               toast.error("Không thể xoá!");
            }
         }
      });
   };

   const formatCurrency = (value) => {
      if (!value) return "0";
      return Number(value).toLocaleString("vi-VN");
   };


   return (
      <div className="p-6">
         <h1 className="text-2xl font-bold mb-4">Voucher Page 🎟️</h1>

         <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3 mb-6 bg-white p-4 rounded shadow">
            {Object.keys(form).map((key) => (
               <input
                  key={key}
                  name={key}
                  placeholder={key}
                  value={form[key]}
                  onChange={handleChange}
                  className="border p-2 rounded"
                  required
               />
            ))}
            <button className="col-span-2 bg-blue-500 text-white py-2 rounded hover:bg-blue-500" type="submit">
               {editId ? "Cập nhật voucher" : "Tạo voucher"}
            </button>
         </form>

         <table className="w-full border-collapse bg-white shadow rounded text-center">
            <thead>
               <tr className="bg-gray-200">
                  <th className="border p-2">Mã</th>
                  <th className="border p-2">Mô tả</th>
                  <th className="border p-2">Giảm</th>
                  <th className="border p-2">Giá trị tối thiểu</th>
                  <th className="border p-2">Giới hạn</th>
                  <th className="border p-2">Đã sử dụng</th>
                  <th className="border p-2">Chức năng</th>
               </tr>
            </thead>
            <tbody>
               {vouchers.map((v) => (
                  <tr key={v.id_voucher} className="hover:bg-gray-50">
                     <td className="border p-2">{v.ma_voucher}</td>
                     <td className="border p-2">{v.mo_ta}</td>
                     <td className="border p-2">{formatCurrency(v.giam_tien)}</td>
                     <td className="border p-2">{formatCurrency(v.gia_tri_don_hang_toi_thieu)}</td>
                     <td className="border p-2">{v.gioi_han_su_dung}</td>
                     <td className="border p-2">{v.da_su_dung}</td>
                     <td className="border p-2 space-x-2">
                        <button
                           onClick={() => {
                              if (editId === v.id_voucher) {
                                 setEditId(null);
                                 setForm({ ma_voucher: "", mo_ta: "", giam_tien: "", gia_tri_don_hang_toi_thieu: "", gioi_han_su_dung: "" });
                              } else {
                                 handleEdit(v);
                              }
                           }}
                           className={`px-2 py-1 rounded text-white ${editId === v.id_voucher
                                 ? "bg-gray-500 hover:bg-gray-600"
                                 : "bg-yellow-500 hover:bg-yellow-600"
                              }`}
                        >
                           {editId === v.id_voucher ? "Hủy" : "Sửa"}
                        </button>
                        <button onClick={() => handleDelete(v.id_voucher)} className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700">Xoá</button>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>

      </div>
   );
};

export default Voucher;
