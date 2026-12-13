"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ProductModel_1 = __importDefault(require("../model/product/ProductModel"));
const Helper_1 = require("../utilities/Helper");
class ProductService {
    async checkUniqueSlug(slug) {
        const exists = await ProductModel_1.default.findOne({
            slug: slug,
        });
        if (exists) {
            slug += "-" + (0, Helper_1.generateOtp)(6);
            return await this.checkUniqueSlug(slug);
        }
        else {
            return slug;
        }
    }
}
// export default ProductService;
exports.default = new ProductService();
//# sourceMappingURL=Product.service.js.map