import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class thanhtoan extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    id_thanh_toan: {
      autoIncrement: true,
      type: DataTypes.BIGINT,
      allowNull: false,
      primaryKey: true
    },
    id_dat_ve: {
      type: DataTypes.BIGINT,
      allowNull: false,
      references: {
        model: 'datve',
        key: 'id_dat_ve'
      }
    },
    so_tien: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: false
    },
    phuong_thuc: {
      type: DataTypes.ENUM('VNPAY','TIEN_MAT'),
      allowNull: true,
      defaultValue: "TIEN_MAT"
    },
    trang_thai: {
      type: DataTypes.ENUM('THANH_CONG','THAT_BAI','DANG_XU_LY'),
      allowNull: true,
      defaultValue: "DANG_XU_LY"
    },
    ma_giao_dich: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    ngay_tao: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Sequelize.Sequelize.literal('CURRENT_TIMESTAMP')
    }
  }, {
    sequelize,
    tableName: 'thanhtoan',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_thanh_toan" },
        ]
      },
      {
        name: "id_dat_ve",
        using: "BTREE",
        fields: [
          { name: "id_dat_ve" },
        ]
      },
    ]
  });
  }
}
