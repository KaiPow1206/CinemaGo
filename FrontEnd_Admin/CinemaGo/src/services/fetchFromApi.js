import axios from 'axios';
export const BASE_URL = 'http://localhost:3000';

// Tạo một istance axious
export const axiosInstance = axios.create({
  baseURL: `${BASE_URL}`
})
// Thêm  một interceptor để gắn access token vào headers 
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("LOGIN");
    if (accessToken) {
      config.headers["token"] = accessToken;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// export const fetchFromAPI = async (url) => {
//   const { data } = await axiosInstance.get(`/${url}`);
//   return data;
// };

// login admin
export const loginAdmin = async (payloads) => {
   const {data} = await axiosInstance.post(`/admin/login`, payloads);
   return data;
}
// sync phim và thể loại
export const syncGenres = async () => {
  const {data} = await axiosInstance.post(`/adminsync/sync-genres`);
  return data;
}


export const syncMovies = async () => {
  const {data} = await axiosInstance.post(`/adminsync/sync-movies`);
  return data;
}
// movie

export const allMovies = async () => {
  const {data} = await axiosInstance.get(`/phim/all-phim`);
  return data;
}

export const hideMovie = async (movieId) => {
  const {data} = await axiosInstance.put(`/phim/xoa-phim/${movieId}`);
  return data;
}


export const showMovie = async (movieId) => {
  const {data} = await axiosInstance.put(`/phim/rollback-phim/${movieId}`);
  return data;
}

export const allMoviesWithGenre = async (query) => {
  const {data} = await axiosInstance.get(`/phim/tim-phim-theo-the-loai`, { params: query });
  return data;
}

export const findMovie = async (query) => {
  const {data} = await axiosInstance.get(`/phim/tim-phim`, { params: query });
  return data;
}

// voucher
export const allVoucher = async () => {
  const {data} = await axiosInstance.get(`/voucher/all-voucher`);
  return data;
}

export const creatVoucher = async (payloads) => {
  const {data} = await axiosInstance.post(`/voucher/add-voucher`, payloads);
  return data;
}

export const updateVoucher = async (voucherID,payloads)=>{
  const {data} = await axiosInstance.put(`/voucher/update-voucher/${voucherID}`, payloads);
  return data;
}

export const deleteVoucher = async (voucherID)=>{
  const {data} = await axiosInstance.delete(`/voucher/delete-voucher/${voucherID}`);
  return data;
}

// Rạp 
export const allRap = async () => {
  const {data} = await axiosInstance.get(`/theater/all-theater`);
  return data;
}

export const createRap = async (payloads) => {
  const {data} = await axiosInstance.post(`/theater/add-theater`, payloads);
  return data;
}

export const updateRap = async (rapId,payloads) => {
  const {data} = await axiosInstance.put(`/theater/update-theater/${rapId}`,payloads);
  return data;
}

export const deleteRap = async (rapId) => {
  const {data} = await axiosInstance.delete(`/theater/delete-theater/${rapId}`);
  return data;
}

// Phòng 
export const allPhong = async (rapId) => {
  const {data} = await axiosInstance.get(`/cinemaroom/all-room/${rapId}`);
  return data;
}

export const createPhong = async (rapId,payloads) => {
  const {data} = await axiosInstance.post(`/cinemaroom/add-room/${rapId}`, payloads);
  return data
}

export const updatePhong = async (phongId,payloads) => {
  const {data} = await axiosInstance.put(`/cinemaroom/update-room/${phongId}`, payloads);
  return data
}

export const deletePhong = async (phongId) => {
  const {data} = await axiosInstance.delete(`/cinemaroom/update-room/${phongId}`);
  return data;
}

// Ghế
export const allGhe = async (phongId) => {
  const {data} = await axiosInstance.get(`/seat/all-seat/${phongId}`);
  return data;
}

export const createGhe = async (phongId,payloads) => {
  const {data} = await axiosInstance.post(`/seat/add-seat/${phongId}`, payloads);
  return data;
}

export const updateGhe = async (phongId,payloads) => {
  const {data} = await axiosInstance.put(`/seat/update-seat/${phongId}`, payloads);
  return data;
}

export const deleteGhe = async (phongId, payloads) => {
  const { data } = await axiosInstance.delete(`/seat/delete-seat/${phongId}`, {
    data: payloads
  });
  return data;
};

// Suất chiếu 
export const allSuatChieu = async () => {
  const {data} = await axiosInstance.get(`/show/all-show`);
  return data;
}

export const createSuatChieu = async (payloads) => {
  const {data}= await axiosInstance.post(`/show/add-show`,payloads);
  return data;
}

export const updateSuatChieu = async (suatchieuId, payloads) => {
  const {data} = await axiosInstance.put(`/show/update-show/${suatchieuId}`,payloads);
  return data;
}

export const deleteSuatChieu = async (suatchieuId) => {
  const {data} = await axiosInstance.delete(`/show/delete-show/${suatchieuId}`);
  return data;
}

// Đơn đặt vé
export const allDatVe = async () => {
  const {data} = await axiosInstance.get(`/order/all-order`);
  return data;
}

export const detailDatVe= async (orderId) => {
  const {data} = await axiosInstance.get(`/order/all-detail-order/${orderId}`);
  return data;
}

export const updateDatVe = async (orderId, payloads) => {
  const {data} = await axiosInstance.put(`/order/update-order/${orderId}`, payloads);
  return data;
}

// Thanh toán
export const allThanhToan = async () => {
  const {data} = await axiosInstance.get(`/payment/all-payment`);
  return data;
}

export const detailThanhToan= async (paymentId) => {
  const {data} = await axiosInstance.get(`/payment/detail-payment/${paymentId}`);
  return data;
}

export const updateThanhToan = async (paymentId, payloads) => {
  const {data} = await axiosInstance.put(`/payment/update-payment/${paymentId}`, payloads);
  return data;
}

// Trạng thái ghế
export const allTrangThaiGhe = async (suatchieuId) => {
  const {data} = await axiosInstance.get(`/status/all-status/${suatchieuId}`);
  return data;
}

export const updateTrangThaiGhe = async (suatchieuId, payloads) => {
  const {data} = await axiosInstance.put(`/status/update-status/${suatchieuId}`, payloads);
  return data;
}

export const createTrangThaiGhe = async (suatchieuId) => {
  const {data} = await axiosInstance.post(`/status/add-status/${suatchieuId}`);
  return data;
}

// Quản lý người dùng
export const getAllUsers = async () => {
  const {data} = await axiosInstance.get(`/admin/all-users`);
  return data;
}

export const getDetailUser = async (id_user) => {
  const {data} = await axiosInstance.get(`/admin/details-user/${id_user}`);
  return data;
}

export const fixPassword = async (user, password) => {
  const {data} = await axiosInstance.put(`/admin/forget-password/${user}`, { password });
  return data;
}

export const banUser = async (user) => {
  const {data} = await axiosInstance.delete(`/admin/ban-user/${user}`);
  return data;
}

// Thống kê
export const getStatistics = async () => {
  const {data} = await axiosInstance.get(`/admin/statistics`);
  return data;
}



































