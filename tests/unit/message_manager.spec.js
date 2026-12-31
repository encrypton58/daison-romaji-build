"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const runner_1 = require("@japa/runner");
const MessageManager_1 = global[Symbol.for('ioc.use')]("App/Utils/MessageManager");
runner_1.test.group('MessageManager.resolveLanguage', () => {
    const cases = [
        [undefined, 'en'],
        ['es', 'es'],
        ['es-MX', 'es'],
        ['fr', 'en'],
        ['fr, es;q=0.5', 'es'],
        ['en;q=0.1, es;q=0.9', 'es'],
        ['es;q=0', 'en'],
    ];
    for (const [header, expected] of cases) {
        (0, runner_1.test)(`${JSON.stringify(header)} -> ${expected}`, ({ assert }) => {
            assert.equal((0, MessageManager_1.resolveLanguage)(header), expected);
        });
    }
});
runner_1.test.group('MessageManager.getMessages', () => {
    (0, runner_1.test)('returns different texts for es and en', ({ assert }) => {
        const es = (0, MessageManager_1.getMessages)('es');
        const en = (0, MessageManager_1.getMessages)('en');
        assert.notEqual(es.success(), en.success());
        assert.notEqual(es.unauthorized(), en.unauthorized());
        assert.notEqual(es.required('x'), en.required('x'));
    });
});
//# sourceMappingURL=message_manager.spec.js.map