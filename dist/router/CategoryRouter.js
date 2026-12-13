"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthMiddleware_1 = __importDefault(require("../middleware/AuthMiddleware"));
const UploadMiddleware_1 = __importDefault(require("../middleware/UploadMiddleware"));
const BodyValidationMiddleware_1 = __importDefault(require("../middleware/BodyValidationMiddleware"));
const SchemaMiddleware_1 = require("../middleware/SchemaMiddleware");
const CategoryContoller_1 = __importDefault(require("../controller/CategoryContoller"));
const categoryCtrl = new CategoryContoller_1.default();
const categoryRouter = (0, express_1.Router)();
categoryRouter.get("/all-categories", categoryCtrl.homeListAllCtegories);
categoryRouter.get("/:slug/detail", categoryCtrl.getCategoryDetailBySlug);
categoryRouter.post("/addCategory", (0, AuthMiddleware_1.default)(), (0, UploadMiddleware_1.default)("categories/").single("image"), (0, BodyValidationMiddleware_1.default)(SchemaMiddleware_1.categoryDto), categoryCtrl.addCategory);
categoryRouter.get("/allCategories", (0, AuthMiddleware_1.default)(), categoryCtrl.listAllCategories);
categoryRouter.get("/categoryDetail", (0, AuthMiddleware_1.default)(), categoryCtrl.getCategoryDetail);
categoryRouter.put("/:categoryId", (0, AuthMiddleware_1.default)(), (0, UploadMiddleware_1.default)("categories/").single("image"), (0, BodyValidationMiddleware_1.default)(SchemaMiddleware_1.categoryDto), categoryCtrl.updateCategory);
categoryRouter.delete("/:categoryId", (0, AuthMiddleware_1.default)(), categoryCtrl.deleteCategory);
exports.default = categoryRouter;
//# sourceMappingURL=CategoryRouter.js.map