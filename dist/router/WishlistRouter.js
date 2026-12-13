"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthMiddleware_1 = __importDefault(require("../middleware/AuthMiddleware"));
const WishlistController_1 = __importDefault(require("../controller/WishlistController"));
const wishlistCtrl = new WishlistController_1.default();
const wishlistRouter = (0, express_1.Router)();
wishlistRouter.post("/add/:productId", (0, AuthMiddleware_1.default)(), wishlistCtrl.addToWishlist);
wishlistRouter.get("/", (0, AuthMiddleware_1.default)(), wishlistCtrl.getWishlist);
wishlistRouter.delete("/remove/:productId", (0, AuthMiddleware_1.default)(), wishlistCtrl.removeFromWishlist);
exports.default = wishlistRouter;
//# sourceMappingURL=WishlistRouter.js.map