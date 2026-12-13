"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const AppConfig_1 = require("../config/AppConfig");
class EmailService {
    constructor() {
        try {
            const transportConfig = {
                host: AppConfig_1.smtpConfig.host,
                port: Number(AppConfig_1.smtpConfig.port),
                service: AppConfig_1.smtpConfig.service,
                auth: {
                    user: AppConfig_1.smtpConfig.user,
                    pass: AppConfig_1.smtpConfig.password,
                },
            };
            this.transport = nodemailer_1.default.createTransport(transportConfig);
        }
        catch (exception) {
            console.error("SMTP Server connection failed", exception);
            throw { code: 500, message: "SMTP server not connected..." };
        }
    }
    async sendEmail({ to, subject, message, }) {
        try {
            return await this.transport.sendMail({
                from: AppConfig_1.smtpConfig.address,
                to: to,
                subject: subject,
                html: message,
            });
        }
        catch (exception) {
            console.error("Email sending failed", exception);
            throw { code: 500, message: "Email sending failed" };
        }
    }
}
exports.default = EmailService;
//# sourceMappingURL=EmailService.js.map