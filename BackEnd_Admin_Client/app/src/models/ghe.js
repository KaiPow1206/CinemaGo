import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class ghe extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_ghe: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    id_phong: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'phongchieu',
        key: 'id_phong'
      }
    },
    hang_ghe: {
      type: DataTypes.CHAR(2),
      allowNull: false
    },
    so_thu_tu: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    loai_ghe: {
      type: DataTypes.ENUM('THUONG','VIP','CAP_DOI'),
      allowNull: true,
      defaultValue: "THUONG"
    }
  }, {
    sequelize,
    tableName: 'ghe',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_ghe" },
        ]
      },
      {
        name: "id_phong",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_phong" },
          { name: "hang_ghe" },
          { name: "so_thu_tu" },
        ]
      },
    ]
  });
  }
}
