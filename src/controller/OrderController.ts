import { type Request, type Response, type NextFunction } from "express";
import cartModel from "../model/cart/CartModel";
import orderModel from "../model/order/OrderModel";

class OrderController {
  async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.loggedInUser?._id;
      const { name, email, phone, address, city, district, paymentMethod } =
        req.body;
      const cart = await cartModel
        .findOne({
          user: userId,
        })
        .populate("items.product");
      if (!cart || cart.items.length === 0) {
        throw { code: 400, message: "Your cart is empty" };
      }
      const cartItems = cart.items as unknown as {
        product: any;
        quantity: number;
      }[];
      const orderItem = [];
      let subTotal = 0;
      for (const i of cartItems) {
        const product = i.product;
        if (!product || product.status !== "active") {
          throw {
            code: 400,
            message: "One or more products in your cart are unavailable",
          };
        }
        if (!Number.isInteger(i.quantity) || i.quantity < 1) {
          throw { code: 400, message: "Invalid product quantity" };
        }
        const price = product.price;
        const afterDiscount = product.afterDiscount;
        const itemTotal = afterDiscount * i.quantity;
        subTotal += itemTotal;
        orderItem.push({
          product: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images?.[0]?.url || product.images?.[0]?.path,
          price,
          discount: product.discount,
          afterDiscount,
          quantity: i.quantity,
          total: itemTotal,
        });
      }
      const deliveryCharge = 50000;
      const totalAmount = subTotal + deliveryCharge;

      const order = await orderModel.create({
        user: userId,
        customer: {
          name,
          email,
          phone,
        },
        items: orderItem,
        deliveryAddress: {
          street: address,
          city,
          district,
        },
        subtotal: subTotal,
        deliveryCharge,
        totalAmount,
        paymentMethod,
        paymentStatus: "pending",
        orderStatus: "pending",
      });
      if (paymentMethod === "cod") {
        cart.items.splice(0, cart.items.length);
        await cart.save();
      }
      res.status(200).json({
        data: order,
        message: "order created sucessfully",
        meta: null,
      });
    } catch (excpetion) {
      next(excpetion);
    }
  }
  async getMyorder(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.loggedInUser?._id;
      const getOrder = await orderModel
        .find({
          user: userId,
        })
        .sort({ createdAt: -1 });
      res.status(200).json({
        data: getOrder,
        message: "Order fetched sucessfully",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  }
  async getOrderById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.loggedInUser?._id;
      const orderID = req.params.orderId;
      const order = await orderModel.findOne({
        user: userId,
        _id: orderID,
      });
      if (!order) throw { code: 404, message: "Order not found" };
      res.status(200).json({
        data: order,
        message: "order fetched sucessfully",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  }
  async cancelOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.loggedInUser?._id;
      const { orderId } = req.params;
      const order = await orderModel.findOne({
        user: userId,
        _id: orderId,
      });
      if (!order) throw { code: 404, message: "Order not found" };
      if (order.orderStatus !== "pending")
        throw { code: 400, message: "Only pending orders can be cancelled" };
      order.orderStatus = "cancelled";
      await order.save();
      res.status(200).json({
        data: order,
        message: "Order cancelled sucessfully",
        meta: null,
      });
    } catch (exception) {
      next(exception);
    }
  }
}
export default OrderController;
