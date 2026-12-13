"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const cartItemsSchema = new mongoose_1.default.Schema({
    product: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
        uniqure: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
}, {
    _id: false,
});
const cartSchema = new mongoose_1.default.Schema({
    user: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    items: [cartItemsSchema],
}, {
    timestamps: true
});
const cartModel = mongoose_1.default.model("Cart", cartSchema);
exports.default = cartModel;
//# sourceMappingURL=CartModel.js.map