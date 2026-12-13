"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Helper_1 = require("../utilities/Helper");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const UserModel_1 = __importDefault(require("../model/user/UserModel"));
const EmailService_1 = __importDefault(require("../services/EmailService"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const AppConfig_1 = require("../config/AppConfig");
const SessionModel_1 = __importDefault(require("../model/session/SessionModel"));
class AuthController {
    async register(req, res, next) {
        try {
            const data = { ...req.body };
            if (req.file) {
                data.img = (0, Helper_1.ImageMap)(req.file, req, "/userImages");
            }
            data.role = data.role || "customer";
            data.password = bcryptjs_1.default.hashSync(data.password, 12);
            //activation process
            data.status = "inactive";
            data.activated = false;
            data.otp = (0, Helper_1.generateOtp)();
            const userData = new UserModel_1.default(data);
            await userData.save();
            //smtp feature
            const emailService = new EmailService_1.default();
            await emailService.sendEmail({
                to: userData.email,
                subject: "Activate your account!!!",
                message: `<h1>Welcome!</h1><p>your account activation code is :<strong>${userData.otp}</strong></p>`,
            });
            res.status(200).json({
                data: null,
                message: "User Register sucessfully",
                meta: null,
            });
        }
        catch (e) {
            next(e);
        }
    }
    async otpVerifyRegister(req, res, next) {
        try {
            const { email, otp } = req.body;
            const userDetail = await UserModel_1.default.findOne({
                email: email,
            });
            if (!userDetail) {
                throw { code: 422, message: "user not found" };
            }
            if (userDetail.otp !== otp) {
                throw {
                    code: 400,
                    message: "Otp not verified",
                    details: { otp: "otp does not match" },
                };
            }
            if (userDetail.activated === true) {
                throw { code: 422, message: "user already activated" };
            }
            ((userDetail.otp = null),
                (userDetail.status = "active"),
                (userDetail.activated = true));
            await userDetail.save();
            res.status(200).json({
                data: null,
                message: "User Activated",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const userDetail = await UserModel_1.default.findOne({ email });
            if (!userDetail) {
                throw { code: 422, message: "user does not exist" };
            }
            if (userDetail.status === "inactive" || userDetail.activated === false) {
                throw { code: 422, message: "your account is not activated" };
            }
            if (!bcryptjs_1.default.compareSync(password, userDetail.password)) {
                throw { code: 422, message: "credentails does not match" };
            }
            const accessLogin = jsonwebtoken_1.default.sign({ sub: userDetail.id }, AppConfig_1.AppConfig.jwtSecret, { expiresIn: "8h" });
            const session = new SessionModel_1.default({
                userId: userDetail.id,
                token: {
                    accessToken: accessLogin,
                },
                status: "active",
                data: JSON.stringify({ device: "web" }),
            });
            await session.save();
            res.cookie("userLoginCookie", session._id, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 8 * 60 * 60 * 1000,
            });
            res.status(200).json({
                data: {
                    sessionId: session._id,
                    _id: userDetail.id,
                    name: userDetail.name,
                    email: userDetail.email,
                    role: userDetail.role,
                    status: userDetail.status,
                },
                message: "login sucess",
                meta: "null",
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async getUserProfile(req, res, next) {
        try {
            res.json({
                data: req.loggedInUser,
                message: "your account details",
                meta: null
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async logOut(req, res, next) {
        try {
            const sessionId = req.cookies.userLoginCookie;
            if (sessionId) {
                await SessionModel_1.default.findByIdAndUpdate(sessionId, { status: "inactive" });
            }
            res.clearCookie("userLoginCookie");
            res.status(200).json({
                data: null,
                message: "Logged out sucessfull",
                meta: null
            });
        }
        catch (exception) {
            next(exception);
        }
    }
}
exports.default = AuthController;
//# sourceMappingURL=AuthController.js.map