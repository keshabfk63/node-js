"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthMiddleware_1 = __importDefault(require("../middleware/AuthMiddleware"));
const UploadMiddleware_1 = __importDefault(require("../middleware/UploadMiddleware"));
const ProductController_1 = __importDefault(require("../controller/ProductController"));
const productRouter = (0, express_1.Router)();
const productCtrl = new ProductController_1.default();
productRouter.get("/all-products", productCtrl.homeListAllProduct);
productRouter.get("/:slug/detail", productCtrl.getProuductBySlug);
productRouter.get("/:productId", (0, AuthMiddleware_1.default)(), productCtrl.getProductDetail);
productRouter.post("/addProduct", (0, AuthMiddleware_1.default)(), (0, UploadMiddleware_1.default)("products").array("images"), productCtrl.addProduct);
productRouter.get("/", (0, AuthMiddleware_1.default)(), productCtrl.listAllProducts);
productRouter.put("/:productId", (0, AuthMiddleware_1.default)(), (0, UploadMiddleware_1.default)("products").array("images"), productCtrl.updateProductById);
productRouter.delete("/:productId", (0, AuthMiddleware_1.default)(), productCtrl.deleteProductById);
exports.default = productRouter;
//# sourceMappingURL=ProductRouter.js.map