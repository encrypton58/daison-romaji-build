"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const standalone_1 = require("@adonisjs/core/build/standalone");
class ApiException extends standalone_1.Exception {
    constructor(errorResponse) {
        super(errorResponse.title, errorResponse.status, errorResponse.type);
        this.errorResponse = errorResponse;
    }
}
exports.default = ApiException;
//# sourceMappingURL=ApiException.js.map