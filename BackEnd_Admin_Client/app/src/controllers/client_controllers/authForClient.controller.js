import sequelize from '../../config/connect.js';
import initModels from "../../models/init-models.js";
import bcrypt from 'bcrypt';
import { createToken } from '../../config/jwt.js';

const model = initModels(sequelize);

const signUpUser = async (req, res) => {
   try {
      const { email, password_hash, ho_ten, phone } = req.body;
      if (!email || !password_hash || !ho_ten || !phone) {
         return res.status(400).json({
            message: "Kiểm tra và nhập lại thông tin thiếu"
         })
      }
      const existedEmail = await model.nguoidung.findOne({ where: { email } });
      if (existedEmail) {
         return res.status(400).json({
            message: `Đã có user với email ${email}. Vui lòng đăng nhập.`,
         });
      }

      const existedName = await model.nguoidung.findOne({ where: { ho_ten } });
      if (existedName) {
         return res.status(400).json({
            message: `Tên ${ho_ten} đã được sử dụng. Vui lòng chọn tên khác.`,
         });
      }

      const existedPhone = await model.nguoidung.findOne({ where: { phone } });
      if (existedPhone) {
         return res.status(400).json({
            message: `Số điện thoại ${phone} đã được sử dụng. Vui lòng chọn số điện thoại khác.`,
         });
      }

      const hashedPassword = bcrypt.hashSync(password_hash, 10);
      const newUser = await model.nguoidung.create({
         email,
         password_hash: hashedPassword,
         phone,
         ho_ten
      });
      return res.status(201).json({
         message: "Đăng ký tài khoản thành công!",
         user: {
            id_user: newUser.id_user,
            email: newUser.email,
            ho_ten: newUser.ho_ten,
            phone: newUser.phone,
            vai_tro: newUser.role_user,
         },
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const loginUser = async (req, res) => {
   try {
      const { email, password_hash } = req.body;
      if (!email || !password_hash) {
         return res.status(400).json({ message: "Please enter your email or password" });
      }

      const user = await model.nguoidung.findOne({
         where: {
            email
         }
      })
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
       if (user.role_user !== "khach_hang") {
         return res.status(403).json({ message: "Tài khoản này không phải là khách hàng" });
      }


      const isPasswordValid = bcrypt.compareSync(password_hash, user.password_hash);
      if (!isPasswordValid) {
         return res.status(401).json({ message: "Invalid password" });
      }
      const accessToken = createToken({ id_user: user.id_user });
      return res.status(200).json({
         message: "login successfully",
         data: accessToken,
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}


export {
   signUpUser,
   loginUser
}