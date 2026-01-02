import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class theloai extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_the_loai: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    tmdb_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      unique: "tmdb_id"
    },
    ten_the_loai: {
      type: DataTypes.STRING(100),
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'theloai',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_the_loai" },
        ]
      },
      {
        name: "tmdb_id",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "tmdb_id" },
        ]
      },
    ]
  });
  }
}
