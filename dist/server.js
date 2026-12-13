"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const app_1 = __importDefault(require("./app"));
const httpServer = http_1.default.createServer(app_1.default);
const PORT = Number(process.env.PORT) || 9006;
const HOST = "0.0.0.0";
httpServer.listen(PORT, HOST, () => {
    console.log(`Server is running at http://${HOST}:${PORT}`);
    console.log("TO stop server from running press ctrl + c");
});
httpServer.on("error", (err) => {
    console.log("SERVER error");
    console.log(err);
    process.exit(1);
});
//# sourceMappingURL=server.js.map