import { Router } from "express";
import auth from "../middleware/AuthMiddleware";
import bodyValidator from "../middleware/BodyValidationMiddleware";
import { orderSchema } from "../middleware/SchemaMiddleware";
import OrderController from "../controller/OrderController";

const orderCtrl = new OrderController();
const orderRouter = Router();
orderRouter.post(
  "/create",
  auth(),
  bodyValidator(orderSchema),
  orderCtrl.createOrder,
);
orderRouter.post("/esewa/verify", orderCtrl.verifyOrder);

orderRouter.get("/my-orders", auth(), orderCtrl.getMyorder);

orderRouter.get("/:orderId", auth(), orderCtrl.getOrderById);
orderRouter.patch("/cancel/:orderId", auth(), orderCtrl.cancelOrder);
export default orderRouter;
