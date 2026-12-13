"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const UserRouter_1 = __importDefault(require("./UserRouter"));
const ProductRouter_1 = __importDefault(require("./ProductRouter"));
const CategoryRouter_1 = __importDefault(require("./CategoryRouter"));
const WishlistRouter_1 = __importDefault(require("./WishlistRouter"));
const CartRouter_1 = __importDefault(require("./CartRouter"));
const OrderRouter_1 = __importDefault(require("./OrderRouter"));
const mainRouter = (0, express_1.Router)();
mainRouter.use("/user", UserRouter_1.default);
mainRouter.use("/product", ProductRouter_1.default);
mainRouter.use("/category", CategoryRouter_1.default);
mainRouter.use("/wishlist", WishlistRouter_1.default);
mainRouter.use("/cart", CartRouter_1.default);
mainRouter.use("/order", OrderRouter_1.default);
exports.default = mainRouter;
//# sourceMappingURL=MainRouter.js.map