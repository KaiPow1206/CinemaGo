import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class phim_theloai extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_phim: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'phim',
        key: 'id_phim'
      }
    },
    id_the_loai: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'theloai',
        key: 'id_the_loai'
      }
    }
  }, {
    sequelize,
    tableName: 'phim_theloai',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_phim" },
          { name: "id_the_loai" },
        ]
      },
      {
        name: "id_the_loai",
        using: "BTREE",
        fields: [
          { name: "id_the_loai" },
        ]
      },
    ]
  });
  }
}
