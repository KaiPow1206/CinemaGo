-- ======================
-- NGƯỜI DÙNG
-- ======================
CREATE TABLE NguoiDung (
    id_user BIGINT AUTO_INCREMENT PRIMARY KEY,
    ho_ten VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role_user ENUM('khach_hang','quan_tri') DEFAULT 'khach_hang',
    ngay_tao_user TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ngay_xoa_user TIMESTAMP NULL DEFAULT NULL
);

-- ======================
-- RẠP
-- ======================
CREATE TABLE Rap (
    id_rap BIGINT AUTO_INCREMENT PRIMARY KEY,
    ten_rap VARCHAR(200) NOT NULL,
    dia_chi VARCHAR(255),
    ngay_tao_rap TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ======================
-- PHÒNG CHIẾU
-- ======================
CREATE TABLE PhongChieu (
    id_phong BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_rap BIGINT NOT NULL,
    ten_phong VARCHAR(100) NOT NULL,
    chat_luong ENUM('2D','3D','IMAX') DEFAULT '2D',
    FOREIGN KEY (id_rap) REFERENCES Rap(id_rap) ON DELETE CASCADE
);

-- ======================
-- GHẾ (cấu hình ghế trong phòng)
-- ======================
CREATE TABLE Ghe (
    id_ghe BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_phong BIGINT NOT NULL,
    hang_ghe CHAR(2) NOT NULL,
    so_thu_tu INT NOT NULL,
    loai_ghe ENUM('THUONG','VIP','CAP_DOI') DEFAULT 'THUONG',
    UNIQUE(id_phong, hang_ghe, so_thu_tu),
    FOREIGN KEY (id_phong) REFERENCES PhongChieu(id_phong) ON DELETE CASCADE
);

-- ======================
-- PHIM
-- ======================
CREATE TABLE Phim (
    id_phim BIGINT AUTO_INCREMENT PRIMARY KEY,
    tmdb_id BIGINT UNIQUE, -- ID phim trên TMDb
    ten_phim VARCHAR(255) NOT NULL,
    thoi_luong INT, -- phút
    danh_gia DECIMAL(3,1), -- ví dụ: 8.3
    mo_ta TEXT,
    trailer_url VARCHAR(500),
    poster_url VARCHAR(500),
    backdrop_url VARCHAR(500),
    is_true BOOLEAN DEFAULT True,
    ngay_cong_chieu DATE,
    ngay_tao_phim TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ======================
-- THỂ LOẠI
-- ======================
CREATE TABLE TheLoai (
    id_the_loai BIGINT AUTO_INCREMENT PRIMARY KEY,
    tmdb_id INT UNIQUE,
    ten_the_loai VARCHAR(100) NOT NULL
);

-- ======================
-- LIÊN KẾT PHIM - THỂ LOẠI
-- ======================
CREATE TABLE Phim_TheLoai (
    id_phim BIGINT NOT NULL,
    id_the_loai BIGINT NOT NULL,
    PRIMARY KEY (id_phim, id_the_loai),
    FOREIGN KEY (id_phim) REFERENCES Phim(id_phim) ON DELETE CASCADE,
    FOREIGN KEY (id_the_loai) REFERENCES TheLoai(id_the_loai) ON DELETE CASCADE
);

-- ======================
-- SUẤT CHIẾU
-- ======================
CREATE TABLE SuatChieu (
    id_suat_chieu BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_phim BIGINT NOT NULL,
    id_phong BIGINT NOT NULL,
    thoi_gian DATETIME NOT NULL,
    chat_luong_suat_chieu ENUM('2D','3D','IMAX') DEFAULT '2D',
    ngon_ngu VARCHAR(50) DEFAULT 'Phụ đề',
    gia_tien_goc DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_phim) REFERENCES Phim(id_phim) ON DELETE CASCADE,
    FOREIGN KEY (id_phong) REFERENCES PhongChieu(id_phong) ON DELETE CASCADE
);

-- ======================
-- TRẠNG THÁI GHẾ (theo từng suất chiếu)
-- ======================
CREATE TABLE TrangThaiGhe (
    id_trang_thai BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_suat_chieu BIGINT NOT NULL,
    id_ghe BIGINT NOT NULL,
    tinh_trang_ghe ENUM('TRONG','GIU_CHO','DA_DAT') DEFAULT 'TRONG',
    seat_hold_expire DATETIME NULL,
    UNIQUE(id_suat_chieu, id_ghe),
    FOREIGN KEY (id_suat_chieu) REFERENCES SuatChieu(id_suat_chieu) ON DELETE CASCADE,
    FOREIGN KEY (id_ghe) REFERENCES Ghe(id_ghe) ON DELETE CASCADE
);

-- ======================
-- ĐƠN ĐẶT VÉ
-- ======================
CREATE TABLE DatVe (
    id_dat_ve BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_user BIGINT NOT NULL,
    id_suat_chieu BIGINT NOT NULL,
    tong_tien DECIMAL(10,2) NOT NULL,
    trang_thai ENUM('CHO_THANH_TOAN','THANH_TOAN','DA_THANH_TOAN','HUY') DEFAULT 'CHO_THANH_TOAN',
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_user) REFERENCES NguoiDung(id_user) ON DELETE CASCADE,
    FOREIGN KEY (id_suat_chieu) REFERENCES SuatChieu(id_suat_chieu) ON DELETE CASCADE
);

-- ======================
-- GHẾ TRONG VÉ
-- ======================
CREATE TABLE GheDaDat (
    id_dat_ve BIGINT NOT NULL,
    id_trang_thai BIGINT NOT NULL,
    PRIMARY KEY (id_dat_ve, id_trang_thai),
    FOREIGN KEY (id_dat_ve) REFERENCES DatVe(id_dat_ve) ON DELETE CASCADE,
    FOREIGN KEY (id_trang_thai) REFERENCES TrangThaiGhe(id_trang_thai) ON DELETE CASCADE
);

-- ======================
-- THANH TOÁN
-- ======================
CREATE TABLE ThanhToan (
    id_thanh_toan BIGINT AUTO_INCREMENT PRIMARY KEY,
    id_dat_ve BIGINT NOT NULL,
    so_tien DECIMAL(10,2) NOT NULL,
    phuong_thuc ENUM('VNPAY','TIEN_MAT') DEFAULT 'TIEN_MAT',
    trang_thai ENUM('THANH_CONG','THAT_BAI','DANG_XU_LY') DEFAULT 'DANG_XU_LY',
    ma_giao_dich VARCHAR(255),
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_dat_ve) REFERENCES DatVe(id_dat_ve) ON DELETE CASCADE
);

-- ======================
-- VOUCHER
-- ======================
CREATE TABLE Voucher (
    id_voucher BIGINT AUTO_INCREMENT PRIMARY KEY,
    ma_voucher VARCHAR(50) UNIQUE NOT NULL,
    mo_ta VARCHAR(255),
    giam_tien DECIMAL(10,2),
    gia_tri_don_hang_toi_thieu DECIMAL(10,2) DEFAULT 0,
    gioi_han_su_dung INT DEFAULT 1,
    da_su_dung INT DEFAULT 0,
    kich_hoat BOOLEAN DEFAULT TRUE,
    ngay_tao_voucher TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ======================
-- VOUCHER ĐẶT VÉ
-- ======================
CREATE TABLE VoucherDatVe (
    id_dat_ve BIGINT NOT NULL,
    id_voucher BIGINT NOT NULL,
    PRIMARY KEY (id_dat_ve, id_voucher),
    FOREIGN KEY (id_dat_ve) REFERENCES DatVe(id_dat_ve) ON DELETE CASCADE,
    FOREIGN KEY (id_voucher) REFERENCES Voucher(id_voucher) ON DELETE CASCADE
);

-- ======================
-- TẠO ADMIN MẶC ĐỊNH
-- ======================
INSERT INTO NguoiDung(ho_ten,email,password_hash,phone,role_user) 
VALUES ('admin','admin@gmail.com','123456789','1','quan_tri');


Select * from NguoiDung;
Select * from TheLoai;
Select * from Phim_TheLoai;
Select * from Phim;
select COUNT(*) as tong_so_phim from Phim;
select * from Rap;
select * from PhongChieu;
select * from Ghe;
select COUNT(*) as tong_ghe from Ghe;
select * from voucher;
select * from voucherdatve;
select * from SuatChieu;
select * from DatVe;
select * from GheDaDat;
select * from TrangThaiGhe;
select * from ThanhToan;




