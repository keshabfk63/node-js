"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const sessionSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Types.ObjectId,
        required: true,
        ref: "User",
    },
    token: {
        accessToken: {
            type: String,
            required: true,
        },
        refreshToken: String,
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
    data: String,
}, {
    autoCreate: true,
    autoIndex: true,
    timestamps: true,
});
const sessionModel = mongoose_1.default.model("session", sessionSchema);
exports.default = sessionModel;
//# sourceMappingURL=SessionModel.js.map