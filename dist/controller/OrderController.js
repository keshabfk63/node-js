"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const CartModel_1 = __importDefault(require("../model/cart/CartModel"));
const OrderModel_1 = __importDefault(require("../model/order/OrderModel"));
const node_crypto_1 = require("node:crypto");
const Helper_1 = require("../utilities/Helper");
const AppConfig_1 = require("../config/AppConfig");
class OrderController {
    async createOrder(req, res, next) {
        try {
            const userId = req.loggedInUser?._id;
            const { name, email, phone, address, city, district, paymentMethod } = req.body;
            const cart = await CartModel_1.default
                .findOne({
                user: userId,
            })
                .populate("items.product");
            if (!cart || cart.items.length === 0) {
                throw { code: 400, message: "Your cart is empty" };
            }
            const cartItems = cart.items;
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
            const transaction_Uuid = paymentMethod === "esewa" ? (0, node_crypto_1.randomUUID)() : null;
            const order = await OrderModel_1.default.create({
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
                paymentDetails: {
                    transactionUuid: transaction_Uuid,
                    transactionCode: null,
                    referenceId: null,
                },
            });
            if (paymentMethod === "cod") {
                cart.items.splice(0, cart.items.length);
                await cart.save();
                return res.status(201).json({
                    data: order,
                    message: "order created sucessfully",
                    meta: null,
                });
            }
            const amount = (subTotal / 100).toFixed(2);
            const taxAmount = "0";
            const serviceCharge = "0";
            const deliveryAmount = (deliveryCharge / 100).toFixed(2);
            const totalAmountInRupees = (totalAmount / 100).toFixed(2);
            const signedFieldNames = "total_amount,transaction_uuid,product_code";
            const signature = (0, Helper_1.generateEsewaSignature)(totalAmountInRupees, transaction_Uuid);
            const paymentData = {
                amount,
                tax_amount: taxAmount,
                total_amount: totalAmountInRupees,
                transaction_uuid: transaction_Uuid,
                product_code: AppConfig_1.AppConfig.esewa.productCode,
                product_service_charge: serviceCharge,
                product_delivery_charge: deliveryAmount,
                success_url: `${AppConfig_1.AppConfig.frontendUrl}/payment/esewa/success`,
                failure_url: `${AppConfig_1.AppConfig.frontendUrl}/payment/esewa/failure`,
                signed_field_names: signedFieldNames,
                signature,
            };
            return res.status(201).json({
                data: {
                    order,
                    payment: {
                        gatewayUrl: AppConfig_1.AppConfig.esewa.gatewayUrl,
                        formData: paymentData,
                    },
                },
                message: "Order created proceed to eSewa payment.",
                meta: null,
            });
        }
        catch (excpetion) {
            next(excpetion);
        }
    }
    async getMyorder(req, res, next) {
        try {
            const userId = req.loggedInUser?._id;
            const getOrder = await OrderModel_1.default
                .find({
                user: userId,
            })
                .sort({ createdAt: -1 });
            res.status(200).json({
                data: getOrder,
                message: "Order fetched sucessfully",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async getOrderById(req, res, next) {
        try {
            const userId = req.loggedInUser?._id;
            const orderID = req.params.orderId;
            const order = await OrderModel_1.default.findOne({
                user: userId,
                _id: orderID,
            });
            if (!order)
                throw { code: 404, message: "Order not found" };
            res.status(200).json({
                data: order,
                message: "order fetched sucessfully",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async cancelOrder(req, res, next) {
        try {
            const userId = req.loggedInUser?._id;
            const { orderId } = req.params;
            const order = await OrderModel_1.default.findOne({
                user: userId,
                _id: orderId,
            });
            if (!order)
                throw { code: 404, message: "Order not found" };
            if (order.orderStatus !== "pending")
                throw { code: 400, message: "Only pending orders can be cancelled" };
            order.orderStatus = "cancelled";
            await order.save();
            res.status(200).json({
                data: order,
                message: "Order cancelled sucessfully",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async verifyOrder(req, res, next) {
        try {
            const { data } = req.body;
            if (!data || typeof data !== "string")
                throw {
                    code: 400,
                    message: "eSewa payment data is missing",
                };
            // 1. Decode eSewa Base64 response
            let callbackData;
            try {
                callbackData = JSON.parse(Buffer.from(data, "base64").toString("utf8"));
            }
            catch {
                throw {
                    code: 400,
                    message: "Invalid eSewa response data",
                };
            }
            // 2. Verify response signature
            const isValidSignature = (0, Helper_1.verifyEsewaResponseSignature)(callbackData);
            if (!isValidSignature)
                throw {
                    code: 400,
                    message: "Invalid eSewa payment signature",
                };
            // 3. Check callback status
            if (callbackData.status !== "COMPLETE")
                throw {
                    code: 400,
                    message: "eSewa payment is not completed",
                };
            // 4. Check product code
            if (callbackData.product_code !== AppConfig_1.AppConfig.esewa.productCode)
                throw {
                    code: 400,
                    message: "Invalid eSewa product code",
                };
            const transactionUuid = String(callbackData.transaction_uuid);
            // 5. Find order using transaction UUID
            const order = await OrderModel_1.default.findOne({
                "paymentDetails.transactionUuid": transactionUuid,
                paymentMethod: "esewa",
            });
            if (!order)
                throw {
                    code: 404,
                    message: "Order not found for this transaction",
                };
            // 6. Compare callback amount with order amount
            const expectedAmount = order.totalAmount / 100;
            const callbackAmount = Number(String(callbackData.total_amount).replace(/,/g, ""));
            if (!Number.isFinite(callbackAmount) ||
                Math.abs(callbackAmount - expectedAmount) > 0.001)
                throw {
                    code: 400,
                    message: "Payment amount does not match the order",
                };
            // 7. Prevent duplicate payment processing
            if (order.paymentStatus === "paid") {
                return res.status(200).json({
                    data: order,
                    message: "Payment already verified",
                    meta: null,
                });
            }
            if (order.orderStatus === "cancelled") {
                throw {
                    code: 400,
                    message: "This order has been cancelled",
                };
            }
            // 8. Check eSewa configuration
            if (!AppConfig_1.AppConfig.esewa.statusCheckUrl) {
                throw new Error("eSewa status check URL is missing");
            }
            // 9. Verify transaction directly with eSewa
            const statusUrl = new URL(AppConfig_1.AppConfig.esewa.statusCheckUrl);
            statusUrl.searchParams.set("product_code", String(AppConfig_1.AppConfig.esewa.productCode));
            statusUrl.searchParams.set("total_amount", expectedAmount.toFixed(2));
            statusUrl.searchParams.set("transaction_uuid", transactionUuid);
            const statusResponse = await fetch(statusUrl.toString());
            if (!statusResponse.ok) {
                throw {
                    code: 502,
                    message: "Unable to verify payment with eSewa",
                };
            }
            const verification = (await statusResponse.json());
            // 10. Confirm eSewa's actual transaction status
            const verifiedAmount = Number(String(verification.total_amount).replace(/,/g, ""));
            if (verification.status !== "COMPLETE" ||
                verification.product_code !== AppConfig_1.AppConfig.esewa.productCode ||
                verification.transaction_uuid !== transactionUuid ||
                !Number.isFinite(verifiedAmount) ||
                Math.abs(verifiedAmount - expectedAmount) > 0.001) {
                throw {
                    code: 400,
                    message: "eSewa could not confirm this payment",
                };
            }
            // 11. Update order payment details
            order.paymentStatus = "paid";
            if (!order.paymentDetails) {
                order.paymentDetails = {
                    transactionUuid,
                    transactionCode: null,
                    referenceId: null,
                };
            }
            order.paymentDetails.transactionCode = String(callbackData.transaction_code);
            order.paymentDetails.referenceId = verification.ref_id
                ? String(verification.ref_id)
                : null;
            await order.save();
            // 12. Remove purchased products from customer's cart
            const cart = await CartModel_1.default.findOne({
                user: order.user,
            });
            if (cart) {
                const purchasedProductIds = new Set(order.items.map((item) => String(item.product)));
                for (let i = cart.items.length - 1; i >= 0; i--) {
                    if (purchasedProductIds.has(String(cart.items[i].product))) {
                        cart.items.splice(i, 1);
                    }
                }
                await cart.save();
            }
            return res.status(200).json({
                data: order,
                message: "eSewa payment verified successfully",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
}
exports.default = OrderController;
//# sourceMappingURL=OrderController.js.map