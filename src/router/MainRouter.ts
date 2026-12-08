import { Router } from "express";
import userRouter from "./UserRouter";
import productRouter from "./ProductRouter";
import categoryRouter from "./CategoryRouter";
import wishlistRouter from "./WishlistRouter";
import cartRouter from "./CartRouter";
import orderRouter from "./OrderRouter";

const mainRouter = Router();
mainRouter.use("/user", userRouter);
mainRouter.use("/product", productRouter);
mainRouter.use("/category", categoryRouter);
mainRouter.use("/wishlist", wishlistRouter);
mainRouter.use("/cart", cartRouter);
mainRouter.use("/order", orderRouter);
export default mainRouter;
