import  { type Request,type Response, type NextFunction } from "express";
import mongoose from "mongoose";
import wishlistModel from "../model/wishlist/WishlistModel";
import productModel from "../model/product/ProductModel";
console.log(wishlistModel.modelName);
class WishlistController{

    async addToWishlist(req:Request,res:Response,next:NextFunction){
        try {
            const {productId}=req.params;
            if(!mongoose.isValidObjectId(productId)){
                throw{ code:400,message:"Invalid product ID"};}

            const userId=req.loggedInUser?._id;
            const product=await productModel.findOne({
                _id:productId,
                status:"active",
            });
            if(!product){
                throw{code:404,message:"product not found"};
            }
            const wishlist=await wishlistModel.findOneAndUpdate({
                user:userId
            },
                {
                    $addToSet:{products:productId},
                    $setOnInsert:{user:userId},
                },
                {
                    returnDocument:"after",
                    upsert:true,
                }

            ).populate(
                "products",
                "name slug images price discount afterDiscount brand category"
            );
            res.status(200).json({
                data:wishlist,
                message:"Product added to the wishlist sucessfully",
                meta:null,
            });

            

        } catch (exception) {
            next(exception);
            
        }
    }
    async getWishlist(req:Request,res:Response,next:NextFunction){
        try {
            const userId=req.loggedInUser?._id;
            const wishlist=await wishlistModel.findOne({
                user:userId,
            }).populate(
                "products","name slug images price discount afterDiscount brand category"
            );
            res.status(200).json({
                data:wishlist?.products??[],
                message:"wishlist retrived sucessfully",
                meta:null
            })
        } catch (exception) {
            next(exception);
        }
    }
    async removeFromWishlist(req:Request,res:Response,next:NextFunction){
        try {
            const productId=req.params.productId as string;
            if(!mongoose.isValidObjectId(productId)){
                throw{code:400,message:"Invalid product ID"};
            }
            const userId=req.loggedInUser?._id;
            if(!userId){
                throw{code:401,message:"Unauthorized"};
            }
            const wishlist=await wishlistModel.findOneAndUpdate({
                user:userId,
                products:productId,
            },{
                $pull:{products:productId},
            },{
                returnDocument:"after"
            });
            if(!wishlist){
                throw{code:404,message:"product  not found in wishlist" };
            }
            res.status(200).json({
                data:wishlist,
                message:"Product removed from the wishlist",
                meta:null,
            });
        } catch (exception) {
            next(exception);
        }
    }
}
export default WishlistController;