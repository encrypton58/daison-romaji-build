"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_LYRICS_LENGTH = void 0;
const Validator_1 = global[Symbol.for('ioc.use')]("Adonis/Core/Validator");
const HttpConstants_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Constants/HttpConstants"));
const ServerConstants_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Constants/ServerConstants"));
const StatusConstants_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Constants/StatusConstants"));
const ApiException_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Exceptions/ApiException"));
const ErrorResponse_1 = __importDefault(global[Symbol.for('ioc.use')]("App/Models/ErrorResponse"));
const MessageManager_1 = global[Symbol.for('ioc.use')]("App/Utils/MessageManager");
const Romaji_1 = global[Symbol.for('ioc.use')]("App/Utils/Romaji");
exports.MAX_LYRICS_LENGTH = 20000;
const LEADING_TAGS_REGEX = /^((?:\[[^\]]*\])+)\s*(.*)$/;
const TIME_TAG_REGEX = /^\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]$/;
const KANA_REGEX = /[\u3040-\u30ff\u31f0-\u31ff\uff66-\uff9f]/;
class LyricsController {
    async romanize(ctx) {
        const { request, response } = ctx;
        const m = (0, MessageManager_1.getMessages)(ctx.language);
        const payload = await request.validate({
            schema: Validator_1.schema.create({
                isSync: Validator_1.schema.boolean(),
                lyrics: Validator_1.schema.string({ trim: true }, [Validator_1.rules.maxLength(exports.MAX_LYRICS_LENGTH)]),
            }),
            reporter: Validator_1.validator.reporters.api,
            messages: {
                required: m.required('{{ field }}'),
                boolean: m.boolean('{{ field }}'),
                string: m.string('{{ field }}'),
                maxLength: m.maxLength('{{ field }}', '{{ options.maxLength }}'),
            },
        });
        const { isSync, lyrics } = payload;
        const result = isSync
            ? await this.romanizeLrc(lyrics, ctx.language)
            : await (0, Romaji_1.romanizeText)(lyrics);
        return response.status(HttpConstants_1.default.SUCCESS_CODE).json({
            statusCode: StatusConstants_1.default.SUCCESS_STATUS_CODE,
            message: m.success(),
            resultSet: { lyrics: result },
        });
    }
    async romanizeLrc(lyrics, language) {
        const textHasKana = KANA_REGEX.test(lyrics);
        const output = [];
        let hasTimeLine = false;
        for (const line of lyrics.split(/\r?\n/)) {
            const match = line.match(LEADING_TAGS_REGEX);
            if (!match)
                continue;
            const tags = match[1];
            const text = match[2];
            const tagList = tags.match(/\[[^\]]*\]/g) ?? [];
            if (tagList.every((tag) => TIME_TAG_REGEX.test(tag))) {
                hasTimeLine = true;
                const romanized = text ? await (0, Romaji_1.romanizeLine)(text, { textHasKana }) : '';
                output.push(`${tags} ${romanized}`);
            }
            else {
                output.push(line);
            }
        }
        if (!hasTimeLine) {
            this.invalidLrc(language);
        }
        return output.join('\n');
    }
    invalidLrc(language) {
        const m = (0, MessageManager_1.getMessages)(language);
        throw new ApiException_1.default(new ErrorResponse_1.default(ServerConstants_1.default.E_BAD_REQUEST, m.invalidLrcFormat(), HttpConstants_1.default.BAD_REQUEST_CODE, m.invalidLrcFormatDetails()));
    }
}
exports.default = LyricsController;
//# sourceMappingURL=LyricsController.js.map