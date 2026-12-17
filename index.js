Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
let superagent = require("superagent");
superagent = __toESM(superagent);
// src/lib/npmException.ts
/**
* Custom Exception definitions
*
* @param {Object} err: object from npm API status code and response body
* @returns void
*/
var NpmException = class {
	constructor(err) {
		this.message = err.message;
		this.name = "NpmException";
		if (!err.response) {
			this.statusCode = 500;
			this.body = { ...err };
		} else if (Number(err.status) >= 400) {
			const { error } = err.response;
			this.statusCode = err.status;
			this.body = {
				path: error.path,
				...JSON.parse(error.text)
			};
		}
	}
};
// src/lib/request.ts
require("babel-polyfill");
/**
* Body module that calls the API
*
* @param {String} url: request URL with params
* @returns {Object} object from npm API status code and response body
*/
const load = async (url) => {
	try {
		const { statusCode, body } = await superagent.default.get(url).timeout({
			response: 3e3,
			deadline: 5e3
		});
		return {
			statusCode,
			body
		};
	} catch (err) {
		throw new NpmException(err);
	}
};
// src/lib/npm.ts
var npm_exports = /* @__PURE__ */ __exportAll({
	details: () => details,
	stat: () => stat
});
/**
* Get module stats
*
* @param {String} pkg: module name
* @param {String} start: Start date of search period
* @param {String} end: End date of search period
* @returns Promise object
*/
const stat = (pkg, start, end) => {
	const url = `https://api.npmjs.org/downloads/point/${start}:${end}/${pkg ? pkg : ""}`;
	return load(url);
};
/**
* Get module detail info
*
* @param {String} pkg: module name
* @returns Promise object
*/
const details = (pkg) => {
	const url = `https://registry.npmjs.org/${pkg ? pkg : ""}`;
	return load(url);
};
Object.defineProperty(exports, "npm", {
	enumerable: true,
	get: function() {
		return npm_exports;
	}
});

//# sourceMappingURL=index.js.map