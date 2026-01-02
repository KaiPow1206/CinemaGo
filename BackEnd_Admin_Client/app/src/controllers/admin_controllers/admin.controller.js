import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';

const model = initModels(sequelize);

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin yêu cầu" });
    }
    const admin = await model.nguoidung.findOne(
      {
        where: {
          email: email,
          password_hash: password,
        }
      }
    )
    if (!admin) {
      return res.status(404).json({ message: "Kiểm tra lại thông tin đã nhập" });
    }
    if (admin.role_user !== 'quan_tri') {
      return res.status(403).json({ message: "Bạn chưa đủ thẩm quyền truy cập" });
    }
    res.status(200).json({
      message: "Đăng nhập thành công",
      user: {
        name: admin.ho_ten,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

const getAllUsers = async (req, res) => {
  try {
    const users = await model.nguoidung.findAll({
      where: { role_user: 'khach_hang' },
      attributes: ['id_user', 'ho_ten', 'email', 'password_hash', 'phone', 'ngay_tao_user'],
    });
    if (users.length === 0) {
      return res.status(404).json({ message: "Chưa có người dùng sử dụng" });
    }
    res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

const getDetailUser = async (req, res) => {
  try {
    const {id_user} =req.params;
    const users = await model.nguoidung.findOne({
      where: { role_user: 'khach_hang',id_user },
      attributes: ['id_user', 'ho_ten', 'email', 'password_hash', 'phone', 'ngay_tao_user'],
    });
    const ticket = await model.datve.findAll({
      where:{
        id_user
      },
      include: [{
        model: model.voucherdatve,
        as: "voucherdatves",
        required: false,
        include: [{
          model: model.voucher,
          as: "id_voucher_voucher",
          attributes: ["id_voucher", "ma_voucher", "giam_tien", "mo_ta"]
        }]
      }],
      order: [['ngay_tao', 'DESC']]
    })
    const sumTicket = ticket.length;
    const recentlyTicket = ticket[0]?.ngay_tao || null;
    res.status(200).json({
      message: "Lấy chi tiết người dùng thành công",
      users,
      thong_tin_ve: {
        tong_ve_da_dat: sumTicket,
        ngay_dat_gan_nhat: recentlyTicket,
        danh_sach_ve: ticket,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

const fixPassword = async (req, res) => {
  try {
    const { user } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin yêu cầu" });
    }

    const updateUser = await model.nguoidung.findOne({
      where: { id_user: user }
    });

    if (!updateUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (password) {
      updateUser.password_hash = password; // gán string
    }

    await updateUser.save();

    res.status(200).json({ message: "Cập nhật mật khẩu thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const banUser = async (req, res) => {
  try {
    const { user } = req.params;
    const removeUser = await model.nguoidung.findByPk(user);
    if (!removeUser) {
      return res.status(404).json({
        message: "Không tìm thấy người dùng cần xóa"
      })
    }
    await removeUser.destroy();
    return res.status(200).json({
      message: `Đã xóa người dùng ${removeUser.ho_ten}`
    })
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export {
  adminLogin,
  getAllUsers,
  fixPassword,
  banUser,
  getDetailUser
}