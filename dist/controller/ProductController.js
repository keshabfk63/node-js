"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Product_service_1 = __importDefault(require("../services/Product.service"));
const slugify_1 = __importDefault(require("slugify"));
const Helper_1 = require("../utilities/Helper");
const ProductModel_1 = __importDefault(require("../model/product/ProductModel"));
class ProductController {
    async addProduct(req, res, next) {
        try {
            const data = req.body;
            data.slug = await Product_service_1.default.checkUniqueSlug((0, slugify_1.default)(data.name, {
                lower: true,
                replacement: "-",
                trim: true,
                remove: /[*+~.()'"!:@]/g,
            }));
            //FE if is in Rupees-> store it in paisa
            data.price = data.price * 100;
            data.afterDiscount = data.price - (data.price * data.discount) / 100;
            data.seller = data.seller ?? req.loggedInUser?._id;
            data.status = "active";
            data.createdBy = req.loggedInUser?._id;
            if (req.files) {
                const files = req.files;
                data.images = data.images || [];
                files.map((image) => {
                    data.images.push((0, Helper_1.ImageMap)(image, req, "products"));
                });
            }
            if (!data.category || data.category === "null") {
                data.category = null;
            }
            //data entry
            const product = new ProductModel_1.default(data);
            await product.save();
            res.json({
                data: product,
                message: "product created",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async listAllProducts(req, res, next) {
        try {
            let filter = {};
            //list by seller-only products created by seller
            if (req.loggedInUser?.role === "seller") {
                filter = {
                    seller: req.loggedInUser._id.toString(),
                };
            }
            if (req.query.search) {
                filter = {
                    ...filter,
                    $or: [
                        { category: new RegExp(req.query.search, "i") },
                        { brand: new RegExp(req.query.search, "i") },
                        { name: new RegExp(req.query.search, "i") },
                        { description: new RegExp(req.query.search, "i") },
                    ],
                };
            }
            if (req.query.status) {
                filter = {
                    ...filter,
                    status: req.query.status,
                };
            }
            const page = Number(req.query.page || 1);
            const limit = Number(req.query.limit || 20);
            const skip = (page - 1) * limit;
            const data = await ProductModel_1.default
                .find(filter)
                .populate("categoryId", [
                "_id",
                "name",
                "description",
                "image",
                "status",
            ])
                .populate("seller", [
                "_id",
                "name",
                "email",
                "address",
                "image",
                "role",
            ])
                .sort({ createdAt: "desc" })
                .skip(skip)
                .limit(limit);
            const count = await ProductModel_1.default.countDocuments(filter);
            res.json({
                data: data,
                message: "product list",
                meta: {
                    pagination: {
                        page: page,
                        limit: limit,
                        count: count,
                        pages: Math.ceil(count / limit),
                    },
                },
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async homeListAllProduct(req, res, next) {
        try {
            let filter = {
                status: "active"
            };
            if (req.query.search) {
                filter = {
                    ...filter,
                    $or: [
                        { category: new RegExp(req.query.search, "i") },
                        { brand: new RegExp(req.query.search, "i") },
                        { name: new RegExp(req.query.search, "i") },
                        { description: new RegExp(req.query.search, "i") },
                    ],
                };
            }
            const page = Number(req.query.page || 1);
            const limit = Number(req.query.limit || 10);
            const skip = (page - 1) * limit;
            const data = await ProductModel_1.default
                .find(filter)
                .populate("seller", [
                "_id",
                "name",
                "email",
                "role",
                "image",
                "address",
            ])
                .sort({ createdAt: "desc" })
                .skip(skip)
                .limit(limit);
            const count = await ProductModel_1.default.countDocuments(filter);
            res.json({
                data: data,
                message: "product list",
                meta: {
                    pagination: {
                        page: page,
                        count: count,
                        limit: limit,
                        pages: Math.ceil(count / limit),
                    },
                },
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async getProductDetail(req, res, next) {
        try {
            const productId = req.params.productId;
            let filter = {
                _id: productId.toString(),
            };
            if (req.loggedInUser?.role === "seller") {
                filter = {
                    $or: [
                        { seller: req.loggedInUser?._id.toString() },
                        { createdBy: req.loggedInUser?._id.toString() },
                    ],
                };
            }
            const detail = await ProductModel_1.default
                .findOne(filter)
                .populate("seller", [
                "_id",
                "name",
                "email",
                "address",
                "image",
                "role",
            ]);
            res.json({
                data: detail,
                message: "Product Detail",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async updateProductById(req, res, next) {
        try {
            const productId = req.params.productId;
            let filter = {
                _id: productId.toString(),
            };
            if (req.loggedInUser?.role === "seller") {
                filter = {
                    $or: [
                        { seller: req.loggedInUser?._id.toString() },
                        { createdBy: req.loggedInUser?._id.toString() },
                    ],
                };
            }
            const detail = await ProductModel_1.default.findOne(filter);
            if (!detail) {
                throw { code: 422, message: "Product not found" };
            }
            const data = req.body;
            data.price = data.price * 100;
            data.afterDiscount = data.price - (data.price * data.discount) / 100;
            data.seller = data.seller ?? req.loggedInUser?._id;
            data.status = "active";
            data.updatedBy = req.loggedInUser?._id;
            data.images = detail.images;
            if (req.files) {
                const files = req.files;
                files.map((image) => {
                    data.images.push((0, Helper_1.ImageMap)(image, req, "products/"));
                });
            }
            const product = await ProductModel_1.default.findOneAndUpdate({ _id: detail._id }, data, { new: true });
            res.json({
                data: product,
                message: "Product Updated",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async deleteProductById(req, res, next) {
        try {
            const productId = req.params.productId;
            let filter = {
                _id: productId.toString(),
            };
            if (req.loggedInUser?.role === "seller") {
                filter = {
                    $or: [
                        { seller: req.loggedInUser?._id.toString() },
                        { createdBy: req.loggedInUser?._id.toString() },
                    ],
                };
            }
            let detail = await ProductModel_1.default.findOne(filter);
            if (!detail) {
                throw { code: 422, message: "product not found" };
            }
            detail = await ProductModel_1.default.findOneAndDelete({ _id: productId });
            res.json({
                data: detail,
                message: "product deleted",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async getProuductBySlug(req, res, next) {
        try {
            const slug = req.params.slug;
            let filter = {
                slug: slug.toString(),
            };
            const detail = await ProductModel_1.default
                .findOne(filter)
                .populate("seller", [
                "_id",
                "name",
                "email",
                "address",
                "image",
                "role",
            ]);
            if (!detail) {
                throw { code: 422, message: "product not found" };
            }
            const recommendedProducts = await ProductModel_1.default
                .find({
                slug: { $ne: slug },
                $or: [{ category: detail.category }, { brand: detail.brand }],
            })
                .sort({ _id: "desc" })
                .limit(12);
            res.json({
                data: detail,
                messge: "product details",
                meta: {
                    recommended: recommendedProducts,
                },
            });
        }
        catch (exception) {
            next(exception);
        }
    }
}
exports.default = ProductController;
//# sourceMappingURL=ProductController.js.map