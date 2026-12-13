import { type Request } from "express";
export const AppConfig = {
  getImageUrl: (req: Request) => `${req.protocol}://${req.get("host")}/assets`,
  jwtSecret: process.env.JWT_SECRET,
  esewa: {
    productCode: process.env.ESEWA_PRODUCT_CODE,
    secretKey: process.env.ESEWA_SECRET_KEY,
    gatewayUrl: process.env.ESEWA_GATEWAY_URL,
    statusCheckUrl: process.env.ESEWA_STATUS_CHECK_URL,
  },
  frontendUrl: process.env.FRONTEND_URL,
};

export const dbConfig = {
  mongodb: {
    url: process.env.MONGODB_URL,
    dbName: process.env.DB_NAME,
  },
};

export const smtpConfig = {
  service: process.env.SMTP_SERVICE,
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  user: process.env.SMTP_USER,
  password: process.env.SMTP_PASSWORD,
  address: process.env.SMTP_FROM_ADDRESS,
};
