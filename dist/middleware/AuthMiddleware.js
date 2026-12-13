"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const SessionModel_1 = __importDefault(require("../model/session/SessionModel"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const AppConfig_1 = require("../config/AppConfig");
const UserModel_1 = __importDefault(require("../model/user/UserModel"));
const auth = () => {
    return async (req, res, next) => {
        try {
            const sessionId = req.cookies.userLoginCookie;
            const sessionData = await SessionModel_1.default
                .findOne({
                _id: sessionId,
                status: "active",
            })
                .populate("userId", [
                "_id",
                "name",
                "email",
                "role",
                "phone",
                "address",
            ]);
            if (!sessionData) {
                throw { code: 401, message: "session not found" };
            }
            const accessToken = sessionData.token?.accessToken;
            if (!accessToken) {
                throw { code: 401, message: "Access token not found" };
            }
            const verify = jsonwebtoken_1.default.verify(accessToken, AppConfig_1.AppConfig.jwtSecret);
            const userDetail = await UserModel_1.default.findOne({
                _id: verify.sub,
            }, { __v: 0, otp: 0, password: 0 }).lean();
            if (!userDetail) {
                res.clearCookie("userLoginCookie");
                throw { code: 401, message: "user not found" };
            }
            req.loggedInUser = userDetail;
            next();
        }
        catch (exception) {
            res.clearCookie("userLoginCookie");
            next(exception);
        }
    };
};
exports.default = auth;
//# sourceMappingURL=AuthMiddleware.js.map