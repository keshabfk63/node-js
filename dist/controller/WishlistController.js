"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const WishlistModel_1 = __importDefault(require("../model/wishlist/WishlistModel"));
const ProductModel_1 = __importDefault(require("../model/product/ProductModel"));
class WishlistController {
    async addToWishlist(req, res, next) {
        try {
            const { productId } = req.params;
            if (!mongoose_1.default.isValidObjectId(productId)) {
                throw { code: 400, message: "Invalid product ID" };
            }
            const userId = req.loggedInUser?._id;
            const product = await ProductModel_1.default.findOne({
                _id: productId,
                status: "active",
            });
            if (!product) {
                throw { code: 404, message: "product not found" };
            }
            const wishlist = await WishlistModel_1.default.findOneAndUpdate({
                user: userId
            }, {
                $addToSet: { products: productId },
                $setOnInsert: { user: userId },
            }, {
                returnDocument: "after",
                upsert: true,
            }).populate("products", "name slug images price discount afterDiscount brand category");
            res.status(200).json({
                data: wishlist,
                message: "Product added to the wishlist sucessfully",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async getWishlist(req, res, next) {
        try {
            const userId = req.loggedInUser?._id;
            const wishlist = await WishlistModel_1.default.findOne({
                user: userId,
            }).populate("products", "name slug images price discount afterDiscount brand category");
            res.status(200).json({
                data: wishlist?.products ?? [],
                message: "wishlist retrived sucessfully",
                meta: null
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async removeFromWishlist(req, res, next) {
        try {
            const productId = req.params.productId;
            if (!mongoose_1.default.isValidObjectId(productId)) {
                throw { code: 400, message: "Invalid product ID" };
            }
            const userId = req.loggedInUser?._id;
            if (!userId) {
                throw { code: 401, message: "Unauthorized" };
            }
            const wishlist = await WishlistModel_1.default.findOneAndUpdate({
                user: userId,
                products: productId,
            }, {
                $pull: { products: productId },
            }, {
                returnDocument: "after"
            });
            if (!wishlist) {
                throw { code: 404, message: "product  not found in wishlist" };
            }
            res.status(200).json({
                data: wishlist,
                message: "Product removed from the wishlist",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
}
exports.default = WishlistController;
//# sourceMappingURL=WishlistController.js.map