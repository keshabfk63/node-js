"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderSchema = exports.categoryDto = exports.productDto = exports.LoginValidator = exports.otpVerify = exports.registerSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[\W]).*$/;
exports.registerSchema = zod_1.default
    .object({
    name: zod_1.default
        .string()
        .min(3, "Name must be of 3 character")
        .max(50, "Name length cant be 50 character long")
        .nonempty("Name is required")
        .nonoptional("Must fill the na0me"),
    email: zod_1.default.string().email("Email must be a valid email"),
    phone: zod_1.default.string().length(10, "phone number must be exactly 10 digits"),
    role: zod_1.default.enum(["admin", "customer"]).default("customer").optional(),
    address: zod_1.default
        .string()
        .min(3, "addresss min length is 3")
        .max(100, "address cant be max than 20 characters"),
    password: zod_1.default
        .string()
        .regex(passwordPattern, "password must contain special rules(1 lowercase, 1 uppercase , 1 number , 1 special character)")
        .min(8, "password must be min of 8 characters")
        .max(32, "password cant exceed 32 characters"),
    confirmpassword: zod_1.default.string().nonempty("Confirm password is required"),
    img: zod_1.default.any().optional(),
})
    .refine((data) => data.password === data.confirmpassword, {
    message: "password do not match, Confirm password must match with password above",
    path: ["confirmpassword"],
});
exports.otpVerify = zod_1.default.object({
    email: zod_1.default.string().email("Email must be valid"),
    otp: zod_1.default
        .string()
        .length(6, "otp must be of exactly 6 digits")
        .nonempty()
        .nonoptional(),
});
exports.LoginValidator = zod_1.default.object({
    email: zod_1.default.string().email("Email must be valid"),
    password: zod_1.default
        .string()
        .min(8, "password must be min of 8 character")
        .max(32, "password should not be 32 character long"),
});
exports.productDto = zod_1.default.object({
    name: zod_1.default.string().min(3).max(160),
    category: zod_1.default.string().nonempty().nonoptional(),
    categoryId: zod_1.default.string().nonempty().nonoptional(),
    description: zod_1.default.string().nonempty().nonoptional(),
    price: zod_1.default.coerce.number().nonnegative().nonoptional(),
    discount: zod_1.default.coerce.number().nullable().default(0),
    brand: zod_1.default.string().nullable().optional(),
    seller: zod_1.default.string().nullable().optional(),
    status: zod_1.default
        .string()
        .regex(/^(active|inactive)$/)
        .default("inactive"),
});
exports.categoryDto = zod_1.default.object({
    name: zod_1.default.string().min(3).max(160),
    category: zod_1.default.string().nullable().optional(),
    description: zod_1.default.string().nonempty().nonoptional(),
    seller: zod_1.default.string().nullable().optional(),
    status: zod_1.default
        .string()
        .regex(/^(active|inactive)$/)
        .default("inactive"),
});
exports.orderSchema = zod_1.default.object({
    name: zod_1.default
        .string()
        .min(3, "name should  be more than 3 characters")
        .max(50, "name length can be 50 character long"),
    email: zod_1.default.string().trim().email("Email must be valid email"),
    phone: zod_1.default
        .string()
        .trim()
        .length(10, "phone number must contain only 10 digits")
        .regex(/^[0-9]+$/, "phone number must contain only digits."),
    address: zod_1.default
        .string()
        .trim()
        .min(3, "address must have 3 characters")
        .max(50, "address must be within 50 character  length"),
    city: zod_1.default
        .string()
        .trim()
        .min(3, "city minimum length is 3")
        .max(50, "city maximum character is 50"),
    district: zod_1.default.string().trim().min(2, "district is required"),
    paymentMethod: zod_1.default.enum(["cod", "esewa"], {
        message: "Invalid payment method",
    }),
});
//# sourceMappingURL=SchemaMiddleware.js.map