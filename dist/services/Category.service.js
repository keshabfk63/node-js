"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const CategoryModel_1 = __importDefault(require("../model/category/CategoryModel"));
const Helper_1 = require("../utilities/Helper");
class CategoryServices {
    async checkUniqueSlug(slug) {
        const exist = await CategoryModel_1.default.findOne({
            slug: slug,
        });
        if (exist) {
            slug += "-" + (0, Helper_1.generateOtp)(6);
            return await this.checkUniqueSlug(slug);
        }
        else {
            return slug;
        }
    }
}
exports.default = new CategoryServices();
//# sourceMappingURL=Category.service.js.map