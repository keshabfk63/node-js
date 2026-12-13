"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandle = void 0;
const errorHandle = (error, _, res, __) => {
    let statuscode = error?.code || error.status;
    if (typeof statuscode !== "number" || statuscode < 100 || statuscode > 999) {
        statuscode = 500;
    }
    let detail = error?.detail || error?.details || null;
    let message = error?.message || "Internal server error";
    res.status(statuscode).json({
        message: message,
        errordetail: detail,
        meta: null,
    });
};
exports.errorHandle = errorHandle;
//# sourceMappingURL=ErrorHandlingMiddleware.js.map