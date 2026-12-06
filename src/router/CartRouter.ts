import { Router } from "express";
import auth from "../middleware/AuthMiddleware";
import CartController from "../controller/CartController";

const cartRouter=Router();
const cartCtrl=new CartController();
cartRouter.post("/add/:productId",auth(),cartCtrl.addToCart);
cartRouter.get("/",auth(),cartCtrl.getCart);
cartRouter.patch("/update/:productId",auth(),cartCtrl.updateCartQuantity);
cartRouter.delete("/remove/:productId",auth(),cartCtrl.removeFromCart);
cartRouter.delete("/clear",auth(),cartCtrl.clearCart);

export default cartRouter;