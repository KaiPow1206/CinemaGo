import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class voucherdatve extends Model {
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
    id_voucher: {
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'voucher',
        key: 'id_voucher'
      }
    }
  }, {
    sequelize,
    tableName: 'voucherdatve',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_dat_ve" },
          { name: "id_voucher" },
        ]
      },
      {
        name: "id_voucher",
        using: "BTREE",
        fields: [
          { name: "id_voucher" },
        ]
      },
    ]
  });
  }
}
