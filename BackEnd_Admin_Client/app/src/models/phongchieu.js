import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class phongchieu extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_phong: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    id_rap: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'rap',
        key: 'id_rap'
      }
    },
    ten_phong: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    chat_luong: {
      type: DataTypes.ENUM('2D','3D','IMAX'),
      allowNull: true,
      defaultValue: "2D"
    }
  }, {
    sequelize,
    tableName: 'phongchieu',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_phong" },
        ]
      },
      {
        name: "id_rap",
        using: "BTREE",
        fields: [
          { name: "id_rap" },
        ]
      },
    ]
  });
  }
}
