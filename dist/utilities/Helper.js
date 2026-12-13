"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyEsewaResponseSignature = exports.generateEsewaSignature = exports.generateOtp = exports.ImageMap = void 0;
const crypto_1 = __importDefault(require("crypto"));
const AppConfig_1 = require("../config/AppConfig");
const node_path_1 = __importDefault(require("node:path"));
const ImageMap = (image, req, dir = "/") => {
    //ensure that dir starts and ends with single slash(eg:/user/)
    let cleanDir = dir.startsWith("/") ? dir : `/${dir}`;
    if (!cleanDir.endsWith("/")) {
        cleanDir = `${cleanDir}/`;
    }
    return {
        url: `${AppConfig_1.AppConfig.getImageUrl(req)}${cleanDir}${image.filename}`,
        path: node_path_1.default.resolve(image.destination, image.filename),
        filename: image.filename,
        type: image.mimetype,
        size: image.size,
    };
};
exports.ImageMap = ImageMap;
const generateOtp = (len = 6) => {
    const maxLimit = Math.pow(10, len);
    let otp = crypto_1.default.randomInt(0, maxLimit).toString().padStart(len, "0");
    return otp;
};
exports.generateOtp = generateOtp;
const generateEsewaSignature = (totalAmount, transactionUuid) => {
    const { productCode, secretKey } = AppConfig_1.AppConfig.esewa;
    if (!productCode || !secretKey)
        throw new Error("Esewa Configuration is missing");
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    return crypto_1.default
        .createHmac("sha256", secretKey)
        .update(message)
        .digest("base64");
};
exports.generateEsewaSignature = generateEsewaSignature;
const verifyEsewaResponseSignature = (responseData) => {
    const secretKey = AppConfig_1.AppConfig.esewa.secretKey;
    if (!secretKey)
        throw new Error("eSewa secret key is missing");
    const signedFieldNames = responseData.signed_field_names;
    const receivedSignature = responseData.signature;
    if (typeof signedFieldNames !== "string" ||
        typeof receivedSignature !== "string")
        return false;
    const fields = signedFieldNames.split(",");
    const requiredFields = [
        "transaction_code",
        "status",
        "total_amount",
        "transaction_uuid",
        "product_code",
    ];
    if (!requiredFields.every((field) => fields.includes(field)))
        return false;
    if (new Set(fields).size !== fields.length)
        return false;
    const message = fields.map((field) => {
        if (!(field in responseData))
            return null;
        return `${field}=${String(responseData[field])}`;
    });
    if (message.some((field) => field === null))
        return false;
    const expectedSignature = crypto_1.default
        .createHmac("sha256", secretKey)
        .update(message.join(","))
        .digest();
    const receivedBuffer = Buffer.from(receivedSignature, "base64");
    if (expectedSignature.length !== receivedBuffer.length) {
        return false;
    }
    return crypto_1.default.timingSafeEqual(expectedSignature, receivedBuffer);
};
exports.verifyEsewaResponseSignature = verifyEsewaResponseSignature;
//# sourceMappingURL=Helper.js.map