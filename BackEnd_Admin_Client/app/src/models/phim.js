import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class phim extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_phim: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    tmdb_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
      unique: "tmdb_id"
    },
    ten_phim: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    thoi_luong: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    danh_gia: {
      type: DataTypes.DECIMAL(3,1),
      allowNull: true
    },
    mo_ta: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    trailer_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    poster_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    backdrop_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    is_true: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    },
    ngay_cong_chieu: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    ngay_tao_phim: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP')
    }
  }, {
    sequelize,
    tableName: 'phim',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_phim" },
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
