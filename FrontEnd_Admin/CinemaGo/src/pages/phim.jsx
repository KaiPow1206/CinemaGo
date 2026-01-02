import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { allMovies, hideMovie, showMovie, syncGenres, syncMovies, allMoviesWithGenre, findMovie } from "../services/fetchFromApi";
import "../styles/phim.css";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

// Card phim
const MovieCard = React.memo(({ m, onHide, onShow }) => (
  <div className="group rounded-xl shadow-lg overflow-hidden transition bg-white">
    <div className={`${m.is_true ? "" : "opacity-60 grayscale"}`}>
      <img loading="lazy" src={m.backdrop_url} className="w-full h-64 object-cover will-change-transform" />
      <div className="p-4">
        <h2 className={`font-semibold text-lg mb-2 truncate ${m.is_true ? "group-hover:whitespace-normal" : ""}`}>
          {m.ten_phim}
        </h2>
        <p className="text-sm text-gray-600">🎯 Thời lượng: {m.thoi_luong} phút</p>
        <p className="text-sm text-gray-600">⭐ Đánh giá: {m.danh_gia || "Chưa có"}</p>
        <p className="text-sm text-gray-600">📅 Ngày chiếu: {m.ngay_cong_chieu || "Chưa có"}</p>
      </div>
    </div>

    <div className="p-4 pt-0">
      <button
        onClick={() => (m.is_true ? onHide(m.id_phim) : onShow(m.id_phim))}
        className={`mt-3 w-full py-2 text-sm rounded-lg font-medium transition shadow-md ${
          m.is_true
            ? "bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 hover:from-yellow-500"
            : "bg-gradient-to-r from-emerald-400 via-green-500 to-green-600 hover:from-emerald-500"
        } text-white`}
      >
        {m.is_true ? "Ẩn phim" : "Hiện phim"}
      </button>
    </div>
  </div>
));

export default function DanhSachPhim() {
  const [movies, setMovies] = useState([]);
  const [visibleCount, setVisibleCount] = useState(12);
  const [loading, setLoading] = useState({ genre: false, movie: false });
  const [genresSynced, setGenresSynced] = useState(false);

  const [searchType, setSearchType] = useState("tenphim");
  const [searchText, setSearchText] = useState("");
  const observerRef = useRef(null);

  useEffect(() => {
    allMovies()
      .then((res) => setMovies(res.data || res))
      .catch(() => toast.error("Lỗi lấy danh sách phim"));
  }, []);

  const visibleMovies = useMemo(() => movies.slice(0, visibleCount), [movies, visibleCount]);

  const onScrollEnd = useCallback(
    (entries) => {
      if (entries[0].isIntersecting) {
        setVisibleCount((p) => (p < movies.length ? p + 8 : p));
      }
    },
    [movies.length]
  );

  useEffect(() => {
    const sentinel = document.querySelector("#scroll-sentinel");
    if (!sentinel) return;

    observerRef.current = new IntersectionObserver(onScrollEnd, { rootMargin: "300px" });
    observerRef.current.observe(sentinel);

    return () => observerRef.current.disconnect();
  }, [onScrollEnd]);

  const handleSyncGenres = async () => {
    try {
      setLoading((p) => ({ ...p, genre: true }));
      await syncGenres();
      toast.success("Đồng bộ thể loại thành công!");
      setGenresSynced(true);
    } catch {
      toast.error("Lỗi khi đồng bộ thể loại!");
    } finally {
      setLoading((p) => ({ ...p, genre: false }));
    }
  };

  // ✅ SweetAlert xác nhận sync phim
  const requestSyncMovies = () => {
    if (!genresSynced) {
      Swal.fire({
        title: "⚠️ Cảnh Báo",
        html: `Hãy đồng bộ <b>thể loại</b> trước để đảm bảo dữ liệu chính xác.<br><br>Bạn có muốn tiếp tục?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Xác nhận",
        cancelButtonText: "Hủy",
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
      }).then((res) => {
        if (res.isConfirmed) handleSyncMovies();
      });
      return;
    }
    handleSyncMovies();
  };

  const handleSyncMovies = async () => {
    try {
      setLoading((p) => ({ ...p, movie: true }));
      await syncMovies();
      toast.success("Đồng bộ phim thành công!");
      const reload = await allMovies();
      setMovies(reload.data || reload);
    } catch {
      toast.error("Lỗi khi đồng bộ phim!");
    } finally {
      setLoading((p) => ({ ...p, movie: false }));
    }
  };

  const handleHideMovie = async (id) => {
    try {
      await hideMovie(id);
      toast.success("Phim đã được ẩn");
      setMovies((p) => p.map((m) => (m.id_phim === id ? { ...m, is_true: false } : m)));
    } catch (e) {
      toast.error(e.response?.data?.message || "Lỗi khi ẩn phim");
    }
  };

  const handleShowMovie = async (id) => {
    try {
      await showMovie(id);
      toast.success("Phim đã được hiển thị");
      setMovies((p) => p.map((m) => (m.id_phim === id ? { ...m, is_true: true } : m)));
    } catch (e) {
      toast.error(e.response?.data?.message || "Lỗi khi hiển thị phim");
    }
  };

  const handleSearch = async () => {
    if (!searchText.trim()) return toast.warning("Vui lòng nhập từ khóa");

    try {
      let results =
        searchType === "tenphim"
          ? await findMovie({ tenphim: searchText })
          : await allMoviesWithGenre({ ten: searchText });

      setMovies(results);
      setVisibleCount(12);
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi tìm phim");
    }
  };

  const handleResetSearch = async () => {
    const all = await allMovies();
    setMovies(all.data || all);
    setVisibleCount(12);
    setSearchText("");
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 p-8">
      <h1 className="text-3xl font-bold text-center mb-6">🎥 Danh sách phim</h1>

      <div className="flex justify-center gap-4 mb-8 flex-wrap">
        <button
          onClick={handleSyncGenres}
          disabled={loading.genre}
          className={`px-5 py-2 rounded-lg text-white font-medium transition-all ${
            loading.genre ? "bg-gray-400" : "bg-gradient-to-r from-indigo-400 via-purple-500 to-pink-500"
          }`}
        >
          {loading.genre ? "⏳ Đang đồng bộ..." : "🔄 Đồng bộ thể loại"}
        </button>

        <button
          onClick={requestSyncMovies}
          disabled={loading.movie}
          className={`px-5 py-2 rounded-lg text-white font-medium transition-all ${
            loading.movie ? "bg-gray-400" : "bg-gradient-to-r from-green-400 via-lime-500 to-emerald-500"
          }`}
        >
          {loading.movie ? "⏳ Đang đồng bộ..." : "🎞️ Đồng bộ phim"}
        </button>
      </div>

      <div className="flex justify-center gap-3 mb-6 flex-wrap">
        <select
          value={searchType}
          onChange={(e) => setSearchType(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-300"
        >
          <option value="tenphim">Theo tên phim</option>
          <option value="theloai">Theo thể loại</option>
        </select>

        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder={searchType === "tenphim" ? "Nhập tên phim..." : "Nhập tên thể loại..."}
          className="px-4 py-2 rounded-lg border border-gray-300 w-64"
        />

        <button onClick={handleSearch} className="px-5 py-2 rounded-lg text-white bg-blue-500">
          Tìm kiếm
        </button>
        <button onClick={handleResetSearch} className="px-5 py-2 rounded-lg text-white bg-teal-500">
          Xem tất cả
        </button>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {visibleMovies.map((m) => (
          <MovieCard key={m.id_phim} m={m} onHide={handleHideMovie} onShow={handleShowMovie} />
        ))}
      </div>

      <div id="scroll-sentinel" className="h-10"></div>

      {visibleCount >= movies.length && movies.length > 0 && (
        <p className="text-center text-sm text-gray-500 mt-4 mb-6">🎉 Bạn đã xem hết danh sách phim</p>
      )}
    </div>
  );
}
