import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

//đọc file env
dotenv.config();

//create token 
export const createToken = (data) => {
  return jwt.sign({payload:data},process.env.ACCESS_TOKEN_KEY,{
   algorithm: "HS256",
   expiresIn: "10m"
  })
}
//verify token 
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.ACCESS_TOKEN_KEY);
  } catch (error) {
    return null;
  }
};

export const middlewareToken = (req, res, next) => {
  const {token} = req.headers;
  if (!token) {
    return res.status(401).json({ message: "Token missing" });
  }
  let decoded= verifyToken(token);
  if (decoded) {
    req.user = { id_user: decoded.payload?.id_user };
    next();
  }
  else {
    return res.status(401).json({ message: "Unauthorized token" });
  }
};