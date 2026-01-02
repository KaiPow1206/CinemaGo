import initModels from "../../models/init-models.js";
import sequelize from '../../config/connect.js';


const model = initModels(sequelize);

const allSeat = async (req,res) => {
   try {
      const { id_phong } = req.params;
      const checkPhong = await model.phongchieu.findOne({
         where: {
            id_phong
         }
      })
      if (!checkPhong) {
         return res.status(404).json({ message: "Chưa có thông tin phòng này. Vui lòng tạo phòng trước tạo ghế" });
      }
      const seatList = await model.ghe.findAll({
         where: { id_phong },
         order: [
            ["hang_ghe", "ASC"],
            ["so_thu_tu", "ASC"]
         ],
      });

      if (seatList.length === 0)
         return res.status(200).json({ message: "Phòng này hiện chưa có ghế nào" });

      // Gom nhóm ghế theo hàng cho dễ hiển thị
      const groupSeats = {};
      seatList.forEach(g => {
         if (!groupSeats[g.hang_ghe]) groupSeats[g.hang_ghe] = [];
         groupSeats[g.hang_ghe].push(g);
      });

      res.json({
         message: "Danh sách toàn bộ ghế trong phòng",
         tongGhe: seatList.length,
         data: groupSeats
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const addSeat = async (req, res) => {
   try {
      const { id_phong } = req.params;
      const { so_hang, so_ghe_moi_hang } = req.body;
      if (!so_hang || !so_ghe_moi_hang) {
         return res.status(400).json({ message: "Admin vui lòng điền đầy đủ thông tin cần thiết" });
      }
      const checkPhong = await model.phongchieu.findOne({
         where: {
            id_phong
         }
      })
      if (!checkPhong) {
         return res.status(404).json({ message: "Chưa có thông tin phòng này. Vui lòng tạo phòng trước tạo ghế" });
      }
      const checkGhe = await model.ghe.findOne({
         where: {
            id_phong
         }
      })
      if (checkGhe) {
         return res.status(400).json({
            message: "Đã tạo danh sách ghế trước đó. Hãy tạo ghế cho những phòng khác"
         })
      }
      const danhSachGhe = [];
      for (let i = 0; i < so_hang; i++) {
         const hang = String.fromCharCode(65 + i); // 65 = 'A'
         for (let so = 1; so <= so_ghe_moi_hang; so++) {
            let loai = 'THUONG';
            if (i < 2) loai = 'VIP'; // 2 hàng đầu là VIP
            else if (i === so_hang - 1) loai = 'CAP_DOI'; // hàng cuối là CAP_DOI

            danhSachGhe.push({
               id_phong: checkPhong.id_phong,
               hang_ghe: hang,
               so_thu_tu: so,
               loai_ghe: loai
            });
         }
      }
      await model.ghe.bulkCreate(danhSachGhe);
      res.status(200).json({
         message: 'Tạo ghế thành công',
         id_phong: checkPhong.id_phong,
         ten_phong: checkPhong.ten_phong,
         tong_ghe: danhSachGhe.length
      });
   } catch (error) {
      return res.status(500).json({ message: error.message });
   }
}

const deleteSeat = async (req, res) => {
   try {
      const { id_phong } = req.params;
      const { hang_ghe } = req.body;

      if (!hang_ghe)
         return res.status(400).json({ message: "Admin vui lòng điền đầy đủ thông tin cần thiết" });

      const checkHang = await model.ghe.findOne({ where: { id_phong, hang_ghe } });
      if (!checkHang) {
         return res.status(404).json({ message: `Không tìm thấy hàng ghế ${hang_ghe}` });
      }
      const checkPhong = await model.phongchieu.findOne({
         where: {
            id_phong
         }
      })
      if (!checkPhong) {
         return res.status(404).json({ message: `Không tìm thấy phòng}` });
      }

      // 1️⃣ Xóa toàn bộ ghế trong hàng được chọn
      await model.ghe.destroy({ where: { id_phong, hang_ghe } });
      const seatCount = await model.ghe.count({ where: { id_phong } });

      // 2️⃣ Lấy danh sách hàng còn lại (duy nhất)
      const seatAfterDelete = await model.ghe.findAll({
         where: { id_phong },
         attributes: ["hang_ghe"],
         group: ["hang_ghe"],
         order: [["hang_ghe", "ASC"]],
         raw: true
      });

      if (seatAfterDelete.length === 0)
         return res.json({ message: "Đã xóa hết ghế trong phòng" });

      const newSeat = seatAfterDelete.length;
      const newNameForSeat = [...Array(newSeat)].map((_, i) =>
         String.fromCharCode(65 + i)
      );

      // 3️⃣ Tạo map old → new 1 lần duy nhất
      const renameMap = {};
      seatAfterDelete.forEach((h, i) => {
         renameMap[h.hang_ghe] = newNameForSeat[i];
      });

      // 4️⃣ Dồn hàng — chỉ 1 vòng lặp, 1 query / hàng
      const updatePromises = seatAfterDelete.map(hang =>
         model.ghe.update(
            { hang_ghe: renameMap[hang.hang_ghe] },
            { where: { id_phong, hang_ghe: hang.hang_ghe } }
         )
      );
      await Promise.all(updatePromises);

      // 5️⃣ Cập nhật loại ghế theo quy tắc mới (VIP, THƯỜNG, CẶP ĐÔI)
      const updatesType = [];
      for (let i = 0; i < newSeat; i++) {
         let loai = "THUONG";
         if (i <= 1) loai = "VIP";
         else if (i === newSeat - 1) loai = "CAP_DOI";

         const seatName = newNameForSeat[i];
         updatesType.push(
            model.ghe.update(
               { loai_ghe: loai },
               { where: { id_phong, hang_ghe: seatName } }
            )
         );
      }
      await Promise.all(updatesType);

      res.json({
         message: `Đã xóa hàng ghế và cập nhật lại ghế thành công`,
         seatCount
      });

   } catch (error) {
      res.status(500).json({ message:error.message });
   }
}

const updateSeat = async (req, res) => {
   try {
      const { id_phong } = req.params
      const { hang_ghe, loai_ghe } = req.body;

      if (!hang_ghe || !loai_ghe)
         return res.status(400).json({ message: "Admin vui lòng điền đầy đủ thông tin cần thiết" });

      // Kiểm tra loại ghế hợp lệ
      const validLoai = ['THUONG', 'VIP', 'CAP_DOI'];
      if (!validLoai.includes(loai_ghe))
         return res.status(400).json({ message: "loai_ghe không hợp lệ" });

      // Cập nhật tất cả ghế thuộc hàng đó
      const [countSeat] = await model.ghe.update(
         { loai_ghe },
         { where: { id_phong, hang_ghe } }
      );

      if (countSeat === 0)
         return res.status(404).json({ message: `Không tìm thấy hàng ${hang_ghe}` });

      res.json({
         message: `Đã cập nhật hàng ${hang_ghe} thành loại ${loai_ghe}`,
         so_ghe_duoc_cap_nhat: countSeat
      });

   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Lỗi khi cập nhật loại ghế", error: error.message });
   }
}



export {
   allSeat,
   addSeat,
   deleteSeat,
   updateSeat
}