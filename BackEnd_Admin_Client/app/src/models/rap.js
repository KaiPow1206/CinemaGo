import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class rap extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_rap: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    ten_rap: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    dia_chi: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    ngay_tao_rap: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP')
    }
  }, {
    sequelize,
    tableName: 'rap',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_rap" },
        ]
      },
    ]
  });
  }
}
