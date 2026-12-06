import {type Request, type Response, type NextFunction } from "express";
import mongoose from "mongoose";
import productModel from "../model/product/ProductModel";
import cartModel from "../model/cart/CartModel";

class CartController{
    async addToCart(req:Request,res:Response,next:NextFunction){
        try{
            const userId=req.loggedInUser?._id;
            const productId=Array.isArray(req.params.productId)?req.params.productId[0]:req.params.productId;
            const quantity=req.body.quantity===undefined ? 1 : Number(req.body.quantity);

            if(!mongoose.isValidObjectId(productId))
            {
                throw{code :400, message:"Invalid product ID"};
            }
            if(!Number.isInteger(quantity) || quantity<1){
                throw{ code:400,message:"Invalid product quantity"};
            }
            const product=await productModel.findOne({
                _id:productId,
                status:"active"
            });
            if(!product){
                throw{code:404,message:"Product not found or unavailable"};
            }
            let cart=await cartModel.findOne({
                user:userId
            });
            if(!cart){
                cart=new cartModel({
                    user:userId,
                    items:[{product:productId,quantity}],
                });
            }else{
                const existingItem=cart.items.find(
                    (item)=>item.product.toString()===productId
                );
                if(existingItem){
                    existingItem.quantity +=quantity;
                }else{
                    cart.items.push({
                        product:new mongoose.Types.ObjectId(productId),
                        quantity,
                    });
                }
            }
            await cart.save();
            const updateCart=await cartModel.findById(cart._id).populate("items.product");
            res.status(200).json({
                data:updateCart,
                message:"Product added to cart sucessfully",
                meta:null,
            })

        }catch(exception){
            next(exception);
        }
    }
    async getCart(req:Request,res:Response,next:NextFunction){
        try {
            const userId=req.loggedInUser?._id;
            let cart=await cartModel.findOne({
                user:userId
            }).populate("items.product");

            if(!cart){
                cart=await cartModel.create({
                    user:userId,
                    items:[],
                });
            }
            res.status(200).json({
                data:cart,
                message:"cart fetch sucessfully",
                meta:null,
            })
        } catch (exception) {
            next(exception);
            
        }
    }
    async updateCartQuantity(req:Request,res:Response,next:NextFunction){
        try{
            const userId=req.loggedInUser?._id;
            const {productId}=req.params;
            const {quantity}=req.body;

            if(!mongoose.isValidObjectId(productId)){
                throw{code:400, message:"Invalid product Id"};
            }
            if(!Number.isInteger(quantity)||quantity<1){
                throw{code:400,message:"Invalid product quantity"};
            }
            const cart=await cartModel.findOne({user:userId});
            if(!cart) throw{code:404, message:"Cart not found"};
            const item=cart.items.find(
                (item)=>item.product.toString()===productId
            );
            if(!item) throw{code:404,message:"Product not found"};
            item.quantity=quantity;

            await cart.save();

            const updatedCart=await cartModel.findById(cart._id).populate("items.product");
            res.status(200).json({
                data:updatedCart,
                message:"cart Quantity updated sucessfully",
                meta:null,
            });

        }catch(exception){
            next(exception);
        }
    }
    async removeFromCart(req:Request,res:Response,next:NextFunction){
        try {
            const userId=req.loggedInUser?._id;
            const productId=Array.isArray(req.params.productId)?req.params.productId[0]:req.params.productId;
            if(!mongoose.isValidObjectId(productId)) throw{code:400,message:"Invalid product ID"};
            const cart = await cartModel.findOne({user:userId});
            if(!cart) throw{code:404,message:"cart not found"};

            const itemIndex=cart.items.findIndex(
                (item)=>item.product.toString()===productId
            );
            if(itemIndex === -1) throw{code:404,message:"Product not found in cart"};
            cart.items.splice(itemIndex,1);

            await cart.save();
            const updateCart=await cartModel.findById(cart._id).populate("items.product");
            res.status(200).json({
                data:updateCart,
                message:"Proudct removed from the cart sucessfully",
                meta:null
            })

            
        } catch (exception) {
            next(exception);
        }
    }
    async clearCart(req:Request,res:Response,next:NextFunction){
        try {
            const userId=req.loggedInUser?._id;
            const cart=await cartModel.findOne({user:userId});
            if(!cart) throw{code:404,message:"Cart not found"};
            cart.items.splice(0,cart.items.length);
            await cart.save();
            res.status(200).json({
                data:cart,
                message:"Cart cleared Sucessfully",
                meta:null,
            })
        } catch (exception) {
            next(exception);
        }
    }
}
export default CartController;