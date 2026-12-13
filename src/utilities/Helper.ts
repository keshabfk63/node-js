import crypto from "crypto";
import { type Request } from "express";
import { AppConfig } from "../config/AppConfig";
import path from "node:path";
export const ImageMap = (
  image: Express.Multer.File,
  req: Request,
  dir = "/",
) => {
  //ensure that dir starts and ends with single slash(eg:/user/)
  let cleanDir = dir.startsWith("/") ? dir : `/${dir}`;
  if (!cleanDir.endsWith("/")) {
    cleanDir = `${cleanDir}/`;
  }
  return {
    url: `${AppConfig.getImageUrl(req)}${cleanDir}${image.filename}`,
    path: path.resolve(image.destination, image.filename),
    filename: image.filename,
    type: image.mimetype,
    size: image.size,
  };
};

export const generateOtp = (len: number = 6): string => {
  const maxLimit = Math.pow(10, len);
  let otp = crypto.randomInt(0, maxLimit).toString().padStart(len, "0");
  return otp;
};
export const generateEsewaSignature = (
  totalAmount: string,
  transactionUuid: string,
): string => {
  const { productCode, secretKey } = AppConfig.esewa;
  if (!productCode || !secretKey)
    throw new Error("Esewa Configuration is missing");
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;

  return crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");
};

export const verifyEsewaResponseSignature = (
  responseData: Record<string, unknown>,
): boolean => {
  const secretKey = AppConfig.esewa.secretKey;
  if (!secretKey) throw new Error("eSewa secret key is missing");
  const signedFieldNames = responseData.signed_field_names;
  const receivedSignature = responseData.signature;
  if (
    typeof signedFieldNames !== "string" ||
    typeof receivedSignature !== "string"
  )
    return false;
  const fields = signedFieldNames.split(",");
  const requiredFields = [
    "transaction_code",
    "status",
    "total_amount",
    "transaction_uuid",
    "product_code",
  ];
  if (!requiredFields.every((field) => fields.includes(field))) return false;
  if (new Set(fields).size !== fields.length) return false;
  const message = fields.map((field) => {
    if (!(field in responseData)) return null;
    return `${field}=${String(responseData[field])}`;
  });
  if (message.some((field) => field === null)) return false;
  const expectedSignature = crypto
    .createHmac("sha256", secretKey)
    .update(message.join(","))
    .digest();
  const receivedBuffer = Buffer.from(receivedSignature, "base64");
  if (expectedSignature.length !== receivedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedSignature, receivedBuffer);
};
