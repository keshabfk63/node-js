"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthController_1 = __importDefault(require("../controller/AuthController"));
const UploadMiddleware_1 = __importDefault(require("../middleware/UploadMiddleware"));
const BodyValidationMiddleware_1 = __importDefault(require("../middleware/BodyValidationMiddleware"));
const AuthMiddleware_1 = __importDefault(require("../middleware/AuthMiddleware"));
const SchemaMiddleware_1 = require("../middleware/SchemaMiddleware");
const userRouter = (0, express_1.Router)();
const authControl = new AuthController_1.default();
userRouter.post("/register", (0, UploadMiddleware_1.default)("/userImages").single("image"), (0, BodyValidationMiddleware_1.default)(SchemaMiddleware_1.registerSchema), authControl.register);
userRouter.post("/register-otp-verify", (0, BodyValidationMiddleware_1.default)(SchemaMiddleware_1.otpVerify), authControl.otpVerifyRegister);
userRouter.post("/login", (0, BodyValidationMiddleware_1.default)(SchemaMiddleware_1.LoginValidator), authControl.login);
userRouter.get("/profile", (0, AuthMiddleware_1.default)(), authControl.getUserProfile);
userRouter.post("/logout", (0, AuthMiddleware_1.default)(), authControl.logOut);
exports.default = userRouter;
//# sourceMappingURL=UserRouter.js.map