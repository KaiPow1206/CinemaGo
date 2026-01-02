import { useEffect, useState } from "react";
import { allRap, createRap, updateRap, deleteRap } from "../services/fetchFromApi";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

const Rap = () => {
  const [raps, setRaps] = useState([]);
  const [form, setForm] = useState({ ten_rap: "", dia_chi: "" });
  const [editId, setEditId] = useState(null);

  const navigate = useNavigate();

  const loadRaps = async () => {
    try {
      const res = await allRap();
      // Đảm bảo res luôn là array
      if (Array.isArray(res)) {
        setRaps(res);
      } else if (res && Array.isArray(res.theaters)) {
        setRaps(res.theaters);
      } else {
        setRaps([]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi server");
      setRaps([]);
    }
  };

  useEffect(() => {
    loadRaps();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateRap(editId, form);
        toast.success("Cập nhật rạp thành công!");
      } else {
        await createRap(form);
        toast.success("Tạo rạp thành công!");
      }
      setForm({ ten_rap: "", dia_chi: "" });
      setEditId(null);
      loadRaps();
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi server");
    }
  };

  const handleEdit = (rap) => {
    setEditId(rap.id_rap);
    setForm({ ten_rap: rap.ten_rap, dia_chi: rap.dia_chi });
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "Bạn chắc chắn xoá?",
      text: "Rạp sẽ mất vĩnh viễn!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xoá",
      cancelButtonText: "Huỷ",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteRap(id);
          toast.success("Xoá rạp thành công!");
          loadRaps();
        } catch {
          toast.error("Không thể xoá!");
        }
      }
    });
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Quản Lý Rạp</h1>

      {/* Form tạo/sửa rạp */}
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

        <button
          className="col-span-2 bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
          type="submit"
        >
          {editId ? "Cập nhật rạp" : "Tạo rạp"}
        </button>
      </form>

      {/* Bảng danh sách rạp */}
      <table className="w-full border-collapse bg-white shadow rounded text-center">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">Tên Rạp</th>
            <th className="border p-2">Địa Chỉ</th>
            <th className="border p-2">Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(raps) && raps.map((r) => (
            <tr key={r.id_rap} className="hover:bg-gray-50">
              <td className="border p-2">{r.ten_rap}</td>
              <td className="border p-2">{r.dia_chi}</td>
              <td className="border p-2 space-x-2">
                {/* Nút Sửa/Hủy */}
                <button
                  onClick={() => {
                    if (editId === r.id_rap) {
                      // đang sửa rạp này → hủy
                      setEditId(null);
                      setForm({ ten_rap: "", dia_chi: "" });
                    } else {
                      handleEdit(r);
                    }
                  }}
                  className={`px-2 py-1 rounded text-white ${
                    editId === r.id_rap ? "bg-gray-500 hover:bg-gray-600" : "bg-yellow-500 hover:bg-yellow-600"
                  }`}
                >
                  {editId === r.id_rap ? "Hủy" : "Sửa"}
                </button>

                <button
                  onClick={() => handleDelete(r.id_rap)}
                  className="px-2 py-1 rounded text-white bg-red-600 hover:bg-red-700"
                >
                  Xoá
                </button>

                <button
                  onClick={() => navigate(`/CinemaGo-admin/rap/phongchieu/${r.id_rap}`)}
                  className="px-2 py-1 rounded text-white bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600"
                >
                  Thêm Phòng
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Rap;
