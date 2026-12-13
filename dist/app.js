"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const MainRouter_1 = __importDefault(require("./router/MainRouter"));
require("./config/MongoDb");
const ErrorHandlingMiddleware_1 = require("./middleware/ErrorHandlingMiddleware");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const node_path_1 = __importDefault(require("node:path"));
const app = (0, express_1.default)();
const allowedDomain = ["http://localhost:3000"];
app.use((0, cors_1.default)({
    optionsSuccessStatus: 200,
    credentials: true,
    origin: function (origin, cb) {
        if (!origin) {
            return cb(null, true);
        }
        if (allowedDomain.includes(origin)) {
            return cb(null, true);
        }
        else {
            return cb(new Error("CORS not allowed"));
        }
    }
}));
app.use((0, cookie_parser_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static("public"));
app.use("/assets", express_1.default.static(node_path_1.default.join(process.cwd(), "public/uploads")));
app.use("/", MainRouter_1.default);
//adding 404 route
app.use((_, __, next) => {
    next({ code: 404, message: "Resource not found" });
});
app.use(ErrorHandlingMiddleware_1.errorHandle);
exports.default = app;
//# sourceMappingURL=app.js.map