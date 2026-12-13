"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const node_fs_1 = __importDefault(require("node:fs"));
const uploader = (dir = "/") => {
    const cleanDir = dir.startsWith("/") ? dir : `/${dir}`;
    const myStorage = multer_1.default.diskStorage({
        destination(_, __, callback) {
            const uploadDir = "./public/uploads" + cleanDir;
            if (!node_fs_1.default.existsSync(uploadDir)) {
                node_fs_1.default.mkdirSync(uploadDir, { recursive: true });
            }
            callback(null, uploadDir);
        },
        filename(_, file, callback) {
            const filename = Date.now() + "-" + file.originalname;
            callback(null, filename);
        },
    });
    return (0, multer_1.default)({
        storage: myStorage,
        fileFilter(_, file, callback) {
            const ext = file.originalname.split(".").pop();
            const allowedExt = ["jpg", "jpeg", "png", "webp", "gif", "svg", "bmp"];
            if (allowedExt.includes(ext?.toLowerCase())) {
                callback(null, true);
            }
            else {
                callback(new Error("File format not supported"));
            }
        },
        limits: {
            fileSize: 3000000,
        },
    });
};
exports.default = uploader;
//# sourceMappingURL=UploadMiddleware.js.map