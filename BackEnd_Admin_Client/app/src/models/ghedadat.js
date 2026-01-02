import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class ghedadat extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_dat_ve: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'datve',
        key: 'id_dat_ve'
      }
    },
    id_trang_thai: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'trangthaighe',
        key: 'id_trang_thai'
      }
    }
  }, {
    sequelize,
    tableName: 'ghedadat',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_dat_ve" },
          { name: "id_trang_thai" },
        ]
      },
      {
        name: "id_trang_thai",
        using: "BTREE",
        fields: [
          { name: "id_trang_thai" },
        ]
      },
    ]
  });
  }
}
