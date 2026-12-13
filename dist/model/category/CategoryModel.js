"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema_1 = require("../../common/Schema");
const categorySchema = new mongoose_1.default.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        min: 3,
        max: 160,
    },
    slug: {
        type: String,
        required: true,
        unique: true,
    },
    category: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "Category",
        required: false,
    },
    description: {
        type: String,
        required: true,
    },
    // seller: {
    //   type: mongoose.Types.ObjectId,
    //   ref: "User",
    //   required: true,
    // },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "inactive",
    },
    image: Schema_1.ImageSchema,
    createdBy: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "User",
        required: true,
    },
    updatedBy: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "User",
        required: false,
    },
}, { timestamps: true });
const categoryModel = mongoose_1.default.model("Category", categorySchema);
exports.default = categoryModel;
//# sourceMappingURL=CategoryModel.js.map