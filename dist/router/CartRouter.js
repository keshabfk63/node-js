"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthMiddleware_1 = __importDefault(require("../middleware/AuthMiddleware"));
const CartController_1 = __importDefault(require("../controller/CartController"));
const cartRouter = (0, express_1.Router)();
const cartCtrl = new CartController_1.default();
cartRouter.post("/add/:productId", (0, AuthMiddleware_1.default)(), cartCtrl.addToCart);
cartRouter.get("/", (0, AuthMiddleware_1.default)(), cartCtrl.getCart);
cartRouter.patch("/update/:productId", (0, AuthMiddleware_1.default)(), cartCtrl.updateCartQuantity);
cartRouter.delete("/remove/:productId", (0, AuthMiddleware_1.default)(), cartCtrl.removeFromCart);
cartRouter.delete("/clear", (0, AuthMiddleware_1.default)(), cartCtrl.clearCart);
exports.default = cartRouter;
//# sourceMappingURL=CartRouter.js.map