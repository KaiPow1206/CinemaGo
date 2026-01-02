import React, { useEffect, useState } from "react";
import { allSuatChieu, createSuatChieu, updateSuatChieu, deleteSuatChieu } from "../services/fetchFromApi";
import { allRap, allPhong, allMovies } from "../services/fetchFromApi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const SuatChieu = () => {
  const navigate = useNavigate();
  const [shows, setShows] = useState([]);
  const [raps, setRaps] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [films, setFilms] = useState([]);
  const [form, setForm] = useState({
    id_rap: "",
    id_phong: "",
    id_phim: "",
    thoi_gian: "",
    chat_luong_suat_chieu: "",
    ngon_ngu: "",
    gia_tien_goc: ""
  });
  const [selectedRap, setSelectedRap] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const showData = await allSuatChieu();
        setShows(Array.isArray(showData) ? showData : []);
        
        const rapData = await allRap();
        // Đảm bảo rapData luôn là array
        if (Array.isArray(rapData)) {
          setRaps(rapData);
        } else if (rapData && Array.isArray(rapData.theaters)) {
          setRaps(rapData.theaters);
        } else {
          setRaps([]);
        }
        
        const phimData = await allMovies();
        setFilms(Array.isArray(phimData) ? phimData : []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Lỗi server");
        setRaps([]);
        setShows([]);
        setFilms([]);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (selectedRap) {
      const loadRooms = async () => {
        try {
          const phongData = await allPhong(selectedRap);
          setRooms(phongData.room || []);
        } catch (err) {
          toast.error(err.response?.data?.message || "Lỗi server");
        }
      };
      loadRooms();
      setForm(prev => ({ ...prev, id_phong: prev.id_phong || "" }));
    } else {
      setRooms([]);
      setForm(prev => ({ ...prev, id_phong: "" }));
    }
  }, [selectedRap]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId !== null) {
        await updateSuatChieu(editId, form);
        toast.success("Cập nhật suất chiếu thành công!");
      } else {
        await createSuatChieu(form);
        toast.success("Tạo suất chiếu thành công!");
      }
      resetForm();
      const showData = await allSuatChieu();
      setShows(showData || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Lỗi server");
    }
  };

  const handleEdit = (show) => {
    setEditId(show.id_suat_chieu);
    setSelectedRap(show.id_phong_phongchieu.id_rap);
    setForm({
      id_rap: show.id_phong_phongchieu.id_rap,
      id_phong: show.id_phong,
      id_phim: show.id_phim,
      thoi_gian: show.thoi_gian,
      chat_luong_suat_chieu: show.chat_luong_suat_chieu,
      ngon_ngu: show.ngon_ngu,
      gia_tien_goc: show.gia_tien_goc
    });
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "Bạn chắc chắn xoá?",
      text: "Suất chiếu sẽ mất vĩnh viễn!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Xoá",
      cancelButtonText: "Huỷ",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteSuatChieu(id);
          toast.success("Xoá suất chiếu thành công!");
          const showData = await allSuatChieu();
          setShows(showData || []);
        } catch (err) {
          console.error(err);
          toast.error(err.response?.data?.message || "Không thể xoá!");
        }
      }
    });
  };

  const resetForm = () => {
    setForm({
      id_rap: "",
      id_phong: "",
      id_phim: "",
      thoi_gian: "",
      chat_luong_suat_chieu: "",
      ngon_ngu: "",
      gia_tien_goc: ""
    });
    setSelectedRap("");
    setEditId(null);
  };

  const formatCurrency = (value) => {
    if (!value) return "0";
    return Number(value).toLocaleString("vi-VN");
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Quản Lý Suất Chiếu</h1>

      {/* Form tạo/sửa */}
      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3 mb-6 bg-white p-4 rounded shadow">
        <select
          name="id_rap"
          value={selectedRap}
          onChange={(e) => setSelectedRap(e.target.value)}
          required
          className="border p-2 rounded"
        >
          <option value="">Chọn rạp</option>
          {Array.isArray(raps) && raps.map(r => (
            <option key={r.id_rap} value={r.id_rap}>{r.ten_rap}</option>
          ))}
        </select>

        <select
          name="id_phong"
          value={form.id_phong}
          onChange={handleChange}
          required
          className="border p-2 rounded"
          disabled={!selectedRap}
        >
          <option value="">Chọn phòng</option>
          {Array.isArray(rooms) && rooms.map(r => (
            <option key={r.id_phong} value={r.id_phong}>{r.ten_phong}</option>
          ))}
        </select>

        <select
          name="id_phim"
          value={form.id_phim}
          onChange={handleChange}
          required
          className="border p-2 rounded"
        >
          <option value="">Chọn phim</option>
          {Array.isArray(films) && films.map(f => (
            <option key={f.id_phim} value={f.id_phim}>{f.ten_phim}</option>
          ))}
        </select>

        <input
          type="datetime-local"
          name="thoi_gian"
          value={form.thoi_gian}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        />
        <input
          type="text"
          name="chat_luong_suat_chieu"
          value={form.chat_luong_suat_chieu}
          onChange={handleChange}
          placeholder="Chất lượng"
          className="border p-2 rounded"
          required
        />
        <input
          type="text"
          name="ngon_ngu"
          value={form.ngon_ngu}
          onChange={handleChange}
          placeholder="Ngôn ngữ"
          className="border p-2 rounded"
          required
        />
        <input
          type="number"
          name="gia_tien_goc"
          value={form.gia_tien_goc}
          onChange={handleChange}
          placeholder="Giá gốc"
          className="border p-2 rounded"
          required
        />

        <button
          type="submit"
          className="col-span-2 bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          {editId !== null ? "Cập nhật suất chiếu" : "Tạo suất chiếu"}
        </button>
      </form>

      {/* Bảng danh sách */}
      <table className="w-full border-collapse bg-white shadow rounded text-center">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">Rạp</th>
            <th className="border p-2">Phòng</th>
            <th className="border p-2">Phim</th>
            <th className="border p-2">Thời gian</th>
            <th className="border p-2">Chất lượng</th>
            <th className="border p-2">Ngôn ngữ</th>
            <th className="border p-2">Giá gốc</th>
            <th className="border p-2">Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(shows) && shows.map(show => (
            <tr key={show.id_suat_chieu} className="hover:bg-gray-50">
              <td className="border p-2">{show.id_phong_phongchieu.id_rap_rap.ten_rap}</td>
              <td className="border p-2">{show.id_phong_phongchieu.ten_phong}</td>
              <td className="border p-2">{show.id_phim_phim.ten_phim}</td>
              <td className="border p-2">{show.thoi_gian}</td>
              <td className="border p-2">{show.chat_luong_suat_chieu}</td>
              <td className="border p-2">{show.ngon_ngu}</td>
              <td className="border p-2">{formatCurrency(show.gia_tien_goc)}</td>
              <td className="border p-2 space-x-2">
                <button
                  type="button"
                  onClick={() => editId === show.id_suat_chieu ? resetForm() : handleEdit(show)}
                  className={`px-2 py-1 rounded text-white ${editId === show.id_suat_chieu ? "bg-gray-500 hover:bg-gray-600" : "bg-yellow-500 hover:bg-yellow-600"}`}
                >
                  {editId === show.id_suat_chieu ? "Hủy" : "Sửa"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(show.id_suat_chieu)}
                  className="px-2 py-1 rounded text-white bg-red-600 hover:bg-red-700"
                >
                  Xoá
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/CinemaGo-admin/suat-chieu/trangthai/${show.id_suat_chieu}`)}
                  className="px-2 py-1 rounded text-white bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600"
                >
                  Trạng thái ghế
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SuatChieu;
