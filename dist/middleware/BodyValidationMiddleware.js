"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = __importDefault(require("zod"));
const bodyValidator = (schema) => {
    return async (req, _, next) => {
        try {
            const data = req.body;
            if (!data || Object.keys(data).length === 0) {
                throw { code: 422, message: "Data not provided" };
            }
            const verifiedData = await schema.parseAsync(data);
            req.body = verifiedData;
            next();
        }
        catch (exception) {
            if (exception instanceof zod_1.default.ZodError) {
                // console.log(exception.issues);
                let errorBag = {};
                exception.issues.map((err) => {
                    let key = err.path.join(".");
                    errorBag[key] = err.message;
                });
                return next({
                    code: 422,
                    message: "validation failed",
                    detail: errorBag,
                });
            }
            next(exception);
        }
    };
};
exports.default = bodyValidator;
//# sourceMappingURL=BodyValidationMiddleware.js.map