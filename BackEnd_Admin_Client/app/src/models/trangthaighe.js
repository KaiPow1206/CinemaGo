import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class trangthaighe extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_trang_thai: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    id_suat_chieu: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'suatchieu',
        key: 'id_suat_chieu'
      }
    },
    id_ghe: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'ghe',
        key: 'id_ghe'
      }
    },
    tinh_trang_ghe: {
      type: DataTypes.ENUM('TRONG','GIU_CHO','DA_DAT'),
      allowNull: true,
      defaultValue: "TRONG"
    },
    seat_hold_expire: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'trangthaighe',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_trang_thai" },
        ]
      },
      {
        name: "id_suat_chieu",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_suat_chieu" },
          { name: "id_ghe" },
        ]
      },
      {
        name: "id_ghe",
        using: "BTREE",
        fields: [
          { name: "id_ghe" },
        ]
      },
    ]
  });
  }
}
