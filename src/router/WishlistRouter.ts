import { Router } from "express";
import auth from "../middleware/AuthMiddleware";
import WishlistController from "../controller/WishlistController";

const wishlistCtrl=new WishlistController();
const wishlistRouter=Router();
wishlistRouter.post("/add/:productId",auth(),wishlistCtrl.addToWishlist);
wishlistRouter.get("/",auth(),wishlistCtrl.getWishlist);
wishlistRouter.delete("/remove/:productId",auth(),wishlistCtrl.removeFromWishlist)

export default wishlistRouter;