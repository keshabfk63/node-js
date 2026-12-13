"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const slugify_1 = __importDefault(require("slugify"));
const Category_service_1 = __importDefault(require("../services/Category.service"));
const Helper_1 = require("../utilities/Helper");
const CategoryModel_1 = __importDefault(require("../model/category/CategoryModel"));
const ProductModel_1 = __importDefault(require("../model/product/ProductModel"));
class CategoryController {
    async addCategory(req, res, next) {
        try {
            const data = req.body;
            data.slug = await Category_service_1.default.checkUniqueSlug((0, slugify_1.default)(data.name, {
                lower: true,
                replacement: "-",
                trim: true,
                remove: /[*+~.()'"!:@]/g,
            }));
            if (!data.category || data.category === null) {
                data.category = null;
            }
            data.status = "active";
            data.createdBy = req.loggedInUser?._id;
            if (req.file) {
                data.image = (0, Helper_1.ImageMap)(req.file, req, "categories/");
            }
            const category = new CategoryModel_1.default(data);
            await category.save();
            res.json({
                data: category,
                message: "Category created",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async listAllCategories(req, res, next) {
        try {
            let filter = {};
            //to list seller category only
            // if (req.loggedInUser?.role === "seller") {
            //   filter = {
            //     seller: req.loggedInUser._id.toString(),
            //   };
            // }
            if (req.query.search) {
                const safeSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                const searchRegex = new RegExp(safeSearch, "i");
                filter = {
                    ...filter,
                    $or: [
                        { category: searchRegex },
                        { name: searchRegex },
                        { description: searchRegex },
                    ],
                };
            }
            if (req.query.status) {
                filter = { ...filter, status: req.query.status };
            }
            if (req.query.category) {
                filter = { ...filter, category: req.query.category };
            }
            const page = Number(req.query.page || 1);
            const limit = Number(req.query.limit || 20);
            const skip = (page - 1) * limit;
            const data = await CategoryModel_1.default
                .find(filter)
                .populate("category", ["_id", "name", "image", "description"])
                .sort({ createdAt: "desc" })
                .skip(skip)
                .limit(limit);
            const count = await CategoryModel_1.default.countDocuments(filter);
            res.json({
                data: data,
                message: "Category list",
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
    async getCategoryDetail(req, res, next) {
        try {
            const categoryId = req.params.categoryId;
            let filter = {
                _id: categoryId.toString(),
            };
            if (req.loggedInUser?.role === "seller") {
                filter = {
                    ...filter,
                    $or: [
                        { seller: req.loggedInUser?._id.toString() },
                        { createBy: req.loggedInUser?._id.toString() },
                    ],
                };
            }
            const detail = await CategoryModel_1.default.findOne(filter);
            if (!detail) {
                throw { code: 404, message: "Category not found" };
            }
            res.json({
                data: detail,
                message: "Category Detail",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async updateCategory(req, res, next) {
        try {
            const categoryId = req.params.categoryId;
            let filter = {
                _id: categoryId.toString(),
            };
            if (req.loggedInUser?.role === "seller") {
                filter = {
                    ...filter,
                    $or: [{ createdBy: req.loggedInUser?._id.toString() }],
                };
            }
            const detail = await CategoryModel_1.default.findOne(filter);
            if (!detail) {
                throw { code: 404, message: "Category not found" };
            }
            const data = req.body;
            if (!data.category ||
                data.category === null ||
                data.category.trim() === "") {
                data.category = null;
            }
            data.updatedBy = req.loggedInUser?._id;
            data.image = detail.image;
            if (req.file) {
                data.image = (0, Helper_1.ImageMap)(req.file, req, "categories/");
            }
            const category = await CategoryModel_1.default.findOneAndUpdate({ _id: detail._id }, data, { returnDocument: "after" });
            res.json({
                data: category,
                message: "Category Updated",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async deleteCategory(req, res, next) {
        try {
            const categoryId = req.params.categoryId;
            let filter = {
                _id: categoryId.toString(),
            };
            if (req.loggedInUser?.role === "seller") {
                filter = {
                    ...filter,
                    $or: [{ createdBy: req.loggedInUser?._id.toString() }],
                };
            }
            let detail = await CategoryModel_1.default.findOne(filter);
            if (!detail) {
                throw { code: 404, message: "category not found" };
            }
            detail = await CategoryModel_1.default.findOneAndDelete({ _id: categoryId });
            res.json({
                data: detail,
                message: "Category Deleted",
                meta: null,
            });
        }
        catch (exception) {
            next(exception);
        }
    }
    async homeListAllCtegories(req, res, next) {
        try {
            let filter = { status: "active" };
            if (req.query.search) {
                const safeSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                const searchRegex = new RegExp(safeSearch, "i");
                filter = {
                    ...filter,
                    $or: [{ name: searchRegex }, { description: searchRegex }],
                };
            }
            if (req.query.category) {
                if (req.query.category === "top") {
                    filter = {
                        ...filter,
                        category: { $eq: null },
                    };
                }
                else if (req.query.category !== "all") {
                    filter = { ...filter, category: req.query.category };
                }
            }
            const page = Number(req.query.page || 1);
            const limit = Number(req.query.limit || 20);
            const skip = (page - 1) * limit;
            const data = await CategoryModel_1.default
                .find(filter)
                .populate("category", ["_id", "name", "description", "image"])
                .sort({ createdAt: "desc" })
                .skip(skip)
                .limit(limit);
            const count = await CategoryModel_1.default.countDocuments(filter);
            res.json({
                data: data,
                message: "category List",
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
    async getCategoryDetailBySlug(req, res, next) {
        try {
            const slug = req.params.slug;
            let filter = {
                slug: slug.toString(),
            };
            const detail = await CategoryModel_1.default.findOne(filter);
            if (!detail) {
                throw { code: 404, message: "category not found" };
            }
            const recomendedCategories = await CategoryModel_1.default
                .find({
                slug: { $ne: slug },
                // $or: [{ category: detail.category }],
                category: detail.category,
            })
                .sort({ _id: -1 })
                .limit(12);
            const page = Number(req.query.page || 1);
            const limit = Number(req.query.limit || 32);
            const skip = (page - 1) * limit;
            const products = await ProductModel_1.default
                .find({ stauts: "active", categoryId: detail._id })
                .populate("categoryId", ["_id", "name", "category", "status", "image"])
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
                data: { detail, recomendedCategories, products },
                message: "Category detail",
                meta: {
                    productPagination: {
                        page: page,
                        limit: limit,
                        total: count,
                        pages: Math.ceil(count / limit),
                    },
                },
            });
        }
        catch (exception) {
            next(exception);
        }
    }
}
exports.default = CategoryController;
//# sourceMappingURL=CategoryContoller.js.map