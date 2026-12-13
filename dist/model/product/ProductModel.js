"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema_1 = require("../../common/Schema");
const productSchema = new mongoose_1.default.Schema({
    name: {
        type: String,
        min: 3,
        max: 160,
        required: true,
    },
    slug: {
        type: String,
        requried: true,
        unique: true,
    },
    category: {
        type: String,
        required: true,
    },
    categoryId: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "Category",
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    images: [Schema_1.ImageSchema],
    //price should be always kept in paisa format
    price: {
        type: Number,
        required: true,
    },
    discount: {
        type: Number,
        default: 0,
    },
    afterDiscount: {
        type: Number,
        required: true,
    },
    brand: {
        type: String,
    },
    seller: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "User",
        required: true,
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "inactive",
    },
    createdBy: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "User",
        required: true,
    },
    updateBy: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "User",
        required: false,
    },
}, {
    timestamps: true,
});
const productModel = mongoose_1.default.model("Product", productSchema);
exports.default = productModel;
//# sourceMappingURL=ProductModel.js.map