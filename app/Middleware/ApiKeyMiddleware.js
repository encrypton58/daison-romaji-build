"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_1 = require("crypto");
const Env_1 = __importDefault(global[Symbol.for('ioc.use')]("Adonis/Core/Env"));
const ErrorResponse_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Models/ErrorResponse"));
const ServerConstants_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Constants/ServerConstants"));
const HttpConstants_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Constants/HttpConstants"));
const ApiException_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Exceptions/ApiException"));
const MessageManager_1 = global[Symbol.for('ioc.use')]("App/Utils/MessageManager");
const sha256 = (value) => (0, crypto_1.createHash)('sha256').update(value).digest();
class ApiKeyMiddleware {
    async handle(ctx, next) {
        const { request } = ctx;
        const apiKey = request.header('x-api-key');
        const expected = Env_1.default.get('ANDROID_APP_KEY');
        const valid = typeof apiKey === 'string' &&
            typeof expected === 'string' &&
            (0, crypto_1.timingSafeEqual)(sha256(apiKey), sha256(expected));
        if (!valid) {
            const m = (0, MessageManager_1.getMessages)(ctx.language ?? (0, MessageManager_1.resolveLanguage)(request.header('accept-language')));
            throw new ApiException_1.default(new ErrorResponse_1.default(ServerConstants_1.default.E_UNAUTHORIZED, m.unauthorized(), HttpConstants_1.default.UNAUTHORIZED_CODE, m.unauthorizedDetails()));
        }
        await next();
    }
}
exports.default = ApiKeyMiddleware;
//# sourceMappingURL=ApiKeyMiddleware.js.map