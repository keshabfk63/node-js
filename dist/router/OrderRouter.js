"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthMiddleware_1 = __importDefault(require("../middleware/AuthMiddleware"));
const BodyValidationMiddleware_1 = __importDefault(require("../middleware/BodyValidationMiddleware"));
const SchemaMiddleware_1 = require("../middleware/SchemaMiddleware");
const OrderController_1 = __importDefault(require("../controller/OrderController"));
const orderCtrl = new OrderController_1.default();
const orderRouter = (0, express_1.Router)();
orderRouter.post("/create", (0, AuthMiddleware_1.default)(), (0, BodyValidationMiddleware_1.default)(SchemaMiddleware_1.orderSchema), orderCtrl.createOrder);
orderRouter.post("/esewa/verify", orderCtrl.verifyOrder);
orderRouter.get("/my-orders", (0, AuthMiddleware_1.default)(), orderCtrl.getMyorder);
orderRouter.get("/:orderId", (0, AuthMiddleware_1.default)(), orderCtrl.getOrderById);
orderRouter.patch("/cancel/:orderId", (0, AuthMiddleware_1.default)(), orderCtrl.cancelOrder);
exports.default = orderRouter;
//# sourceMappingURL=OrderRouter.js.map