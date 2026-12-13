"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const AppConfig_1 = require("./AppConfig");
const node_dns_1 = __importDefault(require("node:dns"));
node_dns_1.default.setServers(["8.8.8.8", "8.8.4.4"]);
(async () => {
    try {
        await mongoose_1.default.connect(AppConfig_1.dbConfig.mongodb.url, {
            dbName: AppConfig_1.dbConfig.mongodb.dbName,
            autoCreate: true,
            autoIndex: true,
        });
        console.log("Mongodb connection sucessfull");
    }
    catch (exception) {
        console.error("*****Mongodb Connection Problem*****");
        console.error(exception);
        process.exit(1);
    }
})();
//# sourceMappingURL=MongoDb.js.map