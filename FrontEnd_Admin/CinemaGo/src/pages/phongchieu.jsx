import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { allPhong, createPhong, updatePhong, deletePhong } from "../services/fetchFromApi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const PhongChieu = () => {
  const { rapId } = useParams();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({ ten_phong: "", chat_luong: "" });
  const [editId, setEditId] = useState(null);

  const loadRooms = async () => {
    try {
      const res = await allPhong(rapId);
      setRooms(res.room || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi server");
    }
  };

  useEffect(() => {
    loadRooms();
  }, [rapId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updatePhong(editId, form);
        toast.success("Cập nhật phòng chiếu thành công!");
      } else {
        await createPhong(rapId, form);
        toast.success("Tạo phòng chiếu thành công!");
      }
      setForm({ ten_phong: "", chat_luong: "" });
      setEditId(null);
      loadRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi server");
    }
  };

  const handleEdit = (room) => {
    setEditId(room.id_phong);
    setForm({ ten_phong: room.ten_phong, chat_luong: room.chat_luong });
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "Bạn chắc chắn xoá?",
      text: "Phòng chiếu sẽ mất vĩnh viễn!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xoá",
      cancelButtonText: "Huỷ",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deletePhong(id);
          toast.success("Xoá phòng chiếu thành công!");
          loadRooms();
        } catch {
          toast.error("Không thể xoá!");
        }
      }
    });
  };

  return (
    <div className="p-6">
      {/* Tiêu đề + nút quay lại */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Quản Lý Phòng Chiếu</h1>
        <button
          onClick={() => navigate("/CinemaGo-admin/rap")}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          ← Quay lại
        </button>
      </div>

      {/* Form tạo/sửa phòng */}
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
        <button className="col-span-2 bg-blue-500 text-white py-2 rounded hover:bg-blue-600" type="submit">
          {editId ? "Cập nhật phòng" : "Tạo phòng"}
        </button>
      </form>

      {/* Bảng danh sách phòng */}
      <table className="w-full border-collapse bg-white shadow rounded text-center">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">Tên Phòng</th>
            <th className="border p-2">Chất Lượng</th>
            <th className="border p-2">Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((r) => (
            <tr key={r.id_phong} className="hover:bg-gray-50">
              <td className="border p-2">{r.ten_phong}</td>
              <td className="border p-2">{r.chat_luong}</td>
              <td className="border p-2 space-x-2">
                <button
                  onClick={() => {
                    if (editId === r.id_phong) {
                      // đang sửa phòng này → hủy
                      setEditId(null);
                      setForm({ ten_phong: "", chat_luong: "" });
                    } else {
                      // nếu đang sửa phòng khác, hủy phòng đó trước
                      if (editId) {
                        setEditId(null);
                        setForm({ ten_phong: "", chat_luong: "" });
                      }
                      // bắt đầu sửa phòng này
                      handleEdit(r);
                    }
                  }}
                  className={`px-2 py-1 rounded text-white ${
                    editId === r.id_phong ? "bg-gray-500 hover:bg-gray-600" : "bg-yellow-500 hover:bg-yellow-600"
                  }`}
                >
                  {editId === r.id_phong ? "Hủy" : "Sửa"}
                </button>
                <button
                  onClick={() => handleDelete(r.id_phong)}
                  className="px-2 py-1 rounded text-white bg-red-600 hover:bg-red-700"
                >
                  Xoá
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PhongChieu;
