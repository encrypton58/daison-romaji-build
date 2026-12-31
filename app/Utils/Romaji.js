"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.romanizeText = exports.romanizeLine = void 0;
const tinyld = __importStar(require("tinyld"));
const kuroshiro_1 = __importDefault(require("kuroshiro"));
const kuroshiro_analyzer_kuromoji_1 = __importDefault(require("kuroshiro-analyzer-kuromoji"));
const es_hangul_1 = require("es-hangul");
const tiny_pinyin_1 = __importDefault(require("tiny-pinyin"));
const kuroshiro = new kuroshiro_1.default();
let initPromise = null;
const KANA_REGEX = /[\u3040-\u30ff\u31f0-\u31ff\uff66-\uff9f]/;
const HANGUL_REGEX = /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/;
const CJK_REGEX = /[\u4e00-\u9fff\u3400-\u4dbf]/;
function initKuroshiro() {
    if (initPromise)
        return initPromise;
    const promise = kuroshiro.init(new kuroshiro_analyzer_kuromoji_1.default()).catch((error) => {
        initPromise = null;
        throw error;
    });
    initPromise = promise;
    return promise;
}
function detectScript(line, textHasKana) {
    if (KANA_REGEX.test(line))
        return 'ja';
    if (HANGUL_REGEX.test(line))
        return 'ko';
    if (CJK_REGEX.test(line)) {
        if (textHasKana)
            return 'ja';
        const lang = tinyld.detect(line, { only: ['ja', 'zh'] });
        return lang === 'ja' ? 'ja' : 'zh';
    }
    return 'none';
}
function normalizeSpaces(value) {
    return value.replace(/\s+/g, ' ').trim();
}
async function romanizeLine(line, context) {
    const textHasKana = context?.textHasKana ?? KANA_REGEX.test(line);
    switch (detectScript(line, textHasKana)) {
        case 'ja': {
            await initKuroshiro();
            const converted = await kuroshiro.convert(line, { to: 'romaji', mode: 'spaced' });
            return normalizeSpaces(converted);
        }
        case 'ko':
            return normalizeSpaces((0, es_hangul_1.romanize)(line));
        case 'zh':
            if (tiny_pinyin_1.default.isSupported()) {
                return normalizeSpaces(tiny_pinyin_1.default.convertToPinyin(line, ' ', true));
            }
            return line;
        default:
            return line;
    }
}
exports.romanizeLine = romanizeLine;
async function romanizeText(text) {
    const textHasKana = KANA_REGEX.test(text);
    const lines = text.split(/\r?\n/);
    const result = [];
    for (const line of lines) {
        result.push(await romanizeLine(line, { textHasKana }));
    }
    return result.join('\n');
}
exports.romanizeText = romanizeText;
//# sourceMappingURL=Romaji.js.map