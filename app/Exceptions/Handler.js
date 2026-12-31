"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Logger_1 = __importDefault(global[Symbol.for('ioc.use')]("Adonis/Core/Logger"));
const HttpExceptionHandler_1 = __importDefault(global[Symbol.for('ioc.use')]("Adonis/Core/HttpExceptionHandler"));
const HttpConstants_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Constants/HttpConstants"));
const ServerConstants_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Constants/ServerConstants"));
const ApiException_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Exceptions/ApiException"));
const ErrorResponse_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Models/ErrorResponse"));
const ErrorDetailModel_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Models/ErrorDetailModel"));
const MessageManager_1 = global[Symbol.for('ioc.use')]("App/Utils/MessageManager");
const asString = (value) => (typeof value === 'string' ? value : String(value ?? ''));
function mapValidationMessages(messages) {
    const details = [];
    const errors = messages?.errors;
    if (Array.isArray(errors)) {
        for (const item of errors) {
            const e = (item ?? {});
            details.push(new ErrorDetailModel_1.default(asString(e.rule), asString(e.field), asString(e.message)));
        }
        return details;
    }
    if (messages && typeof messages === 'object') {
        for (const [field, list] of Object.entries(messages)) {
            const items = Array.isArray(list) ? list : [list];
            for (const message of items) {
                details.push(new ErrorDetailModel_1.default('validation', field, asString(message)));
            }
        }
    }
    return details;
}
class ExceptionHandler extends HttpExceptionHandler_1.default {
    constructor() {
        super(Logger_1.default);
    }
    async handle(error, ctx) {
        const language = ctx.language ?? (0, MessageManager_1.resolveLanguage)(ctx.request.header('accept-language'));
        const m = (0, MessageManager_1.getMessages)(language);
        if (error instanceof ApiException_1.default) {
            return ctx.response.status(error.errorResponse.status).json(error.errorResponse);
        }
        if (error?.code === 'E_VALIDATION_FAILURE') {
            const errorResponse = new ErrorResponse_1.default(ServerConstants_1.default.E_FIELDS_REQUIRED, m.fieldsRequired(), HttpConstants_1.default.UNPROCESSABLE_ENTITY_CODE_HTTP, m.fieldsRequiredDetails());
            errorResponse.setMore(mapValidationMessages(error.messages));
            return ctx.response.status(HttpConstants_1.default.UNPROCESSABLE_ENTITY_CODE_HTTP).json(errorResponse);
        }
        const status = error?.status;
        if (typeof status !== 'number' || status >= 500) {
            this.logger.error(error);
            const errorResponse = new ErrorResponse_1.default(ServerConstants_1.default.E_INTERNAL_ERROR, m.internalError(), HttpConstants_1.default.INTERNAL_SERVER_ERROR_CODE, m.internalErrorDetails());
            return ctx.response.status(HttpConstants_1.default.INTERNAL_SERVER_ERROR_CODE).json(errorResponse);
        }
        return ctx.response.status(status).json(this.clientError(error, status, ctx));
    }
    clientError(error, status, ctx) {
        const m = (0, MessageManager_1.getMessages)(ctx.language ?? (0, MessageManager_1.resolveLanguage)(ctx.request.header('accept-language')));
        if (error?.code === 'E_ROUTE_NOT_FOUND') {
            return new ErrorResponse_1.default(ServerConstants_1.default.E_NOT_FOUND, m.notFound(), HttpConstants_1.default.NOT_FOUND_CODE, m.notFoundDetails(ctx.request.method(), ctx.request.url()));
        }
        if (error instanceof SyntaxError || error?.type === 'entity.parse.failed') {
            return new ErrorResponse_1.default(ServerConstants_1.default.E_INVALID_JSON, m.invalidJson(), status, m.invalidJsonDetails());
        }
        if (error?.code === 'E_REQUEST_ENTITY_TOO_LARGE') {
            return new ErrorResponse_1.default(ServerConstants_1.default.E_PAYLOAD_TOO_LARGE, m.payloadTooLarge(), status, m.payloadTooLargeDetails());
        }
        if (status === HttpConstants_1.default.NOT_FOUND_CODE) {
            return new ErrorResponse_1.default(ServerConstants_1.default.E_NOT_FOUND, m.notFound(), status, m.notFoundDetails(ctx.request.method(), ctx.request.url()));
        }
        return new ErrorResponse_1.default(ServerConstants_1.default.E_BAD_REQUEST, m.badRequest(), status, m.badRequestDetails());
    }
}
exports.default = ExceptionHandler;
//# sourceMappingURL=Handler.js.map