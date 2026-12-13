"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema_1 = require("../../common/Schema");
const userSchema = new mongoose_1.default.Schema({
    name: {
        type: String,
        min: 2,
        max: 50,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true,
    },
    role: {
        type: String,
        required: true,
        enum: ["admin", "customer"],
        default: "customer",
    },
    address: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "inactive",
    },
    img: Schema_1.ImageSchema,
    activated: { type: Boolean, default: false },
    otp: String,
    timeExpiry: Date,
}, {
    autoCreate: true,
    autoIndex: true,
    timestamps: true,
});
const userModel = mongoose_1.default.model("User", userSchema);
exports.default = userModel;
//# sourceMappingURL=UserModel.js.map