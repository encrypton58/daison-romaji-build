"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const MessageManager_1 = global[Symbol.for('ioc.use')]("App/Utils/MessageManager");
class Language {
    async handle(ctx, next) {
        ctx.language = (0, MessageManager_1.resolveLanguage)(ctx.request.header('accept-language'));
        await next();
    }
}
exports.default = Language;
//# sourceMappingURL=Language.js.map