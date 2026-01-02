import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class suatchieu extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_suat_chieu: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    id_phim: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'phim',
        key: 'id_phim'
      }
    },
    id_phong: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'phongchieu',
        key: 'id_phong'
      }
    },
    thoi_gian: {
      type: DataTypes.DATE,
      allowNull: false
    },
    chat_luong_suat_chieu: {
      type: DataTypes.ENUM('2D','3D','IMAX'),
      allowNull: true,
      defaultValue: "2D"
    },
    ngon_ngu: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: "Phụ đề"
    },
    gia_tien_goc: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'suatchieu',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_suat_chieu" },
        ]
      },
      {
        name: "id_phim",
        using: "BTREE",
        fields: [
          { name: "id_phim" },
        ]
      },
      {
        name: "id_phong",
        using: "BTREE",
        fields: [
          { name: "id_phong" },
        ]
      },
    ]
  });
  }
}
