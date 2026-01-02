import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class datve extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_dat_ve: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    id_user: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'nguoidung',
        key: 'id_user'
      }
    },
    id_suat_chieu: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'suatchieu',
        key: 'id_suat_chieu'
      }
    },
    tong_tien: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: false
    },
    trang_thai: {
      type: DataTypes.ENUM('CHO_THANH_TOAN','THANH_TOAN','DA_THANH_TOAN','HUY'),
      allowNull: true,
      defaultValue: "CHO_THANH_TOAN"
    },
    ngay_tao: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP')
    }
  }, {
    sequelize,
    tableName: 'datve',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_dat_ve" },
        ]
      },
      {
        name: "id_user",
        using: "BTREE",
        fields: [
          { name: "id_user" },
        ]
      },
      {
        name: "id_suat_chieu",
        using: "BTREE",
        fields: [
          { name: "id_suat_chieu" },
        ]
      },
    ]
  });
  }
}
