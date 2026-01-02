import _sequelize from "sequelize";
const DataTypes = _sequelize.DataTypes;
import _datve from  "./datve.js";
import _ghe from  "./ghe.js";
import _ghedadat from  "./ghedadat.js";
import _nguoidung from  "./nguoidung.js";
import _phim from  "./phim.js";
import _phim_theloai from  "./phim_theloai.js";
import _phongchieu from  "./phongchieu.js";
import _rap from  "./rap.js";
import _suatchieu from  "./suatchieu.js";
import _thanhtoan from  "./thanhtoan.js";
import _theloai from  "./theloai.js";
import _trangthaighe from  "./trangthaighe.js";
import _voucher from  "./voucher.js";
import _voucherdatve from  "./voucherdatve.js";

export default function initModels(sequelize) {
  const datve = _datve.init(sequelize, DataTypes);
  const ghe = _ghe.init(sequelize, DataTypes);
  const ghedadat = _ghedadat.init(sequelize, DataTypes);
  const nguoidung = _nguoidung.init(sequelize, DataTypes);
  const phim = _phim.init(sequelize, DataTypes);
  const phim_theloai = _phim_theloai.init(sequelize, DataTypes);
  const phongchieu = _phongchieu.init(sequelize, DataTypes);
  const rap = _rap.init(sequelize, DataTypes);
  const suatchieu = _suatchieu.init(sequelize, DataTypes);
  const thanhtoan = _thanhtoan.init(sequelize, DataTypes);
  const theloai = _theloai.init(sequelize, DataTypes);
  const trangthaighe = _trangthaighe.init(sequelize, DataTypes);
  const voucher = _voucher.init(sequelize, DataTypes);
  const voucherdatve = _voucherdatve.init(sequelize, DataTypes);

  datve.belongsToMany(trangthaighe, { as: 'id_trang_thai_trangthaighes', through: ghedadat, foreignKey: "id_dat_ve", otherKey: "id_trang_thai" });
  datve.belongsToMany(voucher, { as: 'id_voucher_vouchers', through: voucherdatve, foreignKey: "id_dat_ve", otherKey: "id_voucher" });
  phim.belongsToMany(theloai, { as: 'id_the_loai_theloais', through: phim_theloai, foreignKey: "id_phim", otherKey: "id_the_loai" });
  theloai.belongsToMany(phim, { as: 'id_phim_phims', through: phim_theloai, foreignKey: "id_the_loai", otherKey: "id_phim" });
  trangthaighe.belongsToMany(datve, { as: 'id_dat_ve_datves', through: ghedadat, foreignKey: "id_trang_thai", otherKey: "id_dat_ve" });
  voucher.belongsToMany(datve, { as: 'id_dat_ve_datve_voucherdatves', through: voucherdatve, foreignKey: "id_voucher", otherKey: "id_dat_ve" });
  ghedadat.belongsTo(datve, { as: "id_dat_ve_datve", foreignKey: "id_dat_ve"});
  datve.hasMany(ghedadat, { as: "ghedadats", foreignKey: "id_dat_ve"});
  thanhtoan.belongsTo(datve, { as: "id_dat_ve_datve", foreignKey: "id_dat_ve"});
  datve.hasMany(thanhtoan, { as: "thanhtoans", foreignKey: "id_dat_ve"});
  voucherdatve.belongsTo(datve, { as: "id_dat_ve_datve", foreignKey: "id_dat_ve"});
  datve.hasMany(voucherdatve, { as: "voucherdatves", foreignKey: "id_dat_ve"});
  trangthaighe.belongsTo(ghe, { as: "id_ghe_ghe", foreignKey: "id_ghe"});
  ghe.hasMany(trangthaighe, { as: "trangthaighes", foreignKey: "id_ghe"});
  datve.belongsTo(nguoidung, { as: "id_user_nguoidung", foreignKey: "id_user"});
  nguoidung.hasMany(datve, { as: "datves", foreignKey: "id_user"});
  phim_theloai.belongsTo(phim, { as: "id_phim_phim", foreignKey: "id_phim"});
  phim.hasMany(phim_theloai, { as: "phim_theloais", foreignKey: "id_phim"});
  suatchieu.belongsTo(phim, { as: "id_phim_phim", foreignKey: "id_phim"});
  phim.hasMany(suatchieu, { as: "suatchieus", foreignKey: "id_phim"});
  ghe.belongsTo(phongchieu, { as: "id_phong_phongchieu", foreignKey: "id_phong"});
  phongchieu.hasMany(ghe, { as: "ghes", foreignKey: "id_phong"});
  suatchieu.belongsTo(phongchieu, { as: "id_phong_phongchieu", foreignKey: "id_phong"});
  phongchieu.hasMany(suatchieu, { as: "suatchieus", foreignKey: "id_phong"});
  phongchieu.belongsTo(rap, { as: "id_rap_rap", foreignKey: "id_rap"});
  rap.hasMany(phongchieu, { as: "phongchieus", foreignKey: "id_rap"});
  datve.belongsTo(suatchieu, { as: "id_suat_chieu_suatchieu", foreignKey: "id_suat_chieu"});
  suatchieu.hasMany(datve, { as: "datves", foreignKey: "id_suat_chieu"});
  trangthaighe.belongsTo(suatchieu, { as: "id_suat_chieu_suatchieu", foreignKey: "id_suat_chieu"});
  suatchieu.hasMany(trangthaighe, { as: "trangthaighes", foreignKey: "id_suat_chieu"});
  phim_theloai.belongsTo(theloai, { as: "id_the_loai_theloai", foreignKey: "id_the_loai"});
  theloai.hasMany(phim_theloai, { as: "phim_theloais", foreignKey: "id_the_loai"});
  ghedadat.belongsTo(trangthaighe, { as: "id_trang_thai_trangthaighe", foreignKey: "id_trang_thai"});
  trangthaighe.hasMany(ghedadat, { as: "ghedadats", foreignKey: "id_trang_thai"});
  voucherdatve.belongsTo(voucher, { as: "id_voucher_voucher", foreignKey: "id_voucher"});
  voucher.hasMany(voucherdatve, { as: "voucherdatves", foreignKey: "id_voucher"});

  return {
    datve,
    ghe,
    ghedadat,
    nguoidung,
    phim,
    phim_theloai,
    phongchieu,
    rap,
    suatchieu,
    thanhtoan,
    theloai,
    trangthaighe,
    voucher,
    voucherdatve,
  };
}
