import sequelize from '../../config/connect.js';
import initModels from "../../models/init-models.js";
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();
const model = initModels(sequelize);

const VNP_TMN_CODE = process.env.VNPAY_TMNCODE;
const VNP_HASH_SECRET = process.env.VNPAY_HASH_SECRET;
const VNP_URL = process.env.VNPAY_URL;
let VNP_RETURNURL = "";

if (process.env.USE_NGROK === "true") {
  VNP_RETURNURL = process.env.VNPAY_RETURN_URL_PUBLIC;

  // Thêm endpoint nếu chưa có
  if (
    VNP_RETURNURL &&
    !VNP_RETURNURL.includes("/payment-client/check-payment-vnpay")
  ) {
    VNP_RETURNURL = VNP_RETURNURL.endsWith("/")
      ? `${VNP_RETURNURL}payment-client/check-payment-vnpay`
      : `${VNP_RETURNURL}/payment-client/check-payment-vnpay`;
  }
} else {
  VNP_RETURNURL = process.env.VNPAY_RETURN_URL;
}

console.log("Return URL:", VNP_RETURNURL);



function sortObject(obj) {
  const sorted = {};
  Object.keys(obj).sort().forEach(key => {
    sorted[key] = encodeURIComponent(obj[key]).replace(/%20/g, "+");
  });
  return sorted;
}

function buildSignString(params) {
  return Object.keys(params)
    .sort()
    .map(key => `${key}=${encodeURIComponent(params[key]).replace(/%20/g, "+")}`)
    .join("&");
}

function calcHmacSHA512(signString, secret) {
  return crypto.createHmac("sha512", secret).update(signString).digest("hex");
}


export const createVNPayPayment = async (req, res) => {
  try {
    const userID = req.user.id_user;
    const { id_dat_ve, ma_voucher } = req.body;

    if (!id_dat_ve) return res.status(400).json({ message: 'Thiếu id_dat_ve!' });

    const datVe = await model.datve.findOne({ where: { id_dat_ve, id_user: userID } });
    if (!datVe) return res.status(404).json({ message: 'Không tìm thấy đơn đặt vé.' });

    let tongTien = Number(datVe.tong_tien);
    if (ma_voucher) {
      const voucher = await model.voucher.findOne({ where: { ma_voucher } });
      if (!voucher || !voucher.kich_hoat) {
        return res.status(400).json({ message: 'Voucher không hợp lệ hoặc đã hết hạn.' });
      }

      if (tongTien < voucher.gia_tri_don_hang_toi_thieu) {
        return res.status(400).json({ message: `Voucher chỉ áp dụng cho đơn >= ${voucher.gia_tri_don_hang_toi_thieu}` });
      }

      tongTien -= Number(voucher.giam_tien);
      if (tongTien < 0) tongTien = 0;

      voucher.da_su_dung += 1;
      if (voucher.da_su_dung >= voucher.gioi_han_su_dung) voucher.kich_hoat = false;
      await voucher.save();

      await model.voucherdatve.create({
        id_dat_ve: datVe.id_dat_ve,
        id_voucher: voucher.id_voucher,
      });

      await datVe.update({ tong_tien: tongTien });
      await datVe.reload();
    }

    let thanhToan = await model.thanhtoan.findOne({ 
      where: { 
        id_dat_ve, 
        phuong_thuc: "VNPAY",
        trang_thai: "DANG_XU_LY"
      },
      order: [['ngay_tao', 'DESC']] 
    });

    let vnp_TxnRef;
    let redirectUrl;

    if (thanhToan && thanhToan.ma_giao_dich) {
      vnp_TxnRef = thanhToan.ma_giao_dich;
      
      const vnp_CreateDate = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0,14);
      const ipAddr = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      const vnp_Params = {
        vnp_Version: '2.1.0',
        vnp_Command: 'pay',
        vnp_TmnCode: VNP_TMN_CODE,
        vnp_Locale: "vn",
        vnp_CurrCode: "VND",
        vnp_TxnRef,
        vnp_OrderInfo: `Thanh toan ve phim ${id_dat_ve}`,
        vnp_OrderType: "billpayment",
        vnp_Amount: (Number(datVe.tong_tien) * 100).toString(),
        vnp_ReturnUrl: VNP_RETURNURL,
        vnp_IpAddr: ipAddr,
        vnp_CreateDate
      };

      const sortedParams = sortObject(vnp_Params);
      const signData = Object.entries(sortedParams).map(([k,v]) => `${k}=${v}`).join('&');
      const vnp_SecureHash = crypto.createHmac("sha512", VNP_HASH_SECRET).update(signData).digest("hex");
      sortedParams["vnp_SecureHash"] = vnp_SecureHash;
      redirectUrl = VNP_URL + "?" + Object.entries(sortedParams).map(([k,v]) => `${k}=${v}`).join("&");
    } else {
      vnp_TxnRef = `${id_dat_ve}_${Date.now()}`;
      const vnp_CreateDate = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0,14);
      const ipAddr = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      const vnp_Params = {
        vnp_Version: '2.1.0',
        vnp_Command: 'pay',
        vnp_TmnCode: VNP_TMN_CODE,
        vnp_Locale: "vn",
        vnp_CurrCode: "VND",
        vnp_TxnRef,
        vnp_OrderInfo: `Thanh toan ve phim ${id_dat_ve}`,
        vnp_OrderType: "billpayment",
        vnp_Amount: (Number(datVe.tong_tien) * 100).toString(),
        vnp_ReturnUrl: VNP_RETURNURL,
        vnp_IpAddr: ipAddr,
        vnp_CreateDate
      };

      const sortedParams = sortObject(vnp_Params);
      const signData = Object.entries(sortedParams).map(([k,v]) => `${k}=${v}`).join('&');
      const vnp_SecureHash = crypto.createHmac("sha512", VNP_HASH_SECRET).update(signData).digest("hex");

      sortedParams["vnp_SecureHash"] = vnp_SecureHash;
      redirectUrl = VNP_URL + "?" + Object.entries(sortedParams).map(([k,v]) => `${k}=${v}`).join("&");
      
      await model.thanhtoan.create({
        id_dat_ve,
        ma_giao_dich: vnp_TxnRef,
        so_tien: Number(datVe.tong_tien),
        phuong_thuc: "VNPAY",
        trang_thai: "DANG_XU_LY"
      });

      await datVe.update({ trang_thai: "CHO_THANH_TOAN" });
    }

    return res.status(200).json({
      redirect_url: redirectUrl,
      id_dat_ve
    });

  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const vnpayReturn = async (req, res) => {
  try {
    console.log('=== VNPay Return Callback Received ===');
    console.log('Query params:', JSON.stringify(req.query, null, 2));
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    
    if (!VNP_TMN_CODE || !VNP_HASH_SECRET || !VNP_URL || !VNP_RETURNURL) {
      console.error('VNPay environment variables missing!');
      console.error('VNP_TMN_CODE:', !!VNP_TMN_CODE);
      console.error('VNP_HASH_SECRET:', !!VNP_HASH_SECRET);
      console.error('VNP_URL:', VNP_URL);
      console.error('VNP_RETURNURL:', VNP_RETURNURL);
      return res.status(500).json({ message: 'Lỗi cấu hình môi trường VNPay!' });
    }

    const params = { ...req.query };
    const receivedSecureHash = params.vnp_SecureHash;
    console.log('Received SecureHash:', receivedSecureHash);

    const paramsForSign = { ...params };
    delete paramsForSign.vnp_SecureHash;
    delete paramsForSign.vnp_SecureHashType;
    
    Object.keys(paramsForSign).forEach(k => {
      if (paramsForSign[k] === undefined || paramsForSign[k] === null) {
        delete paramsForSign[k];
      }
    });

    const signString = buildSignString(paramsForSign);
    
    if (!signString || signString.length === 0) {
      console.error('Sign string is empty! Params:', paramsForSign);
      return res.status(400).json({
        message: 'Không thể tạo sign string. Params không hợp lệ!',
        details: {
          params: paramsForSign,
          originalParams: params
        }
      });
    }
    
    const calcHash = calcHmacSHA512(signString, VNP_HASH_SECRET);

    if (calcHash !== receivedSecureHash) {
      console.error('VNPay signature mismatch!');
      return res.status(400).json({
        message: 'Sai chữ ký VNPay!',
        details: {
          calculatedHash: calcHash,
          receivedHash: receivedSecureHash,
          signString,
          paramsForSign
        }
      });
    }
    const fakeReq = {
      query: {
        ...params,
        id_dat_ve: (params.vnp_TxnRef || '').split("_")[0]
      }
    };
    
    await checkPaymentStatus(fakeReq, res);

  } catch (err) {
    console.error('Error in vnpayReturn:', err);
    return res.status(500).json({ message: err.message });
  }
};

export const checkPaymentStatus = async (req, res) => {
  try {
    const params = { ...req.query };
    const vnp_TxnRef = params.vnp_TxnRef;
    const id_dat_ve = params.id_dat_ve || (vnp_TxnRef ? vnp_TxnRef.split("_")[0] : null);
    const vnp_ResponseCode = params.vnp_ResponseCode;
    
    if (!id_dat_ve) {
      return res.status(400).json({ message: 'Thiếu id_dat_ve hoặc vnp_TxnRef' });
    }

    const datVe = await model.datve.findOne({ where: { id_dat_ve } });
    
    if (!datVe) {
      return res.status(404).json({ message: 'Không tìm thấy vé!' });
    }

    if (vnp_ResponseCode && vnp_TxnRef) {
      const paySuccess = vnp_ResponseCode === "00";
      
      let thanhToan = await model.thanhtoan.findOne({ 
        where: { 
          ma_giao_dich: vnp_TxnRef,
          phuong_thuc: "VNPAY"
        }
      });
      
      if (paySuccess) {
        if (thanhToan) {
          await thanhToan.update({ 
            trang_thai: 'THANH_CONG', 
            ma_giao_dich: params.vnp_TransactionNo || thanhToan.ma_giao_dich 
          });
        } else {
          await model.thanhtoan.create({
            id_dat_ve,
            ma_giao_dich: params.vnp_TransactionNo || vnp_TxnRef,
            so_tien: Number(datVe.tong_tien),
            phuong_thuc: "VNPAY",
            trang_thai: "THANH_CONG"
          });
        }
        
        if (datVe.trang_thai !== 'DA_THANH_TOAN' && datVe.trang_thai !== 'THANH_TOAN') {
          const ghedadats = await model.ghedadat.findAll({ where: { id_dat_ve } });
          const idTrangThaiList = ghedadats.map(g => g.id_trang_thai);
          if (idTrangThaiList.length > 0) {
            await model.trangthaighe.update({ tinh_trang_ghe: "DA_DAT" }, { where: { id_trang_thai: idTrangThaiList }});
          }
          await datVe.update({ trang_thai: 'DA_THANH_TOAN' });
        }
      } else {
        if (thanhToan) {
          await thanhToan.update({ 
            trang_thai: 'THAT_BAI', 
            ma_giao_dich: params.vnp_TransactionNo || thanhToan.ma_giao_dich 
          });
        }
        const ghedadats = await model.ghedadat.findAll({ where: { id_dat_ve } });
        const idTrangThaiList = ghedadats.map(g => g.id_trang_thai);
        if (idTrangThaiList.length > 0) {
          await model.trangthaighe.update({ tinh_trang_ghe: "TRONG", seat_hold_expire: null }, { where: { id_trang_thai: idTrangThaiList }});
        }
        await datVe.update({ trang_thai: 'HUY' });
      }
      
      await datVe.reload();
      if (thanhToan) await thanhToan.reload();
    }

    let thanhToan;
    if (vnp_TxnRef) {
      thanhToan = await model.thanhtoan.findOne({ 
        where: { 
          ma_giao_dich: vnp_TxnRef,
          phuong_thuc: "VNPAY"
        }
      });
    } else {
      thanhToan = await model.thanhtoan.findOne({ 
        where: { 
          id_dat_ve,
          phuong_thuc: "VNPAY"
        },
        order: [['ngay_tao', 'DESC']]
      });
    }

    const isPaid = datVe.trang_thai === 'DA_THANH_TOAN' || datVe.trang_thai === 'THANH_TOAN';
    const paymentSuccess = thanhToan?.trang_thai === 'THANH_CONG';
    
    const isSuccess = vnp_ResponseCode === '00' || (isPaid && paymentSuccess);
    
    if (isSuccess) {
      return res.status(200).json({ 
        message: 'Thanh toán thành công!',
        success: true,
        id_dat_ve,
        vnp_ResponseCode: vnp_ResponseCode || '00',
        vnp_TransactionNo: params.vnp_TransactionNo || thanhToan?.ma_giao_dich,
        vnp_TxnRef: vnp_TxnRef || thanhToan?.ma_giao_dich,
        trang_thai_ve: datVe.trang_thai,
        trang_thai_thanh_toan: thanhToan?.trang_thai
      });
    } else if (datVe.trang_thai === 'HUY' || thanhToan?.trang_thai === 'THAT_BAI') {
      return res.status(400).json({ 
        message: 'Thanh toán thất bại!',
        success: false,
        id_dat_ve,
        vnp_ResponseCode: vnp_ResponseCode || '99',
        trang_thai_ve: datVe.trang_thai,
        trang_thai_thanh_toan: thanhToan?.trang_thai
      });
    } else {
      return res.status(200).json({ 
        message: 'Đang chờ thanh toán',
        success: false,
        id_dat_ve,
        trang_thai_ve: datVe.trang_thai,
        trang_thai_thanh_toan: thanhToan?.trang_thai || 'DANG_XU_LY'
      });
    }
  } catch (err) {
    console.error('Error in checkPaymentStatus:', err);
    return res.status(500).json({ message: err.message });
  }
};
