import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class voucher extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_voucher: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    ma_voucher: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: "ma_voucher"
    },
    mo_ta: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    giam_tien: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: true
    },
    gia_tri_don_hang_toi_thieu: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: true,
      defaultValue: 0.00
    },
    gioi_han_su_dung: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1
    },
    da_su_dung: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0
    },
    kich_hoat: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    },
    ngay_tao_voucher: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP')
    }
  }, {
    sequelize,
    tableName: 'voucher',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_voucher" },
        ]
      },
      {
        name: "ma_voucher",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "ma_voucher" },
        ]
      },
    ]
  });
  }
}
