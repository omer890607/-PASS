"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // node_modules/base64-js/index.js
  var require_base64_js = __commonJS({
    "node_modules/base64-js/index.js"(exports) {
      "use strict";
      init_inject();
      exports.byteLength = byteLength;
      exports.toByteArray = toByteArray;
      exports.fromByteArray = fromByteArray;
      var lookup = [];
      var revLookup = [];
      var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
      var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (i = 0, len = code.length; i < len; ++i) {
        lookup[i] = code[i];
        revLookup[code.charCodeAt(i)] = i;
      }
      var i;
      var len;
      revLookup["-".charCodeAt(0)] = 62;
      revLookup["_".charCodeAt(0)] = 63;
      function getLens(b64) {
        var len2 = b64.length;
        if (len2 % 4 > 0) {
          throw new Error("Invalid string. Length must be a multiple of 4");
        }
        var validLen = b64.indexOf("=");
        if (validLen === -1) validLen = len2;
        var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
        return [validLen, placeHoldersLen];
      }
      function byteLength(b64) {
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function _byteLength(b64, validLen, placeHoldersLen) {
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function toByteArray(b64) {
        var tmp;
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
        var curByte = 0;
        var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
        var i2;
        for (i2 = 0; i2 < len2; i2 += 4) {
          tmp = revLookup[b64.charCodeAt(i2)] << 18 | revLookup[b64.charCodeAt(i2 + 1)] << 12 | revLookup[b64.charCodeAt(i2 + 2)] << 6 | revLookup[b64.charCodeAt(i2 + 3)];
          arr[curByte++] = tmp >> 16 & 255;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 2) {
          tmp = revLookup[b64.charCodeAt(i2)] << 2 | revLookup[b64.charCodeAt(i2 + 1)] >> 4;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 1) {
          tmp = revLookup[b64.charCodeAt(i2)] << 10 | revLookup[b64.charCodeAt(i2 + 1)] << 4 | revLookup[b64.charCodeAt(i2 + 2)] >> 2;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        return arr;
      }
      function tripletToBase64(num) {
        return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
      }
      function encodeChunk(uint8, start, end) {
        var tmp;
        var output = [];
        for (var i2 = start; i2 < end; i2 += 3) {
          tmp = (uint8[i2] << 16 & 16711680) + (uint8[i2 + 1] << 8 & 65280) + (uint8[i2 + 2] & 255);
          output.push(tripletToBase64(tmp));
        }
        return output.join("");
      }
      function fromByteArray(uint8) {
        var tmp;
        var len2 = uint8.length;
        var extraBytes = len2 % 3;
        var parts = [];
        var maxChunkLength = 16383;
        for (var i2 = 0, len22 = len2 - extraBytes; i2 < len22; i2 += maxChunkLength) {
          parts.push(encodeChunk(uint8, i2, i2 + maxChunkLength > len22 ? len22 : i2 + maxChunkLength));
        }
        if (extraBytes === 1) {
          tmp = uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
          );
        } else if (extraBytes === 2) {
          tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
          );
        }
        return parts.join("");
      }
    }
  });

  // node_modules/ieee754/index.js
  var require_ieee754 = __commonJS({
    "node_modules/ieee754/index.js"(exports) {
      init_inject();
      exports.read = function(buffer, offset, isLE, mLen, nBytes) {
        var e, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i = isLE ? nBytes - 1 : 0;
        var d = isLE ? -1 : 1;
        var s = buffer[offset + i];
        i += d;
        e = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        m = e & (1 << -nBits) - 1;
        e >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        if (e === 0) {
          e = 1 - eBias;
        } else if (e === eMax) {
          return m ? NaN : (s ? -1 : 1) * Infinity;
        } else {
          m = m + Math.pow(2, mLen);
          e = e - eBias;
        }
        return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
      };
      exports.write = function(buffer, value, offset, isLE, mLen, nBytes) {
        var e, m, c;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
        var i = isLE ? 0 : nBytes - 1;
        var d = isLE ? 1 : -1;
        var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
        value = Math.abs(value);
        if (isNaN(value) || value === Infinity) {
          m = isNaN(value) ? 1 : 0;
          e = eMax;
        } else {
          e = Math.floor(Math.log(value) / Math.LN2);
          if (value * (c = Math.pow(2, -e)) < 1) {
            e--;
            c *= 2;
          }
          if (e + eBias >= 1) {
            value += rt / c;
          } else {
            value += rt * Math.pow(2, 1 - eBias);
          }
          if (value * c >= 2) {
            e++;
            c /= 2;
          }
          if (e + eBias >= eMax) {
            m = 0;
            e = eMax;
          } else if (e + eBias >= 1) {
            m = (value * c - 1) * Math.pow(2, mLen);
            e = e + eBias;
          } else {
            m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
            e = 0;
          }
        }
        for (; mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
        }
        e = e << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
        }
        buffer[offset + i - d] |= s * 128;
      };
    }
  });

  // node_modules/buffer/index.js
  var require_buffer = __commonJS({
    "node_modules/buffer/index.js"(exports) {
      "use strict";
      init_inject();
      var base64 = require_base64_js();
      var ieee754 = require_ieee754();
      var customInspectSymbol = typeof Symbol === "function" && typeof Symbol["for"] === "function" ? Symbol["for"]("nodejs.util.inspect.custom") : null;
      exports.Buffer = Buffer4;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer4.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer4.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
        console.error(
          "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
        );
      }
      function typedArraySupport() {
        try {
          const arr = new Uint8Array(1);
          const proto = { foo: function() {
            return 42;
          } };
          Object.setPrototypeOf(proto, Uint8Array.prototype);
          Object.setPrototypeOf(arr, proto);
          return arr.foo() === 42;
        } catch (e) {
          return false;
        }
      }
      Object.defineProperty(Buffer4.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer4.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer4.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer4.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer4.prototype);
        return buf;
      }
      function Buffer4(arg, encodingOrOffset, length) {
        if (typeof arg === "number") {
          if (typeof encodingOrOffset === "string") {
            throw new TypeError(
              'The "string" argument must be of type string. Received type number'
            );
          }
          return allocUnsafe(arg);
        }
        return from(arg, encodingOrOffset, length);
      }
      Buffer4.poolSize = 8192;
      function from(value, encodingOrOffset, length) {
        if (typeof value === "string") {
          return fromString(value, encodingOrOffset);
        }
        if (ArrayBuffer.isView(value)) {
          return fromArrayView(value);
        }
        if (value == null) {
          throw new TypeError(
            "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
          );
        }
        if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer)) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof SharedArrayBuffer !== "undefined" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer))) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof value === "number") {
          throw new TypeError(
            'The "value" argument must not be of type number. Received type number'
          );
        }
        const valueOf = value.valueOf && value.valueOf();
        if (valueOf != null && valueOf !== value) {
          return Buffer4.from(valueOf, encodingOrOffset, length);
        }
        const b = fromObject(value);
        if (b) return b;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer4.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer4.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer4.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer4, Uint8Array);
      function assertSize(size) {
        if (typeof size !== "number") {
          throw new TypeError('"size" argument must be of type number');
        } else if (size < 0) {
          throw new RangeError('The value "' + size + '" is invalid for option "size"');
        }
      }
      function alloc(size, fill, encoding) {
        assertSize(size);
        if (size <= 0) {
          return createBuffer(size);
        }
        if (fill !== void 0) {
          return typeof encoding === "string" ? createBuffer(size).fill(fill, encoding) : createBuffer(size).fill(fill);
        }
        return createBuffer(size);
      }
      Buffer4.alloc = function(size, fill, encoding) {
        return alloc(size, fill, encoding);
      };
      function allocUnsafe(size) {
        assertSize(size);
        return createBuffer(size < 0 ? 0 : checked(size) | 0);
      }
      Buffer4.allocUnsafe = function(size) {
        return allocUnsafe(size);
      };
      Buffer4.allocUnsafeSlow = function(size) {
        return allocUnsafe(size);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer4.isEncoding(encoding)) {
          throw new TypeError("Unknown encoding: " + encoding);
        }
        const length = byteLength(string, encoding) | 0;
        let buf = createBuffer(length);
        const actual = buf.write(string, encoding);
        if (actual !== length) {
          buf = buf.slice(0, actual);
        }
        return buf;
      }
      function fromArrayLike(array) {
        const length = array.length < 0 ? 0 : checked(array.length) | 0;
        const buf = createBuffer(length);
        for (let i = 0; i < length; i += 1) {
          buf[i] = array[i] & 255;
        }
        return buf;
      }
      function fromArrayView(arrayView) {
        if (isInstance(arrayView, Uint8Array)) {
          const copy = new Uint8Array(arrayView);
          return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
        }
        return fromArrayLike(arrayView);
      }
      function fromArrayBuffer(array, byteOffset, length) {
        if (byteOffset < 0 || array.byteLength < byteOffset) {
          throw new RangeError('"offset" is outside of buffer bounds');
        }
        if (array.byteLength < byteOffset + (length || 0)) {
          throw new RangeError('"length" is outside of buffer bounds');
        }
        let buf;
        if (byteOffset === void 0 && length === void 0) {
          buf = new Uint8Array(array);
        } else if (length === void 0) {
          buf = new Uint8Array(array, byteOffset);
        } else {
          buf = new Uint8Array(array, byteOffset, length);
        }
        Object.setPrototypeOf(buf, Buffer4.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer4.isBuffer(obj)) {
          const len = checked(obj.length) | 0;
          const buf = createBuffer(len);
          if (buf.length === 0) {
            return buf;
          }
          obj.copy(buf, 0, 0, len);
          return buf;
        }
        if (obj.length !== void 0) {
          if (typeof obj.length !== "number" || numberIsNaN(obj.length)) {
            return createBuffer(0);
          }
          return fromArrayLike(obj);
        }
        if (obj.type === "Buffer" && Array.isArray(obj.data)) {
          return fromArrayLike(obj.data);
        }
      }
      function checked(length) {
        if (length >= K_MAX_LENGTH) {
          throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
        }
        return length | 0;
      }
      function SlowBuffer(length) {
        if (+length != length) {
          length = 0;
        }
        return Buffer4.alloc(+length);
      }
      Buffer4.isBuffer = function isBuffer(b) {
        return b != null && b._isBuffer === true && b !== Buffer4.prototype;
      };
      Buffer4.compare = function compare3(a, b) {
        if (isInstance(a, Uint8Array)) a = Buffer4.from(a, a.offset, a.byteLength);
        if (isInstance(b, Uint8Array)) b = Buffer4.from(b, b.offset, b.byteLength);
        if (!Buffer4.isBuffer(a) || !Buffer4.isBuffer(b)) {
          throw new TypeError(
            'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
          );
        }
        if (a === b) return 0;
        let x = a.length;
        let y = b.length;
        for (let i = 0, len = Math.min(x, y); i < len; ++i) {
          if (a[i] !== b[i]) {
            x = a[i];
            y = b[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      Buffer4.isEncoding = function isEncoding(encoding) {
        switch (String(encoding).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      Buffer4.concat = function concat(list, length) {
        if (!Array.isArray(list)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list.length === 0) {
          return Buffer4.alloc(0);
        }
        let i;
        if (length === void 0) {
          length = 0;
          for (i = 0; i < list.length; ++i) {
            length += list[i].length;
          }
        }
        const buffer = Buffer4.allocUnsafe(length);
        let pos = 0;
        for (i = 0; i < list.length; ++i) {
          let buf = list[i];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer.length) {
              if (!Buffer4.isBuffer(buf)) buf = Buffer4.from(buf);
              buf.copy(buffer, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer,
                buf,
                pos
              );
            }
          } else if (!Buffer4.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer, pos);
          }
          pos += buf.length;
        }
        return buffer;
      };
      function byteLength(string, encoding) {
        if (Buffer4.isBuffer(string)) {
          return string.length;
        }
        if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
          return string.byteLength;
        }
        if (typeof string !== "string") {
          throw new TypeError(
            'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
          );
        }
        const len = string.length;
        const mustMatch = arguments.length > 2 && arguments[2] === true;
        if (!mustMatch && len === 0) return 0;
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "ascii":
            case "latin1":
            case "binary":
              return len;
            case "utf8":
            case "utf-8":
              return utf8ToBytes(string).length;
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return len * 2;
            case "hex":
              return len >>> 1;
            case "base64":
              return base64ToBytes(string).length;
            default:
              if (loweredCase) {
                return mustMatch ? -1 : utf8ToBytes(string).length;
              }
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer4.byteLength = byteLength;
      function slowToString(encoding, start, end) {
        let loweredCase = false;
        if (start === void 0 || start < 0) {
          start = 0;
        }
        if (start > this.length) {
          return "";
        }
        if (end === void 0 || end > this.length) {
          end = this.length;
        }
        if (end <= 0) {
          return "";
        }
        end >>>= 0;
        start >>>= 0;
        if (end <= start) {
          return "";
        }
        if (!encoding) encoding = "utf8";
        while (true) {
          switch (encoding) {
            case "hex":
              return hexSlice(this, start, end);
            case "utf8":
            case "utf-8":
              return utf8Slice(this, start, end);
            case "ascii":
              return asciiSlice(this, start, end);
            case "latin1":
            case "binary":
              return latin1Slice(this, start, end);
            case "base64":
              return base64Slice(this, start, end);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return utf16leSlice(this, start, end);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = (encoding + "").toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer4.prototype._isBuffer = true;
      function swap(b, n, m) {
        const i = b[n];
        b[n] = b[m];
        b[m] = i;
      }
      Buffer4.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i = 0; i < len; i += 2) {
          swap(this, i, i + 1);
        }
        return this;
      };
      Buffer4.prototype.swap32 = function swap32() {
        const len = this.length;
        if (len % 4 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 32-bits");
        }
        for (let i = 0; i < len; i += 4) {
          swap(this, i, i + 3);
          swap(this, i + 1, i + 2);
        }
        return this;
      };
      Buffer4.prototype.swap64 = function swap64() {
        const len = this.length;
        if (len % 8 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 64-bits");
        }
        for (let i = 0; i < len; i += 8) {
          swap(this, i, i + 7);
          swap(this, i + 1, i + 6);
          swap(this, i + 2, i + 5);
          swap(this, i + 3, i + 4);
        }
        return this;
      };
      Buffer4.prototype.toString = function toString() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer4.prototype.toLocaleString = Buffer4.prototype.toString;
      Buffer4.prototype.equals = function equals(b) {
        if (!Buffer4.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
        if (this === b) return true;
        return Buffer4.compare(this, b) === 0;
      };
      Buffer4.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer4.prototype[customInspectSymbol] = Buffer4.prototype.inspect;
      }
      Buffer4.prototype.compare = function compare3(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer4.from(target, target.offset, target.byteLength);
        }
        if (!Buffer4.isBuffer(target)) {
          throw new TypeError(
            'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
          );
        }
        if (start === void 0) {
          start = 0;
        }
        if (end === void 0) {
          end = target ? target.length : 0;
        }
        if (thisStart === void 0) {
          thisStart = 0;
        }
        if (thisEnd === void 0) {
          thisEnd = this.length;
        }
        if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
          throw new RangeError("out of range index");
        }
        if (thisStart >= thisEnd && start >= end) {
          return 0;
        }
        if (thisStart >= thisEnd) {
          return -1;
        }
        if (start >= end) {
          return 1;
        }
        start >>>= 0;
        end >>>= 0;
        thisStart >>>= 0;
        thisEnd >>>= 0;
        if (this === target) return 0;
        let x = thisEnd - thisStart;
        let y = end - start;
        const len = Math.min(x, y);
        const thisCopy = this.slice(thisStart, thisEnd);
        const targetCopy = target.slice(start, end);
        for (let i = 0; i < len; ++i) {
          if (thisCopy[i] !== targetCopy[i]) {
            x = thisCopy[i];
            y = targetCopy[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
        if (buffer.length === 0) return -1;
        if (typeof byteOffset === "string") {
          encoding = byteOffset;
          byteOffset = 0;
        } else if (byteOffset > 2147483647) {
          byteOffset = 2147483647;
        } else if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
        byteOffset = +byteOffset;
        if (numberIsNaN(byteOffset)) {
          byteOffset = dir ? 0 : buffer.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer.length + byteOffset;
        if (byteOffset >= buffer.length) {
          if (dir) return -1;
          else byteOffset = buffer.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer4.from(val, encoding);
        }
        if (Buffer4.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
        }
        throw new TypeError("val must be string, number or Buffer");
      }
      function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
        let indexSize = 1;
        let arrLength = arr.length;
        let valLength = val.length;
        if (encoding !== void 0) {
          encoding = String(encoding).toLowerCase();
          if (encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le") {
            if (arr.length < 2 || val.length < 2) {
              return -1;
            }
            indexSize = 2;
            arrLength /= 2;
            valLength /= 2;
            byteOffset /= 2;
          }
        }
        function read(buf, i2) {
          if (indexSize === 1) {
            return buf[i2];
          } else {
            return buf.readUInt16BE(i2 * indexSize);
          }
        }
        let i;
        if (dir) {
          let foundIndex = -1;
          for (i = byteOffset; i < arrLength; i++) {
            if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
              if (foundIndex === -1) foundIndex = i;
              if (i - foundIndex + 1 === valLength) return foundIndex * indexSize;
            } else {
              if (foundIndex !== -1) i -= i - foundIndex;
              foundIndex = -1;
            }
          }
        } else {
          if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
          for (i = byteOffset; i >= 0; i--) {
            let found = true;
            for (let j = 0; j < valLength; j++) {
              if (read(arr, i + j) !== read(val, j)) {
                found = false;
                break;
              }
            }
            if (found) return i;
          }
        }
        return -1;
      }
      Buffer4.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer4.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer4.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
      };
      function hexWrite(buf, string, offset, length) {
        offset = Number(offset) || 0;
        const remaining = buf.length - offset;
        if (!length) {
          length = remaining;
        } else {
          length = Number(length);
          if (length > remaining) {
            length = remaining;
          }
        }
        const strLen = string.length;
        if (length > strLen / 2) {
          length = strLen / 2;
        }
        let i;
        for (i = 0; i < length; ++i) {
          const parsed = parseInt(string.substr(i * 2, 2), 16);
          if (numberIsNaN(parsed)) return i;
          buf[offset + i] = parsed;
        }
        return i;
      }
      function utf8Write(buf, string, offset, length) {
        return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
      }
      function asciiWrite(buf, string, offset, length) {
        return blitBuffer(asciiToBytes(string), buf, offset, length);
      }
      function base64Write(buf, string, offset, length) {
        return blitBuffer(base64ToBytes(string), buf, offset, length);
      }
      function ucs2Write(buf, string, offset, length) {
        return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
      }
      Buffer4.prototype.write = function write(string, offset, length, encoding) {
        if (offset === void 0) {
          encoding = "utf8";
          length = this.length;
          offset = 0;
        } else if (length === void 0 && typeof offset === "string") {
          encoding = offset;
          length = this.length;
          offset = 0;
        } else if (isFinite(offset)) {
          offset = offset >>> 0;
          if (isFinite(length)) {
            length = length >>> 0;
            if (encoding === void 0) encoding = "utf8";
          } else {
            encoding = length;
            length = void 0;
          }
        } else {
          throw new Error(
            "Buffer.write(string, encoding, offset[, length]) is no longer supported"
          );
        }
        const remaining = this.length - offset;
        if (length === void 0 || length > remaining) length = remaining;
        if (string.length > 0 && (length < 0 || offset < 0) || offset > this.length) {
          throw new RangeError("Attempt to write outside buffer bounds");
        }
        if (!encoding) encoding = "utf8";
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "hex":
              return hexWrite(this, string, offset, length);
            case "utf8":
            case "utf-8":
              return utf8Write(this, string, offset, length);
            case "ascii":
            case "latin1":
            case "binary":
              return asciiWrite(this, string, offset, length);
            case "base64":
              return base64Write(this, string, offset, length);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return ucs2Write(this, string, offset, length);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      };
      Buffer4.prototype.toJSON = function toJSON() {
        return {
          type: "Buffer",
          data: Array.prototype.slice.call(this._arr || this, 0)
        };
      };
      function base64Slice(buf, start, end) {
        if (start === 0 && end === buf.length) {
          return base64.fromByteArray(buf);
        } else {
          return base64.fromByteArray(buf.slice(start, end));
        }
      }
      function utf8Slice(buf, start, end) {
        end = Math.min(buf.length, end);
        const res = [];
        let i = start;
        while (i < end) {
          const firstByte = buf[i];
          let codePoint = null;
          let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
          if (i + bytesPerSequence <= end) {
            let secondByte, thirdByte, fourthByte, tempCodePoint;
            switch (bytesPerSequence) {
              case 1:
                if (firstByte < 128) {
                  codePoint = firstByte;
                }
                break;
              case 2:
                secondByte = buf[i + 1];
                if ((secondByte & 192) === 128) {
                  tempCodePoint = (firstByte & 31) << 6 | secondByte & 63;
                  if (tempCodePoint > 127) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 3:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63;
                  if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 4:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                fourthByte = buf[i + 3];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63;
                  if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                    codePoint = tempCodePoint;
                  }
                }
            }
          }
          if (codePoint === null) {
            codePoint = 65533;
            bytesPerSequence = 1;
          } else if (codePoint > 65535) {
            codePoint -= 65536;
            res.push(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          res.push(codePoint);
          i += bytesPerSequence;
        }
        return decodeCodePointsArray(res);
      }
      var MAX_ARGUMENTS_LENGTH = 4096;
      function decodeCodePointsArray(codePoints) {
        const len = codePoints.length;
        if (len <= MAX_ARGUMENTS_LENGTH) {
          return String.fromCharCode.apply(String, codePoints);
        }
        let res = "";
        let i = 0;
        while (i < len) {
          res += String.fromCharCode.apply(
            String,
            codePoints.slice(i, i += MAX_ARGUMENTS_LENGTH)
          );
        }
        return res;
      }
      function asciiSlice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i] & 127);
        }
        return ret;
      }
      function latin1Slice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i]);
        }
        return ret;
      }
      function hexSlice(buf, start, end) {
        const len = buf.length;
        if (!start || start < 0) start = 0;
        if (!end || end < 0 || end > len) end = len;
        let out = "";
        for (let i = start; i < end; ++i) {
          out += hexSliceLookupTable[buf[i]];
        }
        return out;
      }
      function utf16leSlice(buf, start, end) {
        const bytes = buf.slice(start, end);
        let res = "";
        for (let i = 0; i < bytes.length - 1; i += 2) {
          res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
        }
        return res;
      }
      Buffer4.prototype.slice = function slice(start, end) {
        const len = this.length;
        start = ~~start;
        end = end === void 0 ? len : ~~end;
        if (start < 0) {
          start += len;
          if (start < 0) start = 0;
        } else if (start > len) {
          start = len;
        }
        if (end < 0) {
          end += len;
          if (end < 0) end = 0;
        } else if (end > len) {
          end = len;
        }
        if (end < start) end = start;
        const newBuf = this.subarray(start, end);
        Object.setPrototypeOf(newBuf, Buffer4.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer4.prototype.readUintLE = Buffer4.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        return val;
      };
      Buffer4.prototype.readUintBE = Buffer4.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          checkOffset(offset, byteLength2, this.length);
        }
        let val = this[offset + --byteLength2];
        let mul = 1;
        while (byteLength2 > 0 && (mul *= 256)) {
          val += this[offset + --byteLength2] * mul;
        }
        return val;
      };
      Buffer4.prototype.readUint8 = Buffer4.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer4.prototype.readUint16LE = Buffer4.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer4.prototype.readUint16BE = Buffer4.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer4.prototype.readUint32LE = Buffer4.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer4.prototype.readUint32BE = Buffer4.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer4.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const lo = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
        const hi = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
        return BigInt(lo) + (BigInt(hi) << BigInt(32));
      });
      Buffer4.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const hi = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        const lo = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
        return (BigInt(hi) << BigInt(32)) + BigInt(lo);
      });
      Buffer4.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer4.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let i = byteLength2;
        let mul = 1;
        let val = this[offset + --i];
        while (i > 0 && (mul *= 256)) {
          val += this[offset + --i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer4.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer4.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer4.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer4.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer4.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer4.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
        return (BigInt(val) << BigInt(32)) + BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24);
      });
      Buffer4.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = (first << 24) + // Overflow
        this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        return (BigInt(val) << BigInt(32)) + BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last);
      });
      Buffer4.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer4.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer4.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer4.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer4.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer4.prototype.writeUintLE = Buffer4.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let mul = 1;
        let i = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer4.prototype.writeUintBE = Buffer4.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer4.prototype.writeUint8 = Buffer4.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer4.prototype.writeUint16LE = Buffer4.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer4.prototype.writeUint16BE = Buffer4.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer4.prototype.writeUint32LE = Buffer4.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer4.prototype.writeUint32BE = Buffer4.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      function wrtBigUInt64LE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        return offset;
      }
      function wrtBigUInt64BE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset + 7] = lo;
        lo = lo >> 8;
        buf[offset + 6] = lo;
        lo = lo >> 8;
        buf[offset + 5] = lo;
        lo = lo >> 8;
        buf[offset + 4] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset + 3] = hi;
        hi = hi >> 8;
        buf[offset + 2] = hi;
        hi = hi >> 8;
        buf[offset + 1] = hi;
        hi = hi >> 8;
        buf[offset] = hi;
        return offset + 8;
      }
      Buffer4.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer4.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer4.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = 0;
        let mul = 1;
        let sub = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i - 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer4.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        let sub = 0;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i + 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer4.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer4.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer4.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer4.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer4.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        if (value < 0) value = 4294967295 + value + 1;
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      Buffer4.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer4.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function checkIEEE754(buf, value, offset, ext, max, min) {
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
        if (offset < 0) throw new RangeError("Index out of range");
      }
      function writeFloat(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
        }
        ieee754.write(buf, value, offset, littleEndian, 23, 4);
        return offset + 4;
      }
      Buffer4.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer4.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
        return writeFloat(this, value, offset, false, noAssert);
      };
      function writeDouble(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
        }
        ieee754.write(buf, value, offset, littleEndian, 52, 8);
        return offset + 8;
      }
      Buffer4.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer4.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer4.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer4.isBuffer(target)) throw new TypeError("argument should be a Buffer");
        if (!start) start = 0;
        if (!end && end !== 0) end = this.length;
        if (targetStart >= target.length) targetStart = target.length;
        if (!targetStart) targetStart = 0;
        if (end > 0 && end < start) end = start;
        if (end === start) return 0;
        if (target.length === 0 || this.length === 0) return 0;
        if (targetStart < 0) {
          throw new RangeError("targetStart out of bounds");
        }
        if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
        if (end < 0) throw new RangeError("sourceEnd out of bounds");
        if (end > this.length) end = this.length;
        if (target.length - targetStart < end - start) {
          end = target.length - targetStart + start;
        }
        const len = end - start;
        if (this === target && typeof Uint8Array.prototype.copyWithin === "function") {
          this.copyWithin(targetStart, start, end);
        } else {
          Uint8Array.prototype.set.call(
            target,
            this.subarray(start, end),
            targetStart
          );
        }
        return len;
      };
      Buffer4.prototype.fill = function fill(val, start, end, encoding) {
        if (typeof val === "string") {
          if (typeof start === "string") {
            encoding = start;
            start = 0;
            end = this.length;
          } else if (typeof end === "string") {
            encoding = end;
            end = this.length;
          }
          if (encoding !== void 0 && typeof encoding !== "string") {
            throw new TypeError("encoding must be a string");
          }
          if (typeof encoding === "string" && !Buffer4.isEncoding(encoding)) {
            throw new TypeError("Unknown encoding: " + encoding);
          }
          if (val.length === 1) {
            const code = val.charCodeAt(0);
            if (encoding === "utf8" && code < 128 || encoding === "latin1") {
              val = code;
            }
          }
        } else if (typeof val === "number") {
          val = val & 255;
        } else if (typeof val === "boolean") {
          val = Number(val);
        }
        if (start < 0 || this.length < start || this.length < end) {
          throw new RangeError("Out of range index");
        }
        if (end <= start) {
          return this;
        }
        start = start >>> 0;
        end = end === void 0 ? this.length : end >>> 0;
        if (!val) val = 0;
        let i;
        if (typeof val === "number") {
          for (i = start; i < end; ++i) {
            this[i] = val;
          }
        } else {
          const bytes = Buffer4.isBuffer(val) ? val : Buffer4.from(val, encoding);
          const len = bytes.length;
          if (len === 0) {
            throw new TypeError('The value "' + val + '" is invalid for argument "value"');
          }
          for (i = 0; i < end - start; ++i) {
            this[i + start] = bytes[i % len];
          }
        }
        return this;
      };
      var errors = {};
      function E(sym, getMessage, Base) {
        errors[sym] = class NodeError extends Base {
          constructor() {
            super();
            Object.defineProperty(this, "message", {
              value: getMessage.apply(this, arguments),
              writable: true,
              configurable: true
            });
            this.name = `${this.name} [${sym}]`;
            this.stack;
            delete this.name;
          }
          get code() {
            return sym;
          }
          set code(value) {
            Object.defineProperty(this, "code", {
              configurable: true,
              enumerable: true,
              value,
              writable: true
            });
          }
          toString() {
            return `${this.name} [${sym}]: ${this.message}`;
          }
        };
      }
      E(
        "ERR_BUFFER_OUT_OF_BOUNDS",
        function(name) {
          if (name) {
            return `${name} is outside of buffer bounds`;
          }
          return "Attempt to access memory outside buffer bounds";
        },
        RangeError
      );
      E(
        "ERR_INVALID_ARG_TYPE",
        function(name, actual) {
          return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
        },
        TypeError
      );
      E(
        "ERR_OUT_OF_RANGE",
        function(str, range, input) {
          let msg = `The value of "${str}" is out of range.`;
          let received = input;
          if (Number.isInteger(input) && Math.abs(input) > 2 ** 32) {
            received = addNumericalSeparator(String(input));
          } else if (typeof input === "bigint") {
            received = String(input);
            if (input > BigInt(2) ** BigInt(32) || input < -(BigInt(2) ** BigInt(32))) {
              received = addNumericalSeparator(received);
            }
            received += "n";
          }
          msg += ` It must be ${range}. Received ${received}`;
          return msg;
        },
        RangeError
      );
      function addNumericalSeparator(val) {
        let res = "";
        let i = val.length;
        const start = val[0] === "-" ? 1 : 0;
        for (; i >= start + 4; i -= 3) {
          res = `_${val.slice(i - 3, i)}${res}`;
        }
        return `${val.slice(0, i)}${res}`;
      }
      function checkBounds(buf, offset, byteLength2) {
        validateNumber(offset, "offset");
        if (buf[offset] === void 0 || buf[offset + byteLength2] === void 0) {
          boundsError(offset, buf.length - (byteLength2 + 1));
        }
      }
      function checkIntBI(value, min, max, buf, offset, byteLength2) {
        if (value > max || value < min) {
          const n = typeof min === "bigint" ? "n" : "";
          let range;
          if (byteLength2 > 3) {
            if (min === 0 || min === BigInt(0)) {
              range = `>= 0${n} and < 2${n} ** ${(byteLength2 + 1) * 8}${n}`;
            } else {
              range = `>= -(2${n} ** ${(byteLength2 + 1) * 8 - 1}${n}) and < 2 ** ${(byteLength2 + 1) * 8 - 1}${n}`;
            }
          } else {
            range = `>= ${min}${n} and <= ${max}${n}`;
          }
          throw new errors.ERR_OUT_OF_RANGE("value", range, value);
        }
        checkBounds(buf, offset, byteLength2);
      }
      function validateNumber(value, name) {
        if (typeof value !== "number") {
          throw new errors.ERR_INVALID_ARG_TYPE(name, "number", value);
        }
      }
      function boundsError(value, length, type) {
        if (Math.floor(value) !== value) {
          validateNumber(value, type);
          throw new errors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value);
        }
        if (length < 0) {
          throw new errors.ERR_BUFFER_OUT_OF_BOUNDS();
        }
        throw new errors.ERR_OUT_OF_RANGE(
          type || "offset",
          `>= ${type ? 1 : 0} and <= ${length}`,
          value
        );
      }
      var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
      function base64clean(str) {
        str = str.split("=")[0];
        str = str.trim().replace(INVALID_BASE64_RE, "");
        if (str.length < 2) return "";
        while (str.length % 4 !== 0) {
          str = str + "=";
        }
        return str;
      }
      function utf8ToBytes(string, units) {
        units = units || Infinity;
        let codePoint;
        const length = string.length;
        let leadSurrogate = null;
        const bytes = [];
        for (let i = 0; i < length; ++i) {
          codePoint = string.charCodeAt(i);
          if (codePoint > 55295 && codePoint < 57344) {
            if (!leadSurrogate) {
              if (codePoint > 56319) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              } else if (i + 1 === length) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              }
              leadSurrogate = codePoint;
              continue;
            }
            if (codePoint < 56320) {
              if ((units -= 3) > -1) bytes.push(239, 191, 189);
              leadSurrogate = codePoint;
              continue;
            }
            codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
          } else if (leadSurrogate) {
            if ((units -= 3) > -1) bytes.push(239, 191, 189);
          }
          leadSurrogate = null;
          if (codePoint < 128) {
            if ((units -= 1) < 0) break;
            bytes.push(codePoint);
          } else if (codePoint < 2048) {
            if ((units -= 2) < 0) break;
            bytes.push(
              codePoint >> 6 | 192,
              codePoint & 63 | 128
            );
          } else if (codePoint < 65536) {
            if ((units -= 3) < 0) break;
            bytes.push(
              codePoint >> 12 | 224,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else if (codePoint < 1114112) {
            if ((units -= 4) < 0) break;
            bytes.push(
              codePoint >> 18 | 240,
              codePoint >> 12 & 63 | 128,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else {
            throw new Error("Invalid code point");
          }
        }
        return bytes;
      }
      function asciiToBytes(str) {
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          byteArray.push(str.charCodeAt(i) & 255);
        }
        return byteArray;
      }
      function utf16leToBytes(str, units) {
        let c, hi, lo;
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          if ((units -= 2) < 0) break;
          c = str.charCodeAt(i);
          hi = c >> 8;
          lo = c % 256;
          byteArray.push(lo);
          byteArray.push(hi);
        }
        return byteArray;
      }
      function base64ToBytes(str) {
        return base64.toByteArray(base64clean(str));
      }
      function blitBuffer(src, dst, offset, length) {
        let i;
        for (i = 0; i < length; ++i) {
          if (i + offset >= dst.length || i >= src.length) break;
          dst[i + offset] = src[i];
        }
        return i;
      }
      function isInstance(obj, type) {
        return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
      }
      function numberIsNaN(obj) {
        return obj !== obj;
      }
      var hexSliceLookupTable = (function() {
        const alphabet = "0123456789abcdef";
        const table = new Array(256);
        for (let i = 0; i < 16; ++i) {
          const i16 = i * 16;
          for (let j = 0; j < 16; ++j) {
            table[i16 + j] = alphabet[i] + alphabet[j];
          }
        }
        return table;
      })();
      function defineBigIntMethod(fn) {
        return typeof BigInt === "undefined" ? BufferBigIntNotDefined : fn;
      }
      function BufferBigIntNotDefined() {
        throw new Error("BigInt not supported");
      }
    }
  });

  // shims/process.js
  var require_process = __commonJS({
    "shims/process.js"(exports, module) {
      "use strict";
      init_inject();
      var listeners = {};
      module.exports = {
        env: {},
        platform: "web",
        arch: "web",
        version: "v0",
        versions: { node: "web" },
        argv: [],
        execPath: "",
        pid: 1,
        cwd: () => "/kbg",
        exit: (c) => {
          throw new Error("伺服器程式要求結束（" + c + "）");
        },
        on(ev, fn) {
          (listeners[ev] = listeners[ev] || []).push(fn);
          return this;
        },
        once(ev, fn) {
          return this.on(ev, fn);
        },
        off() {
          return this;
        },
        removeListener() {
          return this;
        },
        emit(ev, ...a) {
          (listeners[ev] || []).forEach((f) => f(...a));
        },
        nextTick: (fn, ...a) => queueMicrotask(() => fn(...a)),
        memoryUsage: () => ({ rss: 0, heapUsed: 0, heapTotal: 0 }),
        hrtime: Object.assign(() => {
          const t = performance.now();
          return [Math.floor(t / 1e3), Math.floor(t % 1e3 * 1e6)];
        }, { bigint: () => BigInt(Math.floor(performance.now() * 1e6)) }),
        uptime: () => performance.now() / 1e3,
        emitWarning() {
        },
        _listeners: listeners
      };
    }
  });

  // shims/inject.js
  var import_buffer, import_process;
  var init_inject = __esm({
    "shims/inject.js"() {
      import_buffer = __toESM(require_buffer());
      import_process = __toESM(require_process());
    }
  });

  // node_modules/path-browserify/index.js
  var require_path_browserify = __commonJS({
    "node_modules/path-browserify/index.js"(exports, module) {
      "use strict";
      init_inject();
      function assertPath(path) {
        if (typeof path !== "string") {
          throw new TypeError("Path must be a string. Received " + JSON.stringify(path));
        }
      }
      function normalizeStringPosix(path, allowAboveRoot) {
        var res = "";
        var lastSegmentLength = 0;
        var lastSlash = -1;
        var dots = 0;
        var code;
        for (var i = 0; i <= path.length; ++i) {
          if (i < path.length)
            code = path.charCodeAt(i);
          else if (code === 47)
            break;
          else
            code = 47;
          if (code === 47) {
            if (lastSlash === i - 1 || dots === 1) {
            } else if (lastSlash !== i - 1 && dots === 2) {
              if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
                if (res.length > 2) {
                  var lastSlashIndex = res.lastIndexOf("/");
                  if (lastSlashIndex !== res.length - 1) {
                    if (lastSlashIndex === -1) {
                      res = "";
                      lastSegmentLength = 0;
                    } else {
                      res = res.slice(0, lastSlashIndex);
                      lastSegmentLength = res.length - 1 - res.lastIndexOf("/");
                    }
                    lastSlash = i;
                    dots = 0;
                    continue;
                  }
                } else if (res.length === 2 || res.length === 1) {
                  res = "";
                  lastSegmentLength = 0;
                  lastSlash = i;
                  dots = 0;
                  continue;
                }
              }
              if (allowAboveRoot) {
                if (res.length > 0)
                  res += "/..";
                else
                  res = "..";
                lastSegmentLength = 2;
              }
            } else {
              if (res.length > 0)
                res += "/" + path.slice(lastSlash + 1, i);
              else
                res = path.slice(lastSlash + 1, i);
              lastSegmentLength = i - lastSlash - 1;
            }
            lastSlash = i;
            dots = 0;
          } else if (code === 46 && dots !== -1) {
            ++dots;
          } else {
            dots = -1;
          }
        }
        return res;
      }
      function _format(sep, pathObject) {
        var dir = pathObject.dir || pathObject.root;
        var base = pathObject.base || (pathObject.name || "") + (pathObject.ext || "");
        if (!dir) {
          return base;
        }
        if (dir === pathObject.root) {
          return dir + base;
        }
        return dir + sep + base;
      }
      var posix = {
        // path.resolve([from ...], to)
        resolve: function resolve() {
          var resolvedPath = "";
          var resolvedAbsolute = false;
          var cwd;
          for (var i = arguments.length - 1; i >= -1 && !resolvedAbsolute; i--) {
            var path;
            if (i >= 0)
              path = arguments[i];
            else {
              if (cwd === void 0)
                cwd = import_process.default.cwd();
              path = cwd;
            }
            assertPath(path);
            if (path.length === 0) {
              continue;
            }
            resolvedPath = path + "/" + resolvedPath;
            resolvedAbsolute = path.charCodeAt(0) === 47;
          }
          resolvedPath = normalizeStringPosix(resolvedPath, !resolvedAbsolute);
          if (resolvedAbsolute) {
            if (resolvedPath.length > 0)
              return "/" + resolvedPath;
            else
              return "/";
          } else if (resolvedPath.length > 0) {
            return resolvedPath;
          } else {
            return ".";
          }
        },
        normalize: function normalize(path) {
          assertPath(path);
          if (path.length === 0) return ".";
          var isAbsolute = path.charCodeAt(0) === 47;
          var trailingSeparator = path.charCodeAt(path.length - 1) === 47;
          path = normalizeStringPosix(path, !isAbsolute);
          if (path.length === 0 && !isAbsolute) path = ".";
          if (path.length > 0 && trailingSeparator) path += "/";
          if (isAbsolute) return "/" + path;
          return path;
        },
        isAbsolute: function isAbsolute(path) {
          assertPath(path);
          return path.length > 0 && path.charCodeAt(0) === 47;
        },
        join: function join() {
          if (arguments.length === 0)
            return ".";
          var joined;
          for (var i = 0; i < arguments.length; ++i) {
            var arg = arguments[i];
            assertPath(arg);
            if (arg.length > 0) {
              if (joined === void 0)
                joined = arg;
              else
                joined += "/" + arg;
            }
          }
          if (joined === void 0)
            return ".";
          return posix.normalize(joined);
        },
        relative: function relative(from, to) {
          assertPath(from);
          assertPath(to);
          if (from === to) return "";
          from = posix.resolve(from);
          to = posix.resolve(to);
          if (from === to) return "";
          var fromStart = 1;
          for (; fromStart < from.length; ++fromStart) {
            if (from.charCodeAt(fromStart) !== 47)
              break;
          }
          var fromEnd = from.length;
          var fromLen = fromEnd - fromStart;
          var toStart = 1;
          for (; toStart < to.length; ++toStart) {
            if (to.charCodeAt(toStart) !== 47)
              break;
          }
          var toEnd = to.length;
          var toLen = toEnd - toStart;
          var length = fromLen < toLen ? fromLen : toLen;
          var lastCommonSep = -1;
          var i = 0;
          for (; i <= length; ++i) {
            if (i === length) {
              if (toLen > length) {
                if (to.charCodeAt(toStart + i) === 47) {
                  return to.slice(toStart + i + 1);
                } else if (i === 0) {
                  return to.slice(toStart + i);
                }
              } else if (fromLen > length) {
                if (from.charCodeAt(fromStart + i) === 47) {
                  lastCommonSep = i;
                } else if (i === 0) {
                  lastCommonSep = 0;
                }
              }
              break;
            }
            var fromCode = from.charCodeAt(fromStart + i);
            var toCode = to.charCodeAt(toStart + i);
            if (fromCode !== toCode)
              break;
            else if (fromCode === 47)
              lastCommonSep = i;
          }
          var out = "";
          for (i = fromStart + lastCommonSep + 1; i <= fromEnd; ++i) {
            if (i === fromEnd || from.charCodeAt(i) === 47) {
              if (out.length === 0)
                out += "..";
              else
                out += "/..";
            }
          }
          if (out.length > 0)
            return out + to.slice(toStart + lastCommonSep);
          else {
            toStart += lastCommonSep;
            if (to.charCodeAt(toStart) === 47)
              ++toStart;
            return to.slice(toStart);
          }
        },
        _makeLong: function _makeLong(path) {
          return path;
        },
        dirname: function dirname(path) {
          assertPath(path);
          if (path.length === 0) return ".";
          var code = path.charCodeAt(0);
          var hasRoot = code === 47;
          var end = -1;
          var matchedSlash = true;
          for (var i = path.length - 1; i >= 1; --i) {
            code = path.charCodeAt(i);
            if (code === 47) {
              if (!matchedSlash) {
                end = i;
                break;
              }
            } else {
              matchedSlash = false;
            }
          }
          if (end === -1) return hasRoot ? "/" : ".";
          if (hasRoot && end === 1) return "//";
          return path.slice(0, end);
        },
        basename: function basename(path, ext) {
          if (ext !== void 0 && typeof ext !== "string") throw new TypeError('"ext" argument must be a string');
          assertPath(path);
          var start = 0;
          var end = -1;
          var matchedSlash = true;
          var i;
          if (ext !== void 0 && ext.length > 0 && ext.length <= path.length) {
            if (ext.length === path.length && ext === path) return "";
            var extIdx = ext.length - 1;
            var firstNonSlashEnd = -1;
            for (i = path.length - 1; i >= 0; --i) {
              var code = path.charCodeAt(i);
              if (code === 47) {
                if (!matchedSlash) {
                  start = i + 1;
                  break;
                }
              } else {
                if (firstNonSlashEnd === -1) {
                  matchedSlash = false;
                  firstNonSlashEnd = i + 1;
                }
                if (extIdx >= 0) {
                  if (code === ext.charCodeAt(extIdx)) {
                    if (--extIdx === -1) {
                      end = i;
                    }
                  } else {
                    extIdx = -1;
                    end = firstNonSlashEnd;
                  }
                }
              }
            }
            if (start === end) end = firstNonSlashEnd;
            else if (end === -1) end = path.length;
            return path.slice(start, end);
          } else {
            for (i = path.length - 1; i >= 0; --i) {
              if (path.charCodeAt(i) === 47) {
                if (!matchedSlash) {
                  start = i + 1;
                  break;
                }
              } else if (end === -1) {
                matchedSlash = false;
                end = i + 1;
              }
            }
            if (end === -1) return "";
            return path.slice(start, end);
          }
        },
        extname: function extname(path) {
          assertPath(path);
          var startDot = -1;
          var startPart = 0;
          var end = -1;
          var matchedSlash = true;
          var preDotState = 0;
          for (var i = path.length - 1; i >= 0; --i) {
            var code = path.charCodeAt(i);
            if (code === 47) {
              if (!matchedSlash) {
                startPart = i + 1;
                break;
              }
              continue;
            }
            if (end === -1) {
              matchedSlash = false;
              end = i + 1;
            }
            if (code === 46) {
              if (startDot === -1)
                startDot = i;
              else if (preDotState !== 1)
                preDotState = 1;
            } else if (startDot !== -1) {
              preDotState = -1;
            }
          }
          if (startDot === -1 || end === -1 || // We saw a non-dot character immediately before the dot
          preDotState === 0 || // The (right-most) trimmed path component is exactly '..'
          preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
            return "";
          }
          return path.slice(startDot, end);
        },
        format: function format(pathObject) {
          if (pathObject === null || typeof pathObject !== "object") {
            throw new TypeError('The "pathObject" argument must be of type Object. Received type ' + typeof pathObject);
          }
          return _format("/", pathObject);
        },
        parse: function parse2(path) {
          assertPath(path);
          var ret = { root: "", dir: "", base: "", ext: "", name: "" };
          if (path.length === 0) return ret;
          var code = path.charCodeAt(0);
          var isAbsolute = code === 47;
          var start;
          if (isAbsolute) {
            ret.root = "/";
            start = 1;
          } else {
            start = 0;
          }
          var startDot = -1;
          var startPart = 0;
          var end = -1;
          var matchedSlash = true;
          var i = path.length - 1;
          var preDotState = 0;
          for (; i >= start; --i) {
            code = path.charCodeAt(i);
            if (code === 47) {
              if (!matchedSlash) {
                startPart = i + 1;
                break;
              }
              continue;
            }
            if (end === -1) {
              matchedSlash = false;
              end = i + 1;
            }
            if (code === 46) {
              if (startDot === -1) startDot = i;
              else if (preDotState !== 1) preDotState = 1;
            } else if (startDot !== -1) {
              preDotState = -1;
            }
          }
          if (startDot === -1 || end === -1 || // We saw a non-dot character immediately before the dot
          preDotState === 0 || // The (right-most) trimmed path component is exactly '..'
          preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
            if (end !== -1) {
              if (startPart === 0 && isAbsolute) ret.base = ret.name = path.slice(1, end);
              else ret.base = ret.name = path.slice(startPart, end);
            }
          } else {
            if (startPart === 0 && isAbsolute) {
              ret.name = path.slice(1, startDot);
              ret.base = path.slice(1, end);
            } else {
              ret.name = path.slice(startPart, startDot);
              ret.base = path.slice(startPart, end);
            }
            ret.ext = path.slice(startDot, end);
          }
          if (startPart > 0) ret.dir = path.slice(0, startPart - 1);
          else if (isAbsolute) ret.dir = "/";
          return ret;
        },
        sep: "/",
        delimiter: ":",
        win32: null,
        posix: null
      };
      posix.posix = posix;
      module.exports = posix;
    }
  });

  // shims/fs.js
  var require_fs = __commonJS({
    "shims/fs.js"(exports, module) {
      "use strict";
      init_inject();
      var { Buffer: Buffer4 } = require_buffer();
      var path = require_path_browserify();
      var files = /* @__PURE__ */ new Map();
      var meta = /* @__PURE__ */ new Map();
      var dirs = /* @__PURE__ */ new Set(["/"]);
      var onWrite = () => {
      };
      var clock = 0;
      var norm = (p2) => path.resolve("/", String(p2));
      function addDirs(p2) {
        let d = path.dirname(p2);
        while (!dirs.has(d)) {
          dirs.add(d);
          const up = path.dirname(d);
          if (up === d) break;
          d = up;
        }
      }
      function stamp(p2, v) {
        clock = Math.max(Date.now(), clock + 1);
        meta.set(p2, { size: typeof v === "string" ? Buffer4.byteLength(v) : v.length, mtimeMs: clock });
      }
      function err(code, p2, op) {
        const e = new Error(`${code}: ${code === "ENOENT" ? "no such file or directory" : "not supported"}, ${op} '${p2}'`);
        e.code = code;
        e.path = p2;
        return e;
      }
      function toStore(data) {
        if (typeof data === "string") return data;
        if (data instanceof Uint8Array) return new Uint8Array(data);
        if (data instanceof ArrayBuffer) return new Uint8Array(data.slice(0));
        return String(data);
      }
      function mkStat(p2) {
        const isF = files.has(p2);
        if (!isF && !dirs.has(p2)) throw err("ENOENT", p2, "stat");
        const m = isF ? meta.get(p2) : { size: 0, mtimeMs: 0 };
        return {
          size: m.size,
          mtimeMs: m.mtimeMs,
          mtime: new Date(m.mtimeMs),
          ctime: new Date(m.mtimeMs),
          birthtime: new Date(m.mtimeMs),
          isDirectory: () => !isF,
          isFile: () => isF,
          isSymbolicLink: () => false
        };
      }
      var vfs2 = {
        _files: files,
        _setOnWrite(fn) {
          onWrite = fn;
        },
        _put(p2, data) {
          p2 = norm(p2);
          const v = toStore(data);
          files.set(p2, v);
          stamp(p2, v);
          addDirs(p2);
        },
        existsSync(p2) {
          p2 = norm(p2);
          return files.has(p2) || dirs.has(p2);
        },
        readFileSync(p2, opt) {
          p2 = norm(p2);
          if (!files.has(p2)) throw err(dirs.has(p2) ? "EISDIR" : "ENOENT", p2, "open");
          const enc = typeof opt === "string" ? opt : opt && opt.encoding;
          const v = files.get(p2);
          if (enc) return typeof v === "string" ? v : Buffer4.from(v).toString(enc);
          return typeof v === "string" ? Buffer4.from(v, "utf8") : Buffer4.from(v);
        },
        writeFileSync(p2, data) {
          p2 = norm(p2);
          const v = toStore(data);
          files.set(p2, v);
          stamp(p2, v);
          addDirs(p2);
          onWrite("write", p2, v);
        },
        appendFileSync(p2, data) {
          const cur = vfs2.existsSync(p2) ? vfs2.readFileSync(p2, "utf8") : "";
          vfs2.writeFileSync(p2, cur + String(data));
        },
        renameSync(a, b) {
          a = norm(a);
          b = norm(b);
          if (!files.has(a)) throw err("ENOENT", a, "rename");
          const v = files.get(a);
          files.delete(a);
          files.set(b, v);
          meta.set(b, meta.get(a));
          meta.delete(a);
          addDirs(b);
          onWrite("delete", a);
          onWrite("write", b, v);
        },
        copyFileSync(a, b) {
          a = norm(a);
          if (!files.has(a)) throw err("ENOENT", a, "copyfile");
          vfs2.writeFileSync(b, files.get(a));
        },
        unlinkSync(p2) {
          p2 = norm(p2);
          if (!files.has(p2)) throw err("ENOENT", p2, "unlink");
          files.delete(p2);
          meta.delete(p2);
          onWrite("delete", p2);
        },
        rmSync(p2, opt) {
          p2 = norm(p2);
          for (const k of [...files.keys()]) if (k === p2 || k.startsWith(p2 + "/")) {
            files.delete(k);
            meta.delete(k);
            onWrite("delete", k);
          }
          for (const d of [...dirs]) if (d === p2 || d.startsWith(p2 + "/")) dirs.delete(d);
        },
        rmdirSync(p2) {
          vfs2.rmSync(p2);
        },
        mkdirSync(p2) {
          p2 = norm(p2);
          addDirs(p2 + "/x");
        },
        readdirSync(p2, opt) {
          p2 = norm(p2);
          if (!dirs.has(p2)) throw err("ENOENT", p2, "scandir");
          const pre = p2 === "/" ? "/" : p2 + "/";
          const out = /* @__PURE__ */ new Map();
          for (const k of files.keys()) if (k.startsWith(pre)) {
            const rest = k.slice(pre.length);
            const name = rest.split("/")[0];
            if (!out.has(name)) out.set(name, rest.includes("/"));
          }
          for (const d of dirs) if (d.startsWith(pre)) {
            const name = d.slice(pre.length).split("/")[0];
            if (name) out.set(name, true);
          }
          const names = [...out.keys()].sort();
          if (opt && opt.withFileTypes) return names.map((name) => ({ name, isDirectory: () => out.get(name), isFile: () => !out.get(name), isSymbolicLink: () => false }));
          return names;
        },
        statSync(p2) {
          return mkStat(norm(p2));
        },
        lstatSync(p2) {
          return mkStat(norm(p2));
        },
        cpSync() {
          throw err("ENOTSUP", "", "cp");
        },
        createReadStream(p2) {
          throw err("ENOTSUP", p2, "createReadStream");
        },
        promises: {
          readFile: async (p2, o) => vfs2.readFileSync(p2, o),
          writeFile: async (p2, d) => vfs2.writeFileSync(p2, d),
          readdir: async (p2, o) => vfs2.readdirSync(p2, o),
          stat: async (p2) => vfs2.statSync(p2),
          mkdir: async (p2) => vfs2.mkdirSync(p2),
          rename: async (a, b) => vfs2.renameSync(a, b),
          unlink: async (p2) => vfs2.unlinkSync(p2),
          access: async (p2) => {
            if (!vfs2.existsSync(p2)) throw err("ENOENT", p2, "access");
          }
        }
      };
      module.exports = vfs2;
    }
  });

  // shims/http.js
  var require_http = __commonJS({
    "shims/http.js"(exports, module) {
      "use strict";
      init_inject();
      var listeners = [];
      function createServer(handler2) {
        const s = {
          handler: handler2,
          listening: false,
          _ev: {},
          once(ev, fn) {
            this._ev[ev] = fn;
            return this;
          },
          on(ev, fn) {
            this._ev[ev] = fn;
            return this;
          },
          listen(port, host, cb) {
            this.listening = true;
            if (typeof cb === "function") setTimeout(cb, 0);
            listeners.forEach((f) => f(this));
            return this;
          },
          close() {
            this.listening = false;
          },
          closeAllConnections() {
          }
        };
        return s;
      }
      function request() {
        throw new Error("網頁版不支援 http.request");
      }
      module.exports = { createServer, request, get: request, _onListen: (fn) => listeners.push(fn) };
    }
  });

  // src/idb.js
  var require_idb = __commonJS({
    "src/idb.js"(exports, module) {
      "use strict";
      init_inject();
      var DB = "kbg";
      var dbp = null;
      function open() {
        if (dbp) return dbp;
        dbp = new Promise((ok, no) => {
          const r = indexedDB.open(DB, 1);
          r.onupgradeneeded = () => {
            const d = r.result;
            for (const s of ["records", "pack", "meta"]) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s);
          };
          r.onsuccess = () => {
            const d = r.result;
            d.onversionchange = () => {
              d.close();
              dbp = null;
            };
            ok(d);
          };
          r.onerror = () => {
            dbp = null;
            no(r.error);
          };
          r.onblocked = () => console.warn("[kbg] IndexedDB 被其他分頁占住");
        });
        return dbp;
      }
      function tx(store, mode, fn) {
        return open().then((d) => new Promise((ok, no) => {
          const t = d.transaction(store, mode);
          const st = t.objectStore(store);
          let out;
          Promise.resolve(fn(st, (v) => {
            out = v;
          })).catch(no);
          t.oncomplete = () => ok(out);
          t.onerror = () => no(t.error);
          t.onabort = () => no(t.error || new Error("IndexedDB 交易中止"));
        }));
      }
      var get = (store, key) => tx(store, "readonly", (st, set) => {
        const r = st.get(key);
        r.onsuccess = () => set(r.result);
      });
      var put = (store, key, val) => tx(store, "readwrite", (st) => {
        st.put(val, key);
      });
      var del = (store, key) => tx(store, "readwrite", (st) => {
        st.delete(key);
      });
      var entries = (store) => tx(store, "readonly", (st, set) => {
        const out = [];
        const c = st.openCursor();
        c.onsuccess = () => {
          const cur = c.result;
          if (cur) {
            out.push([cur.key, cur.value]);
            cur.continue();
          } else set(out);
        };
      });
      var batch = (store, items) => tx(store, "readwrite", (st) => {
        for (const [k, v] of items) {
          if (v === null) st.delete(k);
          else st.put(v, k);
        }
      });
      module.exports = { open, get, put, del, entries, batch };
    }
  });

  // node_modules/fflate/lib/browser.cjs
  var require_browser = __commonJS({
    "node_modules/fflate/lib/browser.cjs"(exports) {
      "use strict";
      init_inject();
      exports.deflate = deflate;
      exports.deflateSync = deflateSync;
      exports.inflate = inflate;
      exports.inflateSync = inflateSync;
      exports.gzip = gzip;
      exports.compress = gzip;
      exports.gzipSync = gzipSync;
      exports.compressSync = gzipSync;
      exports.gunzip = gunzip;
      exports.gunzipSync = gunzipSync2;
      exports.zlib = zlib;
      exports.zlibSync = zlibSync;
      exports.unzlib = unzlib;
      exports.unzlibSync = unzlibSync;
      exports.gzip = gzip;
      exports.compress = gzip;
      exports.decompress = decompress;
      exports.decompressSync = decompressSync;
      exports.strToU8 = strToU8;
      exports.strFromU8 = strFromU8;
      exports.zip = zip;
      exports.zipSync = zipSync;
      exports.unzip = unzip;
      exports.unzipSync = unzipSync;
      var ch2 = {};
      var node_worker_1 = {};
      node_worker_1["default"] = (function(c, id, msg, cb) {
        var w = new Worker(ch2[id] || (ch2[id] = URL.createObjectURL(new Blob([
          c + ';addEventListener("error",function(e){e=e.error;postMessage({$e$:[e.message,e.code,e.stack]})})'
        ], { type: "text/javascript" }))));
        w.onmessage = function(e) {
          var d = e.data, ed = d.$e$;
          if (ed) {
            var err2 = new Error(ed[0]);
            err2["code"] = ed[1];
            err2.stack = ed[2];
            cb(err2, null);
          } else
            cb(null, d);
        };
        w.postMessage(msg);
        return w;
      });
      var u8 = Uint8Array;
      var u16 = Uint16Array;
      var i32 = Int32Array;
      var fleb = new u8([
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        2,
        2,
        2,
        2,
        3,
        3,
        3,
        3,
        4,
        4,
        4,
        4,
        5,
        5,
        5,
        5,
        0,
        /* unused */
        0,
        0,
        /* impossible */
        0
      ]);
      var fdeb = new u8([
        0,
        0,
        0,
        0,
        1,
        1,
        2,
        2,
        3,
        3,
        4,
        4,
        5,
        5,
        6,
        6,
        7,
        7,
        8,
        8,
        9,
        9,
        10,
        10,
        11,
        11,
        12,
        12,
        13,
        13,
        /* unused */
        0,
        0
      ]);
      var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
      var freb = function(eb, start) {
        var b = new u16(31);
        for (var i2 = 0; i2 < 31; ++i2) {
          b[i2] = start += 1 << eb[i2 - 1];
        }
        var r = new i32(b[30]);
        for (var i2 = 1; i2 < 30; ++i2) {
          for (var j = b[i2]; j < b[i2 + 1]; ++j) {
            r[j] = j - b[i2] << 5 | i2;
          }
        }
        return { b, r };
      };
      var _a = freb(fleb, 2);
      var fl = _a.b;
      var revfl = _a.r;
      fl[28] = 258, revfl[258] = 28;
      var _b = freb(fdeb, 0);
      var fd = _b.b;
      var revfd = _b.r;
      var rev = new u16(32768);
      for (i = 0; i < 32768; ++i) {
        x = (i & 43690) >> 1 | (i & 21845) << 1;
        x = (x & 52428) >> 2 | (x & 13107) << 2;
        x = (x & 61680) >> 4 | (x & 3855) << 4;
        rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
      }
      var x;
      var i;
      var hMap = (function(cd, mb, r) {
        var s = cd.length;
        var i2 = 0;
        var l = new u16(mb);
        for (; i2 < s; ++i2) {
          if (cd[i2])
            ++l[cd[i2] - 1];
        }
        var le = new u16(mb);
        for (i2 = 1; i2 < mb; ++i2) {
          le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
        }
        var co;
        if (r) {
          co = new u16(1 << mb);
          var rvb = 15 - mb;
          for (i2 = 0; i2 < s; ++i2) {
            if (cd[i2]) {
              var sv = i2 << 4 | cd[i2];
              var r_1 = mb - cd[i2];
              var v = le[cd[i2] - 1]++ << r_1;
              for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
                co[rev[v] >> rvb] = sv;
              }
            }
          }
        } else {
          co = new u16(s);
          for (i2 = 0; i2 < s; ++i2) {
            if (cd[i2]) {
              co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
            }
          }
        }
        return co;
      });
      var flt = new u8(288);
      for (i = 0; i < 144; ++i)
        flt[i] = 8;
      var i;
      for (i = 144; i < 256; ++i)
        flt[i] = 9;
      var i;
      for (i = 256; i < 280; ++i)
        flt[i] = 7;
      var i;
      for (i = 280; i < 288; ++i)
        flt[i] = 8;
      var i;
      var fdt = new u8(32);
      for (i = 0; i < 32; ++i)
        fdt[i] = 5;
      var i;
      var flm = /* @__PURE__ */ hMap(flt, 9, 0);
      var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
      var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
      var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
      var max = function(a) {
        var m = a[0];
        for (var i2 = 1; i2 < a.length; ++i2) {
          if (a[i2] > m)
            m = a[i2];
        }
        return m;
      };
      var bits = function(d, p2, m) {
        var o = p2 / 8 | 0;
        return (d[o] | d[o + 1] << 8) >> (p2 & 7) & m;
      };
      var bits16 = function(d, p2) {
        var o = p2 / 8 | 0;
        return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p2 & 7);
      };
      var shft = function(p2) {
        return (p2 + 7) / 8 | 0;
      };
      var slc = function(v, s, e) {
        if (s == null || s < 0)
          s = 0;
        if (e == null || e > v.length)
          e = v.length;
        return new u8(v.subarray(s, e));
      };
      exports.FlateErrorCode = {
        UnexpectedEOF: 0,
        InvalidBlockType: 1,
        InvalidLengthLiteral: 2,
        InvalidDistance: 3,
        StreamFinished: 4,
        NoStreamHandler: 5,
        InvalidHeader: 6,
        NoCallback: 7,
        InvalidUTF8: 8,
        InvalidExtraField: 9,
        InvalidDate: 10,
        FilenameTooLong: 11,
        StreamFinishing: 12,
        InvalidZipData: 13,
        UnknownCompressionMethod: 14,
        CommentTooLong: 15
      };
      var ec = [
        "unexpected EOF",
        "invalid block type",
        "invalid length/literal",
        "invalid distance",
        "stream finished",
        "no stream handler",
        ,
        // determined by compression function
        "no callback",
        "invalid UTF-8 data",
        "invalid extra field",
        "date not in range 1980-2099",
        "filename too long",
        "stream finishing",
        "invalid zip data",
        // determined by unknown compression method
        "comment too long"
      ];
      var err = function(ind, msg, nt) {
        var e = new Error(msg || ec[ind]);
        e.code = ind;
        if (Error.captureStackTrace)
          Error.captureStackTrace(e, err);
        if (!nt)
          throw e;
        return e;
      };
      var inflt = function(dat, st, buf, dict) {
        var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;
        var noBuf = !buf, fst = st.i;
        var resize = noBuf || fst != 2;
        var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
        if (!sl || final && !lm)
          return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
        if (noBuf)
          buf = new u8(sl * 3);
        var cbuf = function(l2) {
          var bl = buf.length;
          if (l2 > bl) {
            var nbuf = new u8(Math.max(bl * 2, l2));
            nbuf.set(buf);
            buf = nbuf;
          }
        };
        do {
          if (!lm) {
            final = bits(dat, pos, 1);
            var type = bits(dat, pos + 1, 3);
            pos += 3;
            if (!type) {
              var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
              if (t > sl) {
                if (fst)
                  err(0);
                break;
              }
              if (resize)
                cbuf(bt + l);
              buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt);
              st.b = bt += l, st.p = pos = t * 8, st.f = final;
              continue;
            } else if (type == 1)
              lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
            else if (type == 2) {
              var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
              var tl = hLit + bits(dat, pos + 5, 31) + 1;
              pos += 14;
              var ldt = new u8(tl);
              var clt = new u8(19);
              for (var i2 = 0; i2 < hcLen; ++i2) {
                clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
              }
              pos += hcLen * 3;
              var clb = max(clt), clbmsk = (1 << clb) - 1;
              var clm = hMap(clt, clb, 1);
              for (var i2 = 0; i2 < tl; ) {
                var r = clm[bits(dat, pos, clbmsk)];
                pos += r & 15;
                var s = r >> 4;
                if (s < 16) {
                  ldt[i2++] = s;
                } else {
                  var c = 0, n = 0;
                  if (s == 16)
                    n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
                  else if (s == 17)
                    n = 3 + bits(dat, pos, 7), pos += 3;
                  else if (s == 18)
                    n = 11 + bits(dat, pos, 127), pos += 7;
                  while (n--)
                    ldt[i2++] = c;
                }
              }
              var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
              lbt = max(lt);
              dbt = max(dt);
              lm = hMap(lt, lbt, 1);
              dm = hMap(dt, dbt, 1);
            } else
              err(1);
            if (pos > tbts) {
              if (fst)
                err(0);
              break;
            }
          }
          if (resize)
            cbuf(bt + 131072);
          var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
          var lpos = pos;
          for (; ; lpos = pos) {
            var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
            pos += c & 15;
            if (pos > tbts) {
              if (fst)
                err(0);
              break;
            }
            if (!c)
              err(2);
            if (sym < 256)
              buf[bt++] = sym;
            else if (sym == 256) {
              lpos = pos, lm = null;
              break;
            } else {
              var add3 = sym - 254;
              if (sym > 264) {
                var i2 = sym - 257, b = fleb[i2];
                add3 = bits(dat, pos, (1 << b) - 1) + fl[i2];
                pos += b;
              }
              var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
              if (!d)
                err(3);
              pos += d & 15;
              var dt = fd[dsym];
              if (dsym > 3) {
                var b = fdeb[dsym];
                dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
              }
              if (pos > tbts) {
                if (fst)
                  err(0);
                break;
              }
              if (resize)
                cbuf(bt + 131072);
              var end = bt + add3;
              if (bt < dt) {
                var shift = dl - dt, dend = Math.min(dt, end);
                if (shift + bt < 0)
                  err(3);
                for (; bt < dend; ++bt)
                  buf[bt] = dict[shift + bt];
              }
              for (; bt < end; ++bt)
                buf[bt] = buf[bt - dt];
            }
          }
          st.l = lm, st.p = lpos, st.b = bt, st.f = final;
          if (lm)
            final = 1, st.m = lbt, st.d = dm, st.n = dbt;
        } while (!final && (resize || bt < buf.length));
        return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
      };
      var wbits = function(d, p2, v) {
        v <<= p2 & 7;
        var o = p2 / 8 | 0;
        d[o] |= v;
        d[o + 1] |= v >> 8;
      };
      var wbits16 = function(d, p2, v) {
        v <<= p2 & 7;
        var o = p2 / 8 | 0;
        d[o] |= v;
        d[o + 1] |= v >> 8;
        d[o + 2] |= v >> 16;
      };
      var hTree = function(d, mb) {
        var t = [];
        for (var i2 = 0; i2 < d.length; ++i2) {
          if (d[i2])
            t.push({ s: i2, f: d[i2] });
        }
        var s = t.length;
        var t2 = t.slice();
        if (s <= 1) {
          var c = s && t[0].s;
          var v = new u8(c + 1);
          v[c] = 1;
          return { t: v, l: 1 };
        }
        t.sort(function(a, b) {
          return a.f - b.f;
        });
        t.push({ s: -1, f: 25001 });
        var l = t[0], r = t[1], i0 = 0, i1 = 1, i22 = 2;
        t[0] = { s: -1, f: l.f + r.f, l, r };
        while (i1 != s - 1) {
          l = t[t[i0].f < t[i22].f ? i0++ : i22++];
          r = t[i0 != i1 && t[i0].f < t[i22].f ? i0++ : i22++];
          t[i1++] = { s: -1, f: l.f + r.f, l, r };
        }
        var maxSym = t2[0].s;
        for (var i2 = 1; i2 < s; ++i2) {
          if (t2[i2].s > maxSym)
            maxSym = t2[i2].s;
        }
        var tr = new u16(maxSym + 1);
        var mbt = ln(t[i1 - 1], tr, 0);
        if (mbt > mb) {
          var i2 = 0, dt = 0;
          var lft = mbt - mb, cst = 1 << lft;
          t2.sort(function(a, b) {
            return tr[b.s] - tr[a.s] || a.f - b.f;
          });
          for (; i2 < s; ++i2) {
            var i2_1 = t2[i2].s;
            if (tr[i2_1] > mb) {
              dt += cst - (1 << mbt - tr[i2_1]);
              tr[i2_1] = mb;
            } else
              break;
          }
          dt >>= lft;
          while (dt > 0) {
            var i2_2 = t2[i2].s;
            if (tr[i2_2] < mb)
              dt -= 1 << mb - tr[i2_2]++ - 1;
            else
              ++i2;
          }
          for (; i2 >= 0 && dt; --i2) {
            var i2_3 = t2[i2].s;
            if (tr[i2_3] == mb) {
              --tr[i2_3];
              ++dt;
            }
          }
          mbt = mb;
        }
        return { t: new u8(tr), l: mbt };
      };
      var ln = function(n, l, d) {
        return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
      };
      var lc = function(c) {
        var s = c.length;
        while (s && !c[--s])
          ;
        var cl = new u16(++s);
        var cli = 0, cln = c[0], cls = 1;
        var w = function(v) {
          cl[cli++] = v;
        };
        for (var i2 = 1; i2 <= s; ++i2) {
          if (c[i2] == cln && i2 != s)
            ++cls;
          else {
            if (!cln && cls > 2) {
              for (; cls > 138; cls -= 138)
                w(32754);
              if (cls > 2) {
                w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
                cls = 0;
              }
            } else if (cls > 3) {
              w(cln), --cls;
              for (; cls > 6; cls -= 6)
                w(8304);
              if (cls > 2)
                w(cls - 3 << 5 | 8208), cls = 0;
            }
            while (cls--)
              w(cln);
            cls = 1;
            cln = c[i2];
          }
        }
        return { c: cl.subarray(0, cli), n: s };
      };
      var clen = function(cf, cl) {
        var l = 0;
        for (var i2 = 0; i2 < cl.length; ++i2)
          l += cf[i2] * cl[i2];
        return l;
      };
      var wfblk = function(out, pos, dat) {
        var s = dat.length;
        var o = shft(pos + 2);
        out[o] = s;
        out[o + 1] = s >> 8;
        out[o + 2] = out[o] ^ 255;
        out[o + 3] = out[o + 1] ^ 255;
        for (var i2 = 0; i2 < s; ++i2)
          out[o + i2 + 4] = dat[i2];
        return (o + 4 + s) * 8;
      };
      var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p2) {
        wbits(out, p2++, final);
        ++lf[256];
        var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
        var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
        var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
        var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
        var lcfreq = new u16(19);
        for (var i2 = 0; i2 < lclt.length; ++i2)
          ++lcfreq[lclt[i2] & 31];
        for (var i2 = 0; i2 < lcdt.length; ++i2)
          ++lcfreq[lcdt[i2] & 31];
        var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
        var nlcc = 19;
        for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
          ;
        var flen = bl + 5 << 3;
        var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
        var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
        if (bs >= 0 && flen <= ftlen && flen <= dtlen)
          return wfblk(out, p2, dat.subarray(bs, bs + bl));
        var lm, ll, dm, dl;
        wbits(out, p2, 1 + (dtlen < ftlen)), p2 += 2;
        if (dtlen < ftlen) {
          lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
          var llm = hMap(lct, mlcb, 0);
          wbits(out, p2, nlc - 257);
          wbits(out, p2 + 5, ndc - 1);
          wbits(out, p2 + 10, nlcc - 4);
          p2 += 14;
          for (var i2 = 0; i2 < nlcc; ++i2)
            wbits(out, p2 + 3 * i2, lct[clim[i2]]);
          p2 += 3 * nlcc;
          var lcts = [lclt, lcdt];
          for (var it = 0; it < 2; ++it) {
            var clct = lcts[it];
            for (var i2 = 0; i2 < clct.length; ++i2) {
              var len = clct[i2] & 31;
              wbits(out, p2, llm[len]), p2 += lct[len];
              if (len > 15)
                wbits(out, p2, clct[i2] >> 5 & 127), p2 += clct[i2] >> 12;
            }
          }
        } else {
          lm = flm, ll = flt, dm = fdm, dl = fdt;
        }
        for (var i2 = 0; i2 < li; ++i2) {
          var sym = syms[i2];
          if (sym > 255) {
            var len = sym >> 18 & 31;
            wbits16(out, p2, lm[len + 257]), p2 += ll[len + 257];
            if (len > 7)
              wbits(out, p2, sym >> 23 & 31), p2 += fleb[len];
            var dst = sym & 31;
            wbits16(out, p2, dm[dst]), p2 += dl[dst];
            if (dst > 3)
              wbits16(out, p2, sym >> 5 & 8191), p2 += fdeb[dst];
          } else {
            wbits16(out, p2, lm[sym]), p2 += ll[sym];
          }
        }
        wbits16(out, p2, lm[256]);
        return p2 + ll[256];
      };
      var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
      var et = /* @__PURE__ */ new u8(0);
      var dflt = function(dat, lvl, plvl, pre, post, st) {
        var s = st.z == null ? dat.length : st.z;
        var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
        var w = o.subarray(pre, o.length - post);
        var lst = st.l;
        var pos = (st.r || 0) & 7, wi = st.w || 0;
        if (lvl) {
          if (pos)
            w[0] = st.r >> 3;
          var opt = deo[lvl - 1];
          var n = opt >> 13, c = opt & 8191;
          var msk_1 = (1 << plvl) - 1;
          var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
          var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
          var hsh = function(i3) {
            return (dat[i3] ^ dat[i3 + 1] << bs1_1 ^ dat[i3 + 2] << bs2_1) & msk_1;
          };
          var syms = new i32(25e3);
          var lf = new u16(288), df = new u16(32);
          var lc_1 = 0, eb = 0, i2 = st.i || 0, li = 0, bs = wi;
          for (; i2 + 2 < s; ++i2) {
            var hv = hsh(i2);
            var imod = i2 & 32767, pimod = head[hv];
            prev[imod] = pimod;
            head[hv] = imod;
            if (wi <= i2) {
              var rem = s - i2;
              if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
                pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i2 - bs, pos);
                li = lc_1 = eb = 0, bs = i2;
                for (var j = 0; j < 286; ++j)
                  lf[j] = 0;
                for (var j = 0; j < 30; ++j)
                  df[j] = 0;
              }
              var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
              if (rem > 2 && hv == hsh(i2 - dif)) {
                var maxn = Math.min(n, rem) - 1;
                var maxd = Math.min(32767, i2);
                var ml = Math.min(258, rem);
                while (dif <= maxd && --ch_1 && imod != pimod) {
                  if (dat[i2 + l] == dat[i2 + l - dif]) {
                    var nl = 0;
                    for (; nl < ml && dat[i2 + nl] == dat[i2 + nl - dif]; ++nl)
                      ;
                    if (nl > l) {
                      l = nl, d = dif;
                      if (nl > maxn)
                        break;
                      var mmd = Math.min(dif, nl - 2);
                      var md = 0;
                      for (var j = 0; j < mmd; ++j) {
                        var ti = i2 - dif + j & 32767;
                        var pti = prev[ti];
                        var cd = ti - pti & 32767;
                        if (cd > md)
                          md = cd, pimod = ti;
                      }
                    }
                  }
                  imod = pimod, pimod = prev[imod];
                  dif += imod - pimod & 32767;
                }
              }
              if (d) {
                syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
                var lin = revfl[l] & 31, din = revfd[d] & 31;
                eb += fleb[lin] + fdeb[din];
                ++lf[257 + lin];
                ++df[din];
                wi = i2 + l;
                ++lc_1;
              } else {
                syms[li++] = dat[i2];
                ++lf[dat[i2]];
              }
            }
          }
          for (i2 = Math.max(i2, wi); i2 < s; ++i2) {
            syms[li++] = dat[i2];
            ++lf[dat[i2]];
          }
          pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i2 - bs, pos);
          if (!lst) {
            st.r = pos & 7 | w[pos / 8 | 0] << 3;
            pos -= 7;
            st.h = head, st.p = prev, st.i = i2;
          }
        } else {
          var z = Math.max(s, wi + lst);
          for (var i2 = wi; i2 < z; i2 += 65535) {
            var e = i2 + 65535;
            if (e >= s) {
              w[pos / 8 | 0] = lst;
              e = s;
            }
            pos = wfblk(w, pos + 1, dat.subarray(i2, e));
          }
          st.i = s;
        }
        return slc(o, 0, pre + shft(pos) + post);
      };
      var crct = /* @__PURE__ */ (function() {
        var t = new Int32Array(256);
        for (var i2 = 0; i2 < 256; ++i2) {
          var c = i2, k = 9;
          while (--k)
            c = (c & 1 && -306674912) ^ c >>> 1;
          t[i2] = c;
        }
        return t;
      })();
      var crc = function() {
        var c = -1;
        return {
          p: function(d) {
            var cr = c;
            for (var i2 = 0; i2 < d.length; ++i2)
              cr = crct[cr & 255 ^ d[i2]] ^ cr >>> 8;
            c = cr;
          },
          d: function() {
            return ~c;
          }
        };
      };
      var adler = function() {
        var a = 1, b = 0;
        return {
          p: function(d) {
            var n = a, m = b;
            var l = d.length | 0;
            for (var i2 = 0; i2 != l; ) {
              var e = Math.min(i2 + 2655, l);
              for (; i2 < e; ++i2)
                m += n += d[i2];
              n = (n & 65535) + 15 * (n >> 16), m = (m & 65535) + 15 * (m >> 16);
            }
            a = n, b = m;
          },
          d: function() {
            a %= 65521, b %= 65521;
            return (a & 255) << 24 | (a & 65280) << 8 | (b & 255) << 8 | b >> 8;
          }
        };
      };
      var dopt = function(dat, opt, pre, post, st) {
        if (!st) {
          st = { l: 1 };
          if (opt.dictionary) {
            var dict = opt.dictionary.subarray(-32768);
            var newDat = new u8(dict.length + dat.length);
            newDat.set(dict);
            newDat.set(dat, dict.length);
            dat = newDat;
            st.w = dict.length;
          }
        }
        return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
      };
      var mrg = function(a, b) {
        var o = {};
        for (var k in a)
          o[k] = a[k];
        for (var k in b)
          o[k] = b[k];
        return o;
      };
      var wcln = function(fn, fnStr, td2) {
        var dt = fn();
        var st = fn.toString();
        var ks = st.slice(st.indexOf("[") + 1, st.lastIndexOf("]")).replace(/\s+/g, "").split(",");
        for (var i2 = 0; i2 < dt.length; ++i2) {
          var v = dt[i2], k = ks[i2];
          if (typeof v == "function") {
            fnStr += ";" + k + "=";
            var st_1 = v.toString();
            if (v.prototype) {
              if (st_1.indexOf("[native code]") != -1) {
                var spInd = st_1.indexOf(" ", 8) + 1;
                fnStr += st_1.slice(spInd, st_1.indexOf("(", spInd));
              } else {
                fnStr += st_1;
                for (var t in v.prototype)
                  fnStr += ";" + k + ".prototype." + t + "=" + v.prototype[t].toString();
              }
            } else
              fnStr += st_1;
          } else
            td2[k] = v;
        }
        return fnStr;
      };
      var ch = [];
      var wrkr = function(fns, init, exec, id, cb) {
        if (!ch[id]) {
          var fnStr = "", td_1 = {};
          for (var i2 = 0; i2 < fns.length; ++i2)
            fnStr = wcln(fns[i2], fnStr, td_1);
          ch[id] = { c: fnStr, e: td_1 };
        }
        var td2 = mrg({}, ch[id].e);
        return (0, node_worker_1.default)(ch[id].c + ";$x$=" + exec.toString() + ";onmessage=function(e){for(var k in e.data)self[k]=e.data[k];" + init + "}", id, td2, cb);
      };
      var bInflt = function() {
        return [u8, u16, i32, fleb, fdeb, clim, fl, fd, flrm, fdrm, rev, ec, hMap, max, bits, bits16, shft, slc, err, inflt, inflateSync, pbf, gopt];
      };
      var bDflt = function() {
        return [u8, u16, i32, fleb, fdeb, clim, revfl, revfd, flm, flt, fdm, fdt, rev, deo, et, hMap, wbits, wbits16, hTree, ln, lc, clen, wfblk, wblk, shft, slc, dflt, dopt, deflateSync, pbf];
      };
      var gze = function() {
        return [gzh, gzhl, wbytes, crc, crct];
      };
      var guze = function() {
        return [gzs, gzl];
      };
      var zle = function() {
        return [zlh, wbytes, adler];
      };
      var zule = function() {
        return [zls];
      };
      var pbf = function(msg) {
        return postMessage(msg, [msg.buffer]);
      };
      var gopt = function(o) {
        return o && {
          out: o.size && new u8(o.size),
          dictionary: o.dictionary
        };
      };
      var cbify = function(dat, opts, fns, exec, id, cb) {
        var w = wrkr(fns, "onmessage=$x$", exec, id, function(err2, dat2) {
          w.terminate();
          cb(err2, dat2);
        });
        w.postMessage([dat, opts], opts.consume ? [dat.buffer] : []);
        return function() {
          w.terminate();
        };
      };
      var astrmify = function(fns, strm, opts, mkstrm, id, flush2, ext) {
        var t = 0;
        var w = wrkr(
          fns,
          // unfortunately necessary to avoid minifier mangling $x$
          "var s;onmessage=function(e){var m=e.data;Array.isArray(m)?m[0]?(s.push(m[0],m[1]),postMessage([m[0].length])):s.flush(m[1]):(s=$x$(m)).ondata=function(d,f){postMessage([d,f],[d.buffer])}}",
          mkstrm,
          id,
          function(e, dat) {
            if (!strm.ondata)
              err(5);
            if (e)
              w.terminate(), strm.ondata(e, null, null);
            else if (!Array.isArray(dat))
              ext(dat);
            else if (dat.length == 1) {
              strm.queuedSize -= dat[0];
              if (strm.ondrain)
                strm.ondrain(dat[0]);
              if (t == 3 && !strm.queuedSize)
                w.terminate();
            } else {
              if (dat[1])
                t |= 2;
              strm.ondata(e, dat[0], dat[1]);
            }
          }
        );
        w.postMessage(opts);
        strm.queuedSize = 0;
        strm.push = function(d, f) {
          if (!strm.ondata)
            err(5);
          if (t)
            strm.ondata(err(4, 0, 1), null, null);
          strm.queuedSize += d.length;
          if (f)
            t |= 1;
          w.postMessage([d, f], Object.prototype.toString.call(d.buffer) == "[object ArrayBuffer]" ? [d.buffer] : []);
        };
        strm.terminate = function() {
          w.terminate();
        };
        if (flush2) {
          strm.flush = function(sync) {
            w.postMessage([0, sync]);
          };
        }
      };
      var b2 = function(d, b) {
        return d[b] | d[b + 1] << 8;
      };
      var b4 = function(d, b) {
        return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
      };
      var b8 = function(d, b) {
        return b4(d, b) + b4(d, b + 4) * 4294967296;
      };
      var wbytes = function(d, b, v) {
        for (; v; ++b)
          d[b] = v, v >>>= 8;
      };
      var wbytes8 = function(d, b, v) {
        for (; v; ++b)
          v -= d[b] = v % 256, v /= 256;
      };
      var gzh = function(c, o) {
        var fn = o.filename;
        c[0] = 31, c[1] = 139, c[2] = 8, c[8] = o.level < 2 ? 4 : o.level == 9 ? 2 : 0, c[9] = 3;
        if (o.mtime != 0)
          wbytes(c, 4, Math.floor(new Date(o.mtime || Date.now()) / 1e3));
        if (fn) {
          c[3] = 8;
          for (var i2 = 0; i2 <= fn.length; ++i2)
            c[i2 + 10] = fn.charCodeAt(i2);
        }
      };
      var gzs = function(d) {
        if (d[0] != 31 || d[1] != 139 || d[2] != 8)
          err(6, "invalid gzip data");
        var flg = d[3];
        var st = 10;
        if (flg & 4)
          st += (d[10] | d[11] << 8) + 2;
        for (var zs = (flg >> 3 & 1) + (flg >> 4 & 1); zs > 0; zs -= !d[st++])
          ;
        return st + (flg & 2);
      };
      var gzl = function(d) {
        var l = d.length;
        return (d[l - 4] | d[l - 3] << 8 | d[l - 2] << 16 | d[l - 1] << 24) >>> 0;
      };
      var gzhl = function(o) {
        return 10 + (o.filename ? o.filename.length + 1 : 0);
      };
      var zlh = function(c, o) {
        var lv = o.level, fl2 = lv == 0 ? 0 : lv < 6 ? 1 : lv == 9 ? 3 : 2;
        c[0] = 120, c[1] = fl2 << 6 | (o.dictionary && 32);
        c[1] |= 31 - (c[0] << 8 | c[1]) % 31;
        if (o.dictionary) {
          var h = adler();
          h.p(o.dictionary);
          wbytes(c, 2, h.d());
        }
      };
      var zls = function(d, dict) {
        if ((d[0] & 15) != 8 || d[0] >> 4 > 7 || (d[0] << 8 | d[1]) % 31)
          err(6, "invalid zlib data");
        if ((d[1] >> 5 & 1) == +!dict)
          err(6, "invalid zlib data: " + (d[1] & 32 ? "need" : "unexpected") + " dictionary");
        return (d[1] >> 3 & 4) + 2;
      };
      function StrmOpt(opts, cb) {
        if (typeof opts == "function")
          cb = opts, opts = {};
        this.ondata = cb;
        return opts;
      }
      var Deflate = /* @__PURE__ */ (function() {
        function Deflate2(opts, cb) {
          if (typeof opts == "function")
            cb = opts, opts = {};
          this.ondata = cb;
          this.o = opts || {};
          this.s = { l: 0, z: 0 };
          this.b = new u8(98304);
          if (this.o.dictionary) {
            var dict = this.o.dictionary.subarray(-32768);
            this.b.set(dict);
            this.s.z = this.s.w = dict.length;
          }
        }
        Deflate2.prototype.p = function(c, f) {
          this.ondata(dopt(c, this.o, 0, 0, this.s), f);
        };
        Deflate2.prototype.push = function(chunk, final) {
          if (!this.ondata)
            err(5);
          if (this.s.l)
            err(4);
          var endLen = chunk.length + this.s.z;
          if (endLen > this.b.length) {
            if (endLen > 2 * this.b.length - 32768) {
              var newBuf = new u8(endLen & -32768);
              newBuf.set(this.b.subarray(0, this.s.z));
              this.b = newBuf;
            }
            var split = this.b.length - this.s.z;
            this.b.set(chunk.subarray(0, split), this.s.z);
            this.s.z = this.b.length;
            this.p(this.b, false);
            this.b.set(this.b.subarray(-32768));
            this.b.set(chunk.subarray(split), 32768);
            this.s.z = chunk.length - split + 32768;
            this.s.i = 32766, this.s.w = 32768;
          } else {
            this.b.set(chunk, this.s.z);
            this.s.z += chunk.length;
          }
          this.s.l = final & 1;
          if (this.s.z > this.s.w + 8191 || final) {
            this.p(this.b, final || false);
            this.s.w = this.s.i, this.s.i -= 2;
          }
          if (final) {
            this.s = this.o = { l: 1 };
            this.b = et;
          }
        };
        Deflate2.prototype.flush = function(sync) {
          if (!this.ondata)
            err(5);
          if (this.s.l)
            err(4);
          this.p(this.b, false);
          this.s.w = this.s.i, this.s.i -= 2;
          if (sync) {
            var c = new u8(6);
            c[0] = this.s.r >> 3;
            var ep = wfblk(c, (this.s.r & 7) + 1, et);
            this.s.r = 0;
            this.ondata(c.subarray(0, ep >> 3), false);
          }
        };
        return Deflate2;
      })();
      exports.Deflate = Deflate;
      var AsyncDeflate = /* @__PURE__ */ (function() {
        function AsyncDeflate2(opts, cb) {
          astrmify([
            bDflt,
            function() {
              return [Deflate];
            }
          ], this, StrmOpt.call(this, opts, cb), function(o) {
            return new Deflate(o);
          }, 6, 1);
        }
        return AsyncDeflate2;
      })();
      exports.AsyncDeflate = AsyncDeflate;
      function deflate(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        return cbify(data, opts, [
          bDflt
        ], function(ev) {
          return pbf(deflateSync(ev.data[0], ev.data[1]));
        }, 0, cb);
      }
      function deflateSync(data, opts) {
        return dopt(data, opts || {}, 0, 0);
      }
      var Inflate = /* @__PURE__ */ (function() {
        function Inflate2(opts, cb) {
          if (typeof opts == "function")
            cb = opts, opts = {};
          this.ondata = cb;
          var dict = opts && opts.dictionary && opts.dictionary.subarray(-32768);
          this.s = { i: 0, b: dict ? dict.length : 0 };
          this.o = new u8(32768);
          this.p = new u8(0);
          if (dict)
            this.o.set(dict);
        }
        Inflate2.prototype.e = function(c) {
          if (!this.ondata)
            err(5);
          if (this.d)
            err(4);
          if (!this.p.length)
            this.p = c;
          else if (c.length) {
            var n = new u8(this.p.length + c.length);
            n.set(this.p), n.set(c, this.p.length), this.p = n;
          }
        };
        Inflate2.prototype.c = function(final) {
          this.s.i = +(this.d = final || false);
          var bts = this.s.b;
          var dt = inflt(this.p, this.s, this.o);
          this.ondata(slc(dt, bts, this.s.b), this.d);
          this.o = new u8(dt.buffer, dt.byteOffset);
          if (this.s.b > 262144) {
            var w = this.o.subarray(this.s.b - 32768, this.s.b);
            if (this.o.length > 1048575)
              this.o = new u8(524288);
            this.o.set(w), this.s.b = 32768;
          }
          this.p = slc(this.p, this.s.p / 8 | 0), this.s.p &= 7;
        };
        Inflate2.prototype.push = function(chunk, final) {
          this.e(chunk), this.c(final);
        };
        return Inflate2;
      })();
      exports.Inflate = Inflate;
      var AsyncInflate = /* @__PURE__ */ (function() {
        function AsyncInflate2(opts, cb) {
          astrmify([
            bInflt,
            function() {
              return [Inflate];
            }
          ], this, StrmOpt.call(this, opts, cb), function(o) {
            return new Inflate(o);
          }, 7, 0);
        }
        return AsyncInflate2;
      })();
      exports.AsyncInflate = AsyncInflate;
      function inflate(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        return cbify(data, opts, [
          bInflt
        ], function(ev) {
          return pbf(inflateSync(ev.data[0], gopt(ev.data[1])));
        }, 1, cb);
      }
      function inflateSync(data, opts) {
        return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
      }
      var Gzip = /* @__PURE__ */ (function() {
        function Gzip2(opts, cb) {
          this.c = crc();
          this.l = 0;
          this.v = 1;
          Deflate.call(this, opts, cb);
        }
        Gzip2.prototype.push = function(chunk, final) {
          this.c.p(chunk);
          this.l += chunk.length;
          Deflate.prototype.push.call(this, chunk, final);
        };
        Gzip2.prototype.p = function(c, f) {
          var raw = dopt(c, this.o, this.v && gzhl(this.o), f && 8, this.s);
          if (this.v)
            gzh(raw, this.o), this.v = 0;
          if (f)
            wbytes(raw, raw.length - 8, this.c.d()), wbytes(raw, raw.length - 4, this.l);
          this.ondata(raw, f);
        };
        Gzip2.prototype.flush = function(sync) {
          Deflate.prototype.flush.call(this, sync);
        };
        return Gzip2;
      })();
      exports.Gzip = Gzip;
      exports.Compress = Gzip;
      var AsyncGzip = /* @__PURE__ */ (function() {
        function AsyncGzip2(opts, cb) {
          astrmify([
            bDflt,
            gze,
            function() {
              return [Deflate, Gzip];
            }
          ], this, StrmOpt.call(this, opts, cb), function(o) {
            return new Gzip(o);
          }, 8, 1);
        }
        return AsyncGzip2;
      })();
      exports.AsyncGzip = AsyncGzip;
      exports.AsyncCompress = AsyncGzip;
      function gzip(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        return cbify(data, opts, [
          bDflt,
          gze,
          function() {
            return [gzipSync];
          }
        ], function(ev) {
          return pbf(gzipSync(ev.data[0], ev.data[1]));
        }, 2, cb);
      }
      function gzipSync(data, opts) {
        if (!opts)
          opts = {};
        var c = crc(), l = data.length;
        c.p(data);
        var d = dopt(data, opts, gzhl(opts), 8), s = d.length;
        return gzh(d, opts), wbytes(d, s - 8, c.d()), wbytes(d, s - 4, l), d;
      }
      var Gunzip = /* @__PURE__ */ (function() {
        function Gunzip2(opts, cb) {
          this.v = 1;
          this.r = 0;
          Inflate.call(this, opts, cb);
        }
        Gunzip2.prototype.push = function(chunk, final) {
          for (; ; ) {
            Inflate.prototype.e.call(this, chunk);
            this.r += chunk.length;
            if (this.v) {
              var p2 = this.p.subarray(this.v - 1);
              var s = p2.length > 3 ? gzs(p2) : 4;
              if (s > p2.length) {
                if (!final)
                  return;
              } else if (this.v > 1 && this.onmember) {
                this.onmember(this.r - p2.length);
              }
              this.p = p2.subarray(s), this.v = 0;
            }
            Inflate.prototype.c.call(this, 0);
            if (!this.s.f || this.s.l)
              break;
            this.v = shft(this.s.p) + 9;
            this.s = { i: 0 };
            this.o = new u8(0);
            chunk = new u8(0);
          }
          if (final) {
            Inflate.prototype.c.call(this, final);
          }
        };
        return Gunzip2;
      })();
      exports.Gunzip = Gunzip;
      var AsyncGunzip = /* @__PURE__ */ (function() {
        function AsyncGunzip2(opts, cb) {
          var _this = this;
          astrmify([
            bInflt,
            guze,
            function() {
              return [Inflate, Gunzip];
            }
          ], this, StrmOpt.call(this, opts, cb), function(o) {
            var strm = new Gunzip(o);
            strm.onmember = function(offset) {
              return postMessage(offset);
            };
            return strm;
          }, 9, 0, function(offset) {
            return _this.onmember && _this.onmember(offset);
          });
        }
        return AsyncGunzip2;
      })();
      exports.AsyncGunzip = AsyncGunzip;
      function gunzip(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        return cbify(data, opts, [
          bInflt,
          guze,
          function() {
            return [gunzipSync2];
          }
        ], function(ev) {
          return pbf(gunzipSync2(ev.data[0], ev.data[1]));
        }, 3, cb);
      }
      function gunzipSync2(data, opts) {
        var st = gzs(data), sc = data.length - st - 8, su = gzl(data);
        if (sc < 0 || su > sc * 1032)
          err(6, "invalid gzip data");
        return inflt(data.subarray(st, -8), { i: 2 }, opts && opts.out || new u8(su), opts && opts.dictionary);
      }
      var Zlib = /* @__PURE__ */ (function() {
        function Zlib2(opts, cb) {
          this.c = adler();
          this.v = 1;
          Deflate.call(this, opts, cb);
        }
        Zlib2.prototype.push = function(chunk, final) {
          this.c.p(chunk);
          Deflate.prototype.push.call(this, chunk, final);
        };
        Zlib2.prototype.p = function(c, f) {
          var raw = dopt(c, this.o, this.v && (this.o.dictionary ? 6 : 2), f && 4, this.s);
          if (this.v)
            zlh(raw, this.o), this.v = 0;
          if (f)
            wbytes(raw, raw.length - 4, this.c.d());
          this.ondata(raw, f);
        };
        Zlib2.prototype.flush = function(sync) {
          Deflate.prototype.flush.call(this, sync);
        };
        return Zlib2;
      })();
      exports.Zlib = Zlib;
      var AsyncZlib = /* @__PURE__ */ (function() {
        function AsyncZlib2(opts, cb) {
          astrmify([
            bDflt,
            zle,
            function() {
              return [Deflate, Zlib];
            }
          ], this, StrmOpt.call(this, opts, cb), function(o) {
            return new Zlib(o);
          }, 10, 1);
        }
        return AsyncZlib2;
      })();
      exports.AsyncZlib = AsyncZlib;
      function zlib(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        return cbify(data, opts, [
          bDflt,
          zle,
          function() {
            return [zlibSync];
          }
        ], function(ev) {
          return pbf(zlibSync(ev.data[0], ev.data[1]));
        }, 4, cb);
      }
      function zlibSync(data, opts) {
        if (!opts)
          opts = {};
        var a = adler();
        a.p(data);
        var d = dopt(data, opts, opts.dictionary ? 6 : 2, 4);
        return zlh(d, opts), wbytes(d, d.length - 4, a.d()), d;
      }
      var Unzlib = /* @__PURE__ */ (function() {
        function Unzlib2(opts, cb) {
          Inflate.call(this, opts, cb);
          this.v = opts && opts.dictionary ? 2 : 1;
        }
        Unzlib2.prototype.push = function(chunk, final) {
          Inflate.prototype.e.call(this, chunk);
          if (this.v) {
            if (this.p.length < 6 && !final)
              return;
            this.p = this.p.subarray(zls(this.p, this.v - 1)), this.v = 0;
          }
          if (final) {
            if (this.p.length < 4)
              err(6, "invalid zlib data");
            this.p = this.p.subarray(0, -4);
          }
          Inflate.prototype.c.call(this, final);
        };
        return Unzlib2;
      })();
      exports.Unzlib = Unzlib;
      var AsyncUnzlib = /* @__PURE__ */ (function() {
        function AsyncUnzlib2(opts, cb) {
          astrmify([
            bInflt,
            zule,
            function() {
              return [Inflate, Unzlib];
            }
          ], this, StrmOpt.call(this, opts, cb), function(o) {
            return new Unzlib(o);
          }, 11, 0);
        }
        return AsyncUnzlib2;
      })();
      exports.AsyncUnzlib = AsyncUnzlib;
      function unzlib(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        return cbify(data, opts, [
          bInflt,
          zule,
          function() {
            return [unzlibSync];
          }
        ], function(ev) {
          return pbf(unzlibSync(ev.data[0], gopt(ev.data[1])));
        }, 5, cb);
      }
      function unzlibSync(data, opts) {
        return inflt(data.subarray(zls(data, opts && opts.dictionary), -4), { i: 2 }, opts && opts.out, opts && opts.dictionary);
      }
      var Decompress = /* @__PURE__ */ (function() {
        function Decompress2(opts, cb) {
          this.o = StrmOpt.call(this, opts, cb) || {};
          this.G = Gunzip;
          this.I = Inflate;
          this.Z = Unzlib;
        }
        Decompress2.prototype.i = function() {
          var _this = this;
          this.s.ondata = function(dat, final) {
            _this.ondata(dat, final);
          };
        };
        Decompress2.prototype.push = function(chunk, final) {
          if (!this.ondata)
            err(5);
          if (!this.s) {
            if (this.p && this.p.length) {
              var n = new u8(this.p.length + chunk.length);
              n.set(this.p), n.set(chunk, this.p.length);
              this.p = n;
            } else
              this.p = chunk;
            if (this.p.length > 2 || final) {
              this.s = this.p[0] == 31 && this.p[1] == 139 && this.p[2] == 8 ? new this.G(this.o) : (this.p[0] & 15) != 8 || this.p[0] >> 4 > 7 || (this.p[0] << 8 | this.p[1]) % 31 ? new this.I(this.o) : new this.Z(this.o);
              this.i();
              this.s.push(this.p, final);
              this.p = null;
            }
          } else
            this.s.push(chunk, final);
        };
        return Decompress2;
      })();
      exports.Decompress = Decompress;
      var AsyncDecompress = /* @__PURE__ */ (function() {
        function AsyncDecompress2(opts, cb) {
          Decompress.call(this, opts, cb);
          this.queuedSize = 0;
          this.G = AsyncGunzip;
          this.I = AsyncInflate;
          this.Z = AsyncUnzlib;
        }
        AsyncDecompress2.prototype.i = function() {
          var _this = this;
          this.s.ondata = function(err2, dat, final) {
            _this.ondata(err2, dat, final);
          };
          this.s.ondrain = function(size) {
            _this.queuedSize -= size;
            if (_this.ondrain)
              _this.ondrain(size);
          };
        };
        AsyncDecompress2.prototype.push = function(chunk, final) {
          this.queuedSize += chunk.length;
          Decompress.prototype.push.call(this, chunk, final);
        };
        return AsyncDecompress2;
      })();
      exports.AsyncDecompress = AsyncDecompress;
      function decompress(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        return data[0] == 31 && data[1] == 139 && data[2] == 8 ? gunzip(data, opts, cb) : (data[0] & 15) != 8 || data[0] >> 4 > 7 || (data[0] << 8 | data[1]) % 31 ? inflate(data, opts, cb) : unzlib(data, opts, cb);
      }
      function decompressSync(data, opts) {
        return data[0] == 31 && data[1] == 139 && data[2] == 8 ? gunzipSync2(data, opts) : (data[0] & 15) != 8 || data[0] >> 4 > 7 || (data[0] << 8 | data[1]) % 31 ? inflateSync(data, opts) : unzlibSync(data, opts);
      }
      var fltn = function(d, p2, t, o) {
        for (var k in d) {
          var val = d[k], n = p2 + k, op = o;
          if (Array.isArray(val))
            op = mrg(o, val[1]), val = val[0];
          if (ArrayBuffer.isView(val))
            t[n] = [val, op];
          else {
            t[n += "/"] = [new u8(0), op];
            fltn(val, n, t, o);
          }
        }
      };
      var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
      var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
      var tds = 0;
      try {
        td.decode(et, { stream: true });
        tds = 1;
      } catch (e) {
      }
      var dutf8 = function(d) {
        for (var r = "", i2 = 0; ; ) {
          var c = d[i2++];
          var eb = (c > 127) + (c > 223) + (c > 239);
          if (i2 + eb > d.length)
            return { s: r, r: slc(d, i2 - 1) };
          if (!eb)
            r += String.fromCharCode(c);
          else if (eb == 3) {
            c = ((c & 15) << 18 | (d[i2++] & 63) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
          } else if (eb & 1)
            r += String.fromCharCode((c & 31) << 6 | d[i2++] & 63);
          else
            r += String.fromCharCode((c & 15) << 12 | (d[i2++] & 63) << 6 | d[i2++] & 63);
        }
      };
      var DecodeUTF8 = /* @__PURE__ */ (function() {
        function DecodeUTF82(cb) {
          this.ondata = cb;
          if (tds)
            this.t = new TextDecoder();
          else
            this.p = et;
        }
        DecodeUTF82.prototype.push = function(chunk, final) {
          if (!this.ondata)
            err(5);
          final = !!final;
          if (this.t) {
            this.ondata(this.t.decode(chunk, { stream: true }), final);
            if (final) {
              if (this.t.decode().length)
                err(8);
              this.t = null;
            }
            return;
          }
          if (!this.p)
            err(4);
          var dat = new u8(this.p.length + chunk.length);
          dat.set(this.p);
          dat.set(chunk, this.p.length);
          var _a2 = dutf8(dat), s = _a2.s, r = _a2.r;
          if (final) {
            if (r.length)
              err(8);
            this.p = null;
          } else
            this.p = r;
          this.ondata(s, final);
        };
        return DecodeUTF82;
      })();
      exports.DecodeUTF8 = DecodeUTF8;
      var EncodeUTF8 = /* @__PURE__ */ (function() {
        function EncodeUTF82(cb) {
          this.ondata = cb;
          this.p = "";
        }
        EncodeUTF82.prototype.push = function(chunk, final) {
          if (!this.ondata)
            err(5);
          if (this.d)
            err(4);
          chunk = this.p + chunk;
          if (chunk && !final) {
            var end = chunk.length - ((chunk.charCodeAt(chunk.length - 1) & 64512) == 55296);
            this.p = chunk.slice(end);
            chunk = chunk.slice(0, end);
          }
          this.ondata(strToU8(chunk), this.d = final || false);
        };
        return EncodeUTF82;
      })();
      exports.EncodeUTF8 = EncodeUTF8;
      function strToU8(str, latin1) {
        if (latin1) {
          var ar_1 = new u8(str.length);
          for (var i2 = 0; i2 < str.length; ++i2)
            ar_1[i2] = str.charCodeAt(i2);
          return ar_1;
        }
        if (te)
          return te.encode(str);
        var l = str.length;
        var ar = new u8(str.length + (str.length >> 1));
        var ai = 0;
        var w = function(v) {
          ar[ai++] = v;
        };
        for (var i2 = 0; i2 < l; ++i2) {
          if (ai + 5 > ar.length) {
            var n = new u8(ai + 8 + (l - i2 << 1));
            n.set(ar);
            ar = n;
          }
          var c = str.charCodeAt(i2);
          if (c < 128 || latin1)
            w(c);
          else if (c < 2048)
            w(192 | c >> 6), w(128 | c & 63);
          else if (c > 55295 && c < 57344)
            c = 65536 + ((c & 1023) << 10) | str.charCodeAt(++i2) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
          else
            w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
        }
        return slc(ar, 0, ai);
      }
      function strFromU8(dat, latin1) {
        if (latin1) {
          var r = "";
          for (var i2 = 0; i2 < dat.length; i2 += 16384)
            r += String.fromCharCode.apply(null, dat.subarray(i2, i2 + 16384));
          return r;
        } else if (td) {
          return td.decode(dat);
        } else {
          var _a2 = dutf8(dat), s = _a2.s, r = _a2.r;
          if (r.length)
            err(8);
          return s;
        }
      }
      var dbf = function(l) {
        return l == 1 ? 3 : l < 6 ? 2 : l == 9 ? 1 : 0;
      };
      var slzh = function(d, b) {
        return b + 30 + b2(d, b + 26) + b2(d, b + 28);
      };
      var dzs = function(d, u, c) {
        return u ? strFromU8(d) : c ? c(d) : strFromU8(d, true);
      };
      var rzd = function(e) {
        return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
      };
      var zh = function(d, b, c) {
        var fnl = b2(d, b + 28), efl = b2(d, b + 30), fn = dzs(d.subarray(b + 46, b + 46 + fnl), b2(d, b + 8) & 2048, c), es = b + 46 + fnl;
        var _a2 = z64hs(d, es, efl, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)), sc = _a2[0], su = _a2[1], off = _a2[2];
        return [b2(d, b + 10), rzd(b4(d, b + 12)), sc, su, fn, es + efl + b2(d, b + 32), b4(d, b + 38), off];
      };
      var z64hs = function(d, b, l, sc, su, off) {
        var nsc = sc == 4294967295, nsu = su == 4294967295, noff = off == 4294967295, e = b + l;
        var nf = nsc + nsu + noff;
        if (nf) {
          for (; b + 4 < e; b += 4 + b2(d, b + 2)) {
            if (b2(d, b) == 1) {
              return [
                nsc ? b8(d, b + 4 + 8 * nsu) : sc,
                nsu ? b8(d, b + 4) : su,
                noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off,
                1
              ];
            }
          }
        }
        return [sc, su, off, 0];
      };
      var exfl = function(ex) {
        var le = 0;
        if (ex) {
          for (var k in ex) {
            var l = ex[k].length;
            le += l + 4;
          }
        }
        if (le > 65535)
          err(9);
        return le;
      };
      var z64es = function(su, sc, lh) {
        return Math.max(su, sc, lh) > 4294967295 ? lh < 0 ? 20 : 28 : 0;
      };
      var wzh = function(d, b, f, fn, u, c, ce, co) {
        var fl2 = fn.length, col = co && co.length;
        var ex = f.extra, su = f.size;
        if (ex && ex[1])
          err(9);
        wbytes(d, b, ce >= 0 ? 33639248 : 67324752), b += 4;
        if (ce >= 0)
          d[b++] = 20, d[b++] = f.os;
        d[b] = 20, b += 2;
        d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
        d[b++] = f.compression, d[b++] = f.compression >> 8;
        var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
        if (y < 0 || y > 119)
          err(10);
        wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
        if (c >= 0) {
          var z64s = z64es(su, c, ce);
          if (z64s) {
            var z64e = new u8(z64s - 4);
            ex = mrg(ex || {}, { 1: z64e });
            wbytes8(z64e, 0, su);
            wbytes8(z64e, 8, c);
            if (ce >= 0) {
              wbytes8(z64e, 16, ce);
              ce = 4294967295;
            }
            su = c = 4294967295;
          }
          wbytes(d, b, f.crc);
          wbytes(d, b + 4, c);
          wbytes(d, b + 8, su);
        }
        wbytes(d, b + 12, fl2);
        wbytes(d, b + 14, exfl(ex)), b += 16;
        if (ce >= 0) {
          wbytes(d, b, col);
          wbytes(d, b + 6, f.attrs);
          wbytes(d, b + 10, ce), b += 14;
        }
        d.set(fn, b);
        b += fl2;
        for (var k in ex) {
          var exf = ex[k], l = exf.length;
          wbytes(d, b, +k);
          wbytes(d, b + 2, l);
          d.set(exf, b + 4), b += 4 + l;
        }
        if (col)
          d.set(co, b), b += col;
        return b;
      };
      var zfl = function(c, e) {
        return c > 65535 || e > 4294967295 ? 98 : 22;
      };
      var wzf = function(o, b, p2, c, d, e) {
        if (c > 65535 || e > 4294967295) {
          wbytes(o, b, 101075792);
          o[b + 4] = 44;
          o[b + 12] = o[b + 14] = 45;
          wbytes8(o, b + 24, c);
          wbytes8(o, b + 32, c);
          wbytes8(o, b + 40, d);
          wbytes8(o, b + 48, e);
          wbytes(o, b + 56, 117853008);
          wbytes8(o, b + 64, b + p2);
          o[b + 72] = 1;
          c = 65535, d = e = 4294967295, b += 76;
        }
        wbytes(o, b, 101010256);
        wbytes(o, b + 8, c);
        wbytes(o, b + 10, c);
        wbytes(o, b + 12, d);
        wbytes(o, b + 16, e);
      };
      var ZipPassThrough = /* @__PURE__ */ (function() {
        function ZipPassThrough2(filename) {
          this.filename = filename;
          this.c = crc();
          this.size = 0;
          this.compression = 0;
        }
        ZipPassThrough2.prototype.process = function(chunk, final) {
          this.ondata(null, chunk, final);
        };
        ZipPassThrough2.prototype.push = function(chunk, final) {
          if (!this.ondata)
            err(5);
          this.c.p(chunk);
          this.size += chunk.length;
          if (final)
            this.crc = this.c.d();
          this.process(chunk, final || false);
        };
        return ZipPassThrough2;
      })();
      exports.ZipPassThrough = ZipPassThrough;
      var ZipDeflate = /* @__PURE__ */ (function() {
        function ZipDeflate2(filename, opts) {
          var _this = this;
          if (!opts)
            opts = {};
          ZipPassThrough.call(this, filename);
          this.d = new Deflate(opts, function(dat, final) {
            _this.ondata(null, dat, final);
          });
          this.compression = 8;
          this.flag = dbf(opts.level);
        }
        ZipDeflate2.prototype.process = function(chunk, final) {
          try {
            this.d.push(chunk, final);
          } catch (e) {
            this.ondata(e, null, null);
          }
        };
        ZipDeflate2.prototype.push = function(chunk, final) {
          ZipPassThrough.prototype.push.call(this, chunk, final);
        };
        return ZipDeflate2;
      })();
      exports.ZipDeflate = ZipDeflate;
      var AsyncZipDeflate = /* @__PURE__ */ (function() {
        function AsyncZipDeflate2(filename, opts) {
          var _this = this;
          if (!opts)
            opts = {};
          ZipPassThrough.call(this, filename);
          this.d = new AsyncDeflate(opts, function(err2, dat, final) {
            _this.ondata(err2, dat, final);
          });
          this.compression = 8;
          this.flag = dbf(opts.level);
          this.terminate = this.d.terminate;
        }
        AsyncZipDeflate2.prototype.process = function(chunk, final) {
          this.d.push(chunk, final);
        };
        AsyncZipDeflate2.prototype.push = function(chunk, final) {
          ZipPassThrough.prototype.push.call(this, chunk, final);
        };
        return AsyncZipDeflate2;
      })();
      exports.AsyncZipDeflate = AsyncZipDeflate;
      var Zip = /* @__PURE__ */ (function() {
        function Zip2(cb) {
          this.ondata = cb;
          this.u = [];
          this.d = 1;
        }
        Zip2.prototype.add = function(file) {
          var _this = this;
          if (!this.ondata)
            err(5);
          try {
            if (this.d & 2)
              err(4 + (this.d & 1) * 8);
            var f = strToU8(file.filename), fl_1 = f.length;
            var com = file.comment, o = com && strToU8(com), ol = o ? o.length : 0;
            var u = fl_1 != file.filename.length || o && com.length != ol;
            var hl_1 = fl_1 + exfl(file.extra) + 30;
            if (fl_1 > 65535)
              err(11);
            if (ol > 65535)
              err(15);
            var header = new u8(hl_1);
            wzh(header, 0, file, f, u, -1, -1);
            var chks_1 = [header];
            var pAll_1 = function() {
              for (var _i = 0, chks_2 = chks_1; _i < chks_2.length; _i++) {
                var chk = chks_2[_i];
                _this.ondata(null, chk, false);
              }
              chks_1 = [];
            };
            var tr_1 = this.d;
            this.d = 0;
            var ind_1 = this.u.length;
            var uf_1 = mrg(file, {
              f,
              u,
              o,
              t: function() {
                if (file.terminate)
                  file.terminate();
              },
              r: function() {
                pAll_1();
                if (tr_1) {
                  var nxt = _this.u[ind_1 + 1];
                  if (nxt)
                    mt(nxt.r);
                  else
                    _this.d = 1;
                }
                tr_1 = 1;
              }
            });
            var cl_1 = 0;
            file.ondata = function(err2, dat, final) {
              if (err2) {
                _this.ondata(err2, dat, final);
                _this.terminate();
              } else {
                cl_1 += dat.length;
                chks_1.push(dat);
                if (final) {
                  var z64 = Math.max(cl_1, file.size) > 4294967295;
                  var dd = new u8(z64 ? 24 : 16);
                  wbytes(dd, 0, 134695760);
                  wbytes(dd, 4, file.crc);
                  wbytes8(dd, 8, cl_1);
                  wbytes8(dd, z64 ? 16 : 12, file.size);
                  chks_1.push(dd);
                  uf_1.c = cl_1, uf_1.b = hl_1 + cl_1 + dd.length, uf_1.crc = file.crc, uf_1.size = file.size;
                  if (tr_1)
                    uf_1.r();
                  tr_1 = 1;
                } else if (tr_1)
                  pAll_1();
              }
            };
            this.u.push(uf_1);
          } catch (e) {
            this.ondata(e, null, null);
          }
        };
        Zip2.prototype.end = function() {
          var _this = this;
          if (this.d & 2) {
            this.ondata(err(4 + (this.d & 1) * 8, 0, 1), null, null);
            return;
          }
          if (this.d)
            this.e();
          else
            this.u.push({
              r: function() {
                if (!(_this.d & 1))
                  return;
                _this.u.splice(-1, 1);
                _this.e();
              },
              t: function() {
              }
            });
          this.d = 3;
        };
        Zip2.prototype.e = function() {
          var bt = 0, l = 0, tl = 0, p2 = 0;
          for (var _i = 0, _a2 = this.u; _i < _a2.length; _i++) {
            var f = _a2[_i];
            tl += 46 + f.f.length + exfl(f.extra) + z64es(f.size, f.c, p2) + (f.o ? f.o.length : 0), p2 += f.b;
          }
          var out = new u8(tl + zfl(this.u.length, p2));
          for (var _b2 = 0, _c = this.u; _b2 < _c.length; _b2++) {
            var f = _c[_b2];
            bt = wzh(out, bt, f, f.f, f.u, f.c, l, f.o), l += f.b;
          }
          wzf(out, bt, p2, this.u.length, tl, l);
          this.ondata(null, out, true);
          this.d = 2;
        };
        Zip2.prototype.terminate = function() {
          for (var _i = 0, _a2 = this.u; _i < _a2.length; _i++) {
            var f = _a2[_i];
            f.t();
          }
          this.d = 2;
        };
        return Zip2;
      })();
      exports.Zip = Zip;
      function zip(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        var r = /* @__PURE__ */ Object.create(null);
        fltn(data, "", r, opts);
        var k = Object.keys(r);
        var lft = k.length, o = 0, tot = 0;
        var slft = lft, files = new Array(lft);
        var term = [];
        var tAll = function() {
          for (var i3 = 0; i3 < term.length; ++i3)
            term[i3]();
        };
        var cbd = function(a, b) {
          mt(function() {
            cb(a, b);
          });
        };
        mt(function() {
          cbd = cb;
        });
        var cbf = function() {
          var out = new u8(tot + zfl(slft, o)), oe = o, cdl = tot - o;
          for (var i3 = 0; i3 < slft; ++i3) {
            var f = files[i3];
            try {
              out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
              o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
            } catch (e) {
              return cbd(e, null);
            }
          }
          wzf(out, o, 0, files.length, cdl, oe);
          cbd(null, out);
        };
        if (!lft)
          cbf();
        var _loop_1 = function(i3) {
          var fn = k[i3];
          var _a2 = r[fn], file = _a2[0], p2 = _a2[1];
          var c = crc(), size = file.length;
          c.p(file);
          var f = strToU8(fn), s = f.length;
          var com = p2.comment, m = com && strToU8(com), ms = m ? m.length : 0;
          var exl;
          var compression = p2.level == 0 ? 0 : 8;
          var cbl = function(e, d) {
            if (e) {
              i3 = slft;
              tAll();
              cbd(e, null);
            } else {
              var l = d.length;
              files[i3] = mrg(p2, {
                size,
                crc: c.d(),
                c: d,
                f,
                m,
                u: s != fn.length || m && com.length != ms,
                o,
                compression
              });
              var linc = 30 + s + exl + z64es(size, l, -1) + l;
              tot += linc + 46 + s + exl + z64es(size, l, o) + ms;
              o += linc;
              if (!--lft)
                cbf();
            }
          };
          try {
            exl = exfl(p2.extra);
            if (s > 65535)
              err(11);
            if (ms > 65535)
              err(15);
            if (!compression)
              cbl(null, file);
            else if (size < 16e4)
              mt(function() {
                try {
                  cbl(null, deflateSync(file, p2));
                } catch (e) {
                  cbl(e, null);
                }
              });
            else
              term.push(deflate(file, p2, cbl));
          } catch (e) {
            cbl(e, null);
          }
          out_i_1 = i3;
        };
        var out_i_1;
        for (var i2 = 0; i2 < slft; ++i2) {
          _loop_1(i2);
          i2 = out_i_1;
        }
        return tAll;
      }
      function zipSync(data, opts) {
        if (!opts)
          opts = {};
        var r = /* @__PURE__ */ Object.create(null);
        var files = [];
        fltn(data, "", r, opts);
        var o = 0;
        var tot = 0;
        for (var fn in r) {
          var _a2 = r[fn], file = _a2[0], p2 = _a2[1];
          var compression = p2.level == 0 ? 0 : 8;
          var f = strToU8(fn), s = f.length;
          var com = p2.comment, m = com && strToU8(com), ms = m ? m.length : 0;
          var exl = exfl(p2.extra);
          if (s > 65535)
            err(11);
          if (ms > 65535)
            err(15);
          var d = compression ? deflateSync(file, p2) : file, l = d.length;
          var c = crc();
          c.p(file);
          files.push(mrg(p2, {
            size: file.length,
            crc: c.d(),
            c: d,
            f,
            m,
            u: s != fn.length || m && com.length != ms,
            o,
            compression
          }));
          var linc = 30 + s + exl + z64es(file.length, l, -1) + l;
          tot += linc + 46 + s + exl + z64es(file.length, l, o) + ms;
          o += linc;
        }
        var out = new u8(tot + zfl(files.length, o)), oe = o, cdl = tot - o;
        for (var i2 = 0; i2 < files.length; ++i2) {
          var f = files[i2];
          out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
          o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
        }
        wzf(out, o, 0, files.length, cdl, oe);
        return out;
      }
      var UnzipPassThrough = /* @__PURE__ */ (function() {
        function UnzipPassThrough2() {
        }
        UnzipPassThrough2.prototype.push = function(chunk, final) {
          this.ondata(null, chunk, final);
        };
        UnzipPassThrough2.compression = 0;
        return UnzipPassThrough2;
      })();
      exports.UnzipPassThrough = UnzipPassThrough;
      var UnzipInflate = /* @__PURE__ */ (function() {
        function UnzipInflate2() {
          var _this = this;
          this.i = new Inflate(function(dat, final) {
            _this.ondata(null, dat, final);
          });
        }
        UnzipInflate2.prototype.push = function(chunk, final) {
          try {
            this.i.push(chunk, final);
          } catch (e) {
            this.ondata(e, null, null);
          }
        };
        UnzipInflate2.compression = 8;
        return UnzipInflate2;
      })();
      exports.UnzipInflate = UnzipInflate;
      var AsyncUnzipInflate = /* @__PURE__ */ (function() {
        function AsyncUnzipInflate2(_, sz) {
          var _this = this;
          if (sz < 32e4) {
            this.i = new Inflate(function(dat, final) {
              _this.ondata(null, dat, final);
            });
          } else {
            this.i = new AsyncInflate(function(err2, dat, final) {
              _this.ondata(err2, dat, final);
            });
            this.terminate = this.i.terminate;
          }
        }
        AsyncUnzipInflate2.prototype.push = function(chunk, final) {
          if (this.i.terminate)
            chunk = slc(chunk, 0);
          try {
            this.i.push(chunk, final);
          } catch (e) {
            this.ondata(e, null, null);
          }
        };
        AsyncUnzipInflate2.compression = 8;
        return AsyncUnzipInflate2;
      })();
      exports.AsyncUnzipInflate = AsyncUnzipInflate;
      var Unzip = /* @__PURE__ */ (function() {
        function Unzip2(cb) {
          this.onfile = cb;
          this.k = [[]];
          this.o = {
            0: UnzipPassThrough
          };
          this.c = 0;
          this.p = et;
        }
        Unzip2.prototype.push = function(chunk, final) {
          var _this = this;
          if (!this.onfile)
            err(5);
          if (!this.p)
            err(4);
          for (; ; ) {
            if (this.c > 0) {
              var len = Math.min(this.c, chunk.length);
              var toAdd = chunk.subarray(0, len);
              this.c -= len;
              if (this.d)
                this.d.push(toAdd, !this.c);
              else
                this.k[0].push(toAdd);
              chunk = chunk.subarray(len);
              if (!chunk.length)
                break;
            } else {
              var f = 0, i2 = 0, is = void 0, buf = void 0;
              if (!this.p.length)
                buf = chunk;
              else if (!chunk.length)
                buf = this.p;
              else {
                buf = new u8(this.p.length + chunk.length);
                buf.set(this.p), buf.set(chunk, this.p.length);
              }
              var l = buf.length, oc = this.c, add3 = oc && this.d;
              var _loop_2 = function() {
                var sig = b4(buf, i2);
                if (sig == 67324752) {
                  f = 1, is = i2;
                  this_1.d = null;
                  this_1.c = 0;
                  var bf = b2(buf, i2 + 6), cmp_1 = b2(buf, i2 + 8), u = bf & 2048, dd = bf & 8, fnl = b2(buf, i2 + 26), es = b2(buf, i2 + 28);
                  if (l > i2 + 30 + fnl + es) {
                    var chks_3 = [];
                    this_1.k[1] = this_1.k[0];
                    this_1.k[0] = chks_3;
                    f = 2;
                    var mtm = rzd(b4(buf, i2 + 10)), lsc = b4(buf, i2 + 18), lsu = b4(buf, i2 + 22);
                    var fn_1 = dzs(buf.subarray(i2 + 30, i2 += 30 + fnl), u, this_1.filenameDecoder);
                    var _a2 = z64hs(buf, i2, es, lsc, lsu, 0), sc_1 = _a2[0], su_1 = _a2[1], z64 = _a2[3];
                    if (dd)
                      sc_1 = -1 - z64;
                    i2 += es;
                    this_1.c = sc_1;
                    var d_1;
                    var file_1 = {
                      name: fn_1,
                      compression: cmp_1,
                      mtime: mtm,
                      start: function() {
                        if (!file_1.ondata)
                          err(5);
                        if (!sc_1)
                          file_1.ondata(null, et, true);
                        else {
                          var ctr = _this.o[cmp_1];
                          if (!ctr)
                            file_1.ondata(err(14, "unknown compression type " + cmp_1, 1), null, null);
                          d_1 = sc_1 < 0 ? new ctr(fn_1) : new ctr(fn_1, sc_1, su_1);
                          d_1.ondata = function(err2, dat3, final2) {
                            file_1.ondata(err2, dat3, final2);
                          };
                          for (var _i = 0, chks_4 = chks_3; _i < chks_4.length; _i++) {
                            var dat2 = chks_4[_i];
                            d_1.push(dat2, false);
                          }
                          if (_this.k[0] == chks_3 && _this.c)
                            _this.d = d_1;
                          else
                            d_1.push(et, true);
                        }
                      },
                      terminate: function() {
                        if (d_1 && d_1.terminate)
                          d_1.terminate();
                      }
                    };
                    if (sc_1 >= 0)
                      file_1.size = sc_1, file_1.originalSize = su_1;
                    this_1.onfile(file_1);
                  }
                  return "break";
                } else if (oc) {
                  if (sig == 134695760) {
                    is = i2 += 12 + (oc == -2 && 8), f = 3, this_1.c = 0;
                    return "break";
                  } else if (sig == 33639248) {
                    is = i2, f = 3, this_1.c = 0;
                    return "break";
                  }
                }
              };
              var this_1 = this;
              for (; i2 < l - 4; ++i2) {
                var state_1 = _loop_2();
                if (state_1 === "break")
                  break;
              }
              this.p = et;
              if (oc < 0) {
                var dat = f ? buf.subarray(0, is - 12 - (oc == -2 && 8) - (b4(buf, is - 16) == 134695760 && 4)) : buf.subarray(0, i2);
                if (add3)
                  add3.push(dat, !!f);
                else
                  this.k[+(f == 2)].push(dat);
              }
              chunk = buf.subarray(i2);
              if (f < 2) {
                this.p = chunk;
                break;
              }
            }
          }
          if (final) {
            if (this.c)
              err(13);
            this.p = null;
          }
        };
        Unzip2.prototype.register = function(decoder) {
          this.o[decoder.compression] = decoder;
        };
        return Unzip2;
      })();
      exports.Unzip = Unzip;
      var mt = typeof queueMicrotask == "function" ? queueMicrotask : typeof setTimeout == "function" ? setTimeout : function(fn) {
        fn();
      };
      function unzip(data, opts, cb) {
        if (!cb)
          cb = opts, opts = {};
        if (typeof cb != "function")
          err(7);
        var term = [];
        var tAll = function() {
          for (var i3 = 0; i3 < term.length; ++i3)
            term[i3]();
        };
        var files = /* @__PURE__ */ Object.create(null);
        var cbd = function(a, b) {
          mt(function() {
            cb(a, b);
          });
        };
        mt(function() {
          cbd = cb;
        });
        var l = data.length;
        var e = l - 22;
        for (; b4(data, e) != 101010256; --e) {
          if (e < 0 || l - e > 65558) {
            cbd(err(13, 0, 1), null);
            return tAll;
          }
        }
        ;
        var lft = b2(data, e + 8);
        var o = b4(data, e + 16);
        if (b4(data, e - 20) == 117853008) {
          var ze = b8(data, e - 12);
          if (b4(data, ze) == 101075792) {
            lft = b4(data, ze + 32);
            o = b8(data, ze + 48);
          }
        }
        if (lft) {
          var slft_1 = lft;
          var fltr = opts && opts.filter;
          var fnd = opts && opts.filenameDecoder;
          var _loop_3 = function(i3) {
            var fn;
            var cbl = function(e2, d) {
              if (e2) {
                i3 = slft_1;
                tAll();
                cbd(e2, null);
              } else {
                if (d)
                  files[fn] = d;
                if (!--lft)
                  cbd(null, files);
              }
            };
            try {
              var _a2 = zh(data, o, fnd), c = _a2[0], mtm = _a2[1], sc_2 = _a2[2], su_2 = _a2[3], tfn = _a2[4], no = _a2[5], ea = _a2[6], off = _a2[7], b_1 = slzh(data, off);
              fn = tfn;
              o = no;
              if (o > l || b_1 + sc_2 > l || c == 8 && su_2 > sc_2 * 1032)
                err(13);
              if (!fltr || fltr({
                name: fn,
                compression: c,
                mtime: mtm,
                attrs: ea,
                size: sc_2,
                originalSize: su_2
              })) {
                if (!c)
                  cbl(null, slc(data, b_1, b_1 + sc_2));
                else if (c == 8) {
                  if (su_2 < 524288 || sc_2 > 0.8 * su_2)
                    mt(function() {
                      try {
                        cbl(null, inflateSync(data.subarray(b_1, b_1 + sc_2), { out: new u8(su_2) }));
                      } catch (e2) {
                        cbl(e2, null);
                      }
                    });
                  else
                    term.push(inflate(slc(data, b_1, b_1 + sc_2), { size: su_2, consume: true }, cbl));
                } else
                  err(14, "unknown compression type " + c);
              } else
                cbl(null, null);
            } catch (e2) {
              cbl(e2, null);
            }
            out_i_2 = i3;
          };
          var out_i_2;
          for (var i2 = 0; i2 < slft_1; ++i2) {
            _loop_3(i2);
            i2 = out_i_2;
          }
        } else
          cbd(null, files);
        return tAll;
      }
      function unzipSync(data, opts) {
        var files = /* @__PURE__ */ Object.create(null);
        var l = data.length;
        var e = l - 22;
        for (; b4(data, e) != 101010256; --e) {
          if (e < 0 || l - e > 65558)
            err(13);
        }
        ;
        var c = b2(data, e + 8);
        var o = b4(data, e + 16);
        if (b4(data, e - 20) == 117853008) {
          var ze = b8(data, e - 12);
          if (b4(data, ze) == 101075792) {
            c = b4(data, ze + 32);
            o = b8(data, ze + 48);
          }
        }
        if (!c)
          return files;
        var fltr = opts && opts.filter;
        var fnd = opts && opts.filenameDecoder;
        for (var i2 = 0; i2 < c; ++i2) {
          var _a2 = zh(data, o, fnd), c_1 = _a2[0], mtm = _a2[1], sc = _a2[2], su = _a2[3], fn = _a2[4], no = _a2[5], ea = _a2[6], off = _a2[7], b = slzh(data, off);
          o = no;
          if (o > l || b + sc > l || c_1 == 8 && su > sc * 1032)
            err(13);
          if (!fltr || fltr({
            name: fn,
            compression: c_1,
            mtime: mtm,
            attrs: ea,
            size: sc,
            originalSize: su
          })) {
            if (!c_1)
              files[fn] = slc(data, b, b + sc);
            else if (c_1 == 8)
              files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) });
            else
              err(14, "unknown compression type " + c_1);
          }
        }
        return files;
      }
    }
  });

  // shims/os.js
  var require_os = __commonJS({
    "shims/os.js"(exports, module) {
      "use strict";
      init_inject();
      module.exports = { hostname: () => "web", homedir: () => "/home", tmpdir: () => "/tmp", networkInterfaces: () => ({}), platform: () => "web", type: () => "Web", release: () => "", totalmem: () => 0, freemem: () => 0, cpus: () => [], EOL: "\n" };
    }
  });

  // shims/child_process.js
  var require_child_process = __commonJS({
    "shims/child_process.js"(exports, module) {
      "use strict";
      init_inject();
      var fs = require_fs();
      var path = require_path_browserify();
      var { unzipSync } = require_browser();
      function execFile(cmd, args, opts, cb) {
        const done = [args, opts, cb].find((x) => typeof x === "function");
        const a = Array.isArray(args) ? args : [];
        setTimeout(() => {
          try {
            if (/tar(\.exe)?$/i.test(String(cmd)) && a[0] === "-x" && a.includes("-f") && a.includes("-C")) {
              const zip = a[a.indexOf("-f") + 1];
              const dir = a[a.indexOf("-C") + 1];
              const out = unzipSync(new Uint8Array(fs.readFileSync(zip)));
              for (const name of Object.keys(out)) {
                if (name.endsWith("/")) continue;
                fs.writeFileSync(path.join(dir, name), out[name]);
              }
              return done && done(null, "", "");
            }
            if (/cmd\.exe$/i.test(String(cmd))) return done && done(null, "", "");
            return done && done(new Error("網頁版不支援這個動作"), "", "");
          } catch (e) {
            return done && done(e, "", String(e && e.message));
          }
        }, 0);
        return { on() {
        }, kill() {
        } };
      }
      function spawn() {
        throw new Error("網頁版不支援這個動作");
      }
      module.exports = { execFile, spawn, exec: (c, o, cb) => execFile(c, [], o, cb) };
    }
  });

  // shims/url.js
  var require_url = __commonJS({
    "shims/url.js"(exports, module) {
      "use strict";
      init_inject();
      var U = globalThis.URL;
      var base = () => globalThis.__KBG_BASE__ || self.location.origin + "/";
      module.exports = {
        pathToFileURL: (p2) => new U(String(p2).replace(/^\/kbg\//, ""), base()),
        fileURLToPath: (u) => new U(u).pathname,
        URL: U,
        URLSearchParams: globalThis.URLSearchParams,
        parse: (s) => new U(s, "http://127.0.0.1")
      };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/schema-utils-DX7uVwiJ.mjs
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }
  function roundTo(num, decimals) {
    const factor = 10 ** decimals;
    return Math.round(num * factor) / factor;
  }
  function isObject(value) {
    return typeof value === "object" && value !== null;
  }
  function isNumberArray(value) {
    if (!Array.isArray(value)) return false;
    for (const item of value) if (typeof item !== "number" || !Number.isFinite(item)) return false;
    return true;
  }
  var init_schema_utils_DX7uVwiJ = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/schema-utils-DX7uVwiJ.mjs"() {
      init_inject();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/schema-CgTDED3c.js
  function isObject2(value) {
    return !!value && !Array.isArray(value) && typeof value === "object";
  }
  function isFiniteNumber(value) {
    return Number.isFinite(value);
  }
  function isFunction(fn) {
    return typeof fn === "function";
  }
  function defineOwnDataField(target, key, value) {
    const record = target;
    if (key in target) {
      const existing = Object.getOwnPropertyDescriptor(target, key);
      if (existing && "value" in existing && existing.writable) {
        record[key] = value;
        return;
      }
    } else {
      const prototype = Object.getPrototypeOf(target);
      if (prototype === Object.prototype || prototype === null) {
        record[key] = value;
        return;
      }
    }
    Object.defineProperty(target, key, {
      value,
      writable: true,
      enumerable: true,
      configurable: true
    });
  }
  function assignObjectFields(target, source) {
    const fields = source;
    for (const key in fields) if (Object.hasOwn(fields, key)) defineOwnDataField(target, key, fields[key]);
  }
  function assignEnumerableDataFields(target, ...sources) {
    for (const source of sources) {
      if (source == null) continue;
      const fields = Object(source);
      assignObjectFields(target, fields);
      for (const key of Object.getOwnPropertySymbols(fields)) {
        if (!Object.getOwnPropertyDescriptor(fields, key)?.enumerable) continue;
        defineOwnDataField(target, key, fields[key]);
      }
    }
    return target;
  }
  function isPromiseLike(value) {
    return "then" in value && typeof value.then === "function";
  }
  function validateSync(schema, input) {
    const result = schema["~standard"].validate(input);
    if (isPromiseLike(result)) {
      Promise.resolve(result).catch((error) => {
        console.error("Async Standard Schema validation rejected", error);
      });
      throw new TypeError("Async Standard Schema validation is not supported");
    }
    return result;
  }
  function defineSchema(validate) {
    return {
      "~standard": {
        version: 1,
        vendor: "@open-spaced-repetition/srs-kit",
        validate
      },
      parse(input) {
        const result = validate(input);
        if (result.issues) throw new SRSSchemaError(result.issues);
        return result.value;
      },
      safeParse(input) {
        const result = validate(input);
        if (result.issues) return {
          success: false,
          issues: result.issues
        };
        return {
          success: true,
          data: result.value
        };
      }
    };
  }
  function parse(schema, input) {
    const result = validateSync(schema, input);
    if (result.issues) throw new SRSSchemaError(result.issues);
    return result.value;
  }
  function isValidDate(value) {
    return value instanceof Date && value.getTime() !== 0 && Number.isFinite(value.getTime());
  }
  function createLazyIterable(keys, getValue) {
    return {
      map(callback) {
        return Array.from(this, (value) => callback(value));
      },
      [Symbol.iterator]() {
        let index = 0;
        const iterator = {
          next() {
            if (index >= keys.length) return {
              value: void 0,
              done: true
            };
            return {
              value: getValue(keys[index++]),
              done: false
            };
          },
          [Symbol.iterator]() {
            return iterator;
          }
        };
        return iterator;
      }
    };
  }
  function runMiddlewares(handlers, context, terminal) {
    if (handlers.length === 0) {
      terminal(context);
      return;
    }
    let index = -1;
    const dispatch = (nextIndex) => {
      if (nextIndex <= index) throw new Error("Middleware next() called multiple times");
      index = nextIndex;
      if (nextIndex >= handlers.length) {
        terminal(context);
        return;
      }
      const handler2 = handlers[nextIndex];
      if (!handler2) {
        dispatch(nextIndex + 1);
        return;
      }
      handler2(context, () => dispatch(nextIndex + 1));
    };
    dispatch(0);
  }
  var emptyRecordPrototype, SRSSchemaError, emptyObjectSchema, numberSchema, dateSchema, desiredRetentionSchema, elapsedDaysSchema, scheduledDaysSchema, fractionalDaysConfigSchema;
  var init_schema_CgTDED3c = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/schema-CgTDED3c.js"() {
      init_inject();
      emptyRecordPrototype = Object.freeze(/* @__PURE__ */ Object.create(null));
      SRSSchemaError = class SRSSchemaError2 extends Error {
        issues;
        constructor(issues) {
          super(issues.map((issue) => issue.message).join("\n"));
          this.name = "SRSSchemaError";
          this.issues = issues;
          Error?.captureStackTrace?.(this, SRSSchemaError2);
        }
      };
      emptyObjectSchema = defineSchema((value) => {
        if (!isObject2(value) || Object.keys(value).length > 0) return { issues: [{ message: "Expected empty object" }] };
        return { value: {} };
      });
      numberSchema = defineSchema((value) => isFiniteNumber(value) ? { value } : { issues: [{ message: "Expected finite number" }] });
      dateSchema = defineSchema((value) => isValidDate(value) ? { value } : { issues: [{ message: "Expected valid Date" }] });
      desiredRetentionSchema = defineSchema((value) => isFiniteNumber(value) && value > 0 && value < 1 ? { value } : { issues: [{ message: "desiredRetention must be finite and in (0, 1)" }] });
      elapsedDaysSchema = defineSchema((value) => isFiniteNumber(value) && value >= 0 ? { value } : { issues: [{ message: "elapsedDays must be finite and non-negative" }] });
      scheduledDaysSchema = defineSchema((value) => isFiniteNumber(value) && value >= 0 ? { value } : { issues: [{ message: "scheduledDays must be finite and non-negative" }] });
      fractionalDaysConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected fractional days config" }] };
        const fractionalDays = value.fractionalDays === void 0 ? false : value.fractionalDays;
        if (typeof fractionalDays !== "boolean") return { issues: [{ message: "Expected fractionalDays to be a boolean" }] };
        return { value: { fractionalDays } };
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/define-chrono-DVqT65EB.js
  function defineChronoTimeNormalizer(validate) {
    return defineSchema(validate);
  }
  function resolveChronoTimeNormalizer(normalize) {
    if (typeof normalize === "function") return defineChronoTimeNormalizer(normalize);
    return normalize;
  }
  function defineChrono(definition) {
    return {
      schema: {
        time: definition.schema.time,
        ...definition.schema.config ? { config: definition.schema.config } : {},
        ...definition.schema.card ? { card: definition.schema.card } : {},
        ...definition.schema.revlog ? { revlog: definition.schema.revlog } : {}
      },
      normalize: resolveChronoTimeNormalizer(definition.normalize),
      defaultValue: definition.defaultValue ?? {},
      create: definition.create
    };
  }
  var init_define_chrono_DVqT65EB = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/define-chrono-DVqT65EB.js"() {
      init_inject();
      init_schema_CgTDED3c();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/state-B8lS4k1a.js
  var Rating, ratings, grades, ratingSchema, gradeSchema, State, states, stateSchema;
  var init_state_B8lS4k1a = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/state-B8lS4k1a.js"() {
      init_inject();
      init_schema_CgTDED3c();
      Rating = Object.freeze({
        Manual: 0,
        Again: 1,
        Hard: 2,
        Good: 3,
        Easy: 4
      });
      ratings = Object.freeze([
        Rating.Manual,
        Rating.Again,
        Rating.Hard,
        Rating.Good,
        Rating.Easy
      ]);
      grades = Object.freeze([
        Rating.Again,
        Rating.Hard,
        Rating.Good,
        Rating.Easy
      ]);
      ratingSchema = defineSchema((value) => value === Rating.Manual || value === Rating.Again || value === Rating.Hard || value === Rating.Good || value === Rating.Easy ? { value } : { issues: [{ message: "Expected rating" }] });
      gradeSchema = defineSchema((value) => value === Rating.Again || value === Rating.Hard || value === Rating.Good || value === Rating.Easy ? { value } : { issues: [{ message: "Expected grade" }] });
      State = Object.freeze({
        New: 0,
        Learning: 1,
        Review: 2,
        Relearning: 3
      });
      states = Object.freeze([
        State.New,
        State.Learning,
        State.Review,
        State.Relearning
      ]);
      stateSchema = defineSchema((value) => value === State.New || value === State.Learning || value === State.Review || value === State.Relearning ? { value } : { issues: [{ message: "Expected state" }] });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/middleware-CkL5v5zL.js
  function defineMiddleware(definition) {
    return definition;
  }
  var statsConfigSchema, statsFieldsSchema, schedulerStatsMiddleware;
  var init_middleware_CkL5v5zL = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/middleware-CkL5v5zL.js"() {
      init_inject();
      init_schema_CgTDED3c();
      init_state_B8lS4k1a();
      statsConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected stats config object" }] };
        const { clearStatsOnForget } = value;
        if (clearStatsOnForget === void 0) return { value: { clearStatsOnForget: true } };
        if (typeof clearStatsOnForget !== "boolean") return { issues: [{ message: "Expected boolean clearStatsOnForget" }] };
        return { value: { clearStatsOnForget } };
      });
      statsFieldsSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected stats object" }] };
        const { reps, lapses } = value;
        if (typeof reps !== "number" || !Number.isSafeInteger(reps) || reps < 0) return { issues: [{ message: "Expected non-negative integer reps" }] };
        if (typeof lapses !== "number" || !Number.isSafeInteger(lapses) || lapses < 0) return { issues: [{ message: "Expected non-negative integer lapses" }] };
        return { value: {
          reps,
          lapses
        } };
      });
      schedulerStatsMiddleware = defineMiddleware({
        name: Symbol("srs-kit.stats"),
        schema: {
          config: statsConfigSchema,
          card: statsFieldsSchema
        },
        defaultValue: { card(ctx) {
          if (ctx.operation === "forget" && ctx.config.clearStatsOnForget === false) {
            const card = ctx.input;
            return {
              reps: card.reps,
              lapses: card.lapses
            };
          }
          return {
            reps: 0,
            lapses: 0
          };
        } },
        handlers: {
          review(ctx, next) {
            next();
            const card = ctx.input.card;
            const previousState = card.state;
            const previousLapses = card.lapses;
            const isLapse = ctx.input.grade === Rating.Again && previousState === State.Review;
            ctx.result.card.reps = card.reps + 1;
            ctx.result.card.lapses = isLapse ? previousLapses + 1 : previousLapses;
          },
          rollback(ctx, next) {
            next();
            const card = ctx.input.card;
            const revlog = ctx.input.revlog;
            const isLapse = revlog.rating === Rating.Again && revlog.state === State.Review;
            ctx.result.card.reps = Math.max(0, card.reps - 1);
            ctx.result.card.lapses = Math.max(0, card.lapses - (isLapse ? 1 : 0));
          }
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/model/index.js
  function defineModel(definition) {
    return definition;
  }
  var init_model = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/model/index.js"() {
      init_inject();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/status-Bx46bpYh.js
  var scheduleStatuses, scheduleStatusSchema;
  var init_status_Bx46bpYh = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/status-Bx46bpYh.js"() {
      init_inject();
      init_schema_CgTDED3c();
      scheduleStatuses = Object.freeze([
        "new",
        "learning",
        "review"
      ]);
      scheduleStatusSchema = defineSchema((value) => value === "new" || value === "learning" || value === "review" ? { value } : { issues: [{ message: "Expected schedule status" }] });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/scheduler-BnkL-8NY.js
  function getAttachedValue(target, key) {
    return target[key];
  }
  function rememberAttachedValue(target, key, value) {
    Object.defineProperty(target, key, {
      value,
      writable: false,
      enumerable: false,
      configurable: false
    });
    return target;
  }
  function createSchedulerSchema(ctx) {
    const { model, chrono, middlewares } = ctx;
    const modelConfigSchema = model.schema.config;
    const chronoSchema = chrono.schema;
    const chronoConfigSchema = chronoSchema.config;
    const chronoCardSchema = chronoSchema.card;
    const chronoRevlogSchema = chronoSchema.revlog;
    const middlewareConfigSchemas = [];
    const middlewareCardInitInputSchemas = [];
    const middlewareCardSchemas = [];
    const middlewareRevlogSchemas = [];
    for (const middleware of middlewares) {
      const schema = middleware.schema;
      if (!schema) continue;
      if (schema.config) middlewareConfigSchemas.push(schema.config);
      if (schema.cardInitInput) middlewareCardInitInputSchemas.push(schema.cardInitInput);
      if (schema.card) middlewareCardSchemas.push(schema.card);
      if (schema.revlog) middlewareRevlogSchemas.push(schema.revlog);
    }
    const scheduleStatusSchema2 = defineSchema((value) => {
      if (typeof value !== "string") return { issues: [{ message: "Expected scheduleStatus string" }] };
      let isKnownStatus = scheduleStatuses.includes(value);
      for (const middleware of middlewares) {
        if (isKnownStatus) break;
        isKnownStatus = middleware.scheduleStatus?.includes(value) === true;
      }
      if (!isKnownStatus) return { issues: [{ message: "Expected known scheduleStatus" }] };
      return { value };
    });
    const parseCoreFields = (fields, options) => {
      const scheduleStatus = validateSync(scheduleStatusSchema2, fields.scheduleStatus);
      if (scheduleStatus.issues) return scheduleStatus;
      const state = validateSync(stateSchema, fields.state);
      if (state.issues) return state;
      if (!options?.rating) return { value: {
        state: state.value,
        scheduleStatus: scheduleStatus.value
      } };
      const rating = validateSync(gradeSchema, fields.rating);
      if (rating.issues) return rating;
      return { value: {
        state: state.value,
        scheduleStatus: scheduleStatus.value,
        rating: rating.value
      } };
    };
    return {
      config: defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected scheduler config object" }] };
        const modelResult = validateSync(modelConfigSchema, value);
        if (modelResult.issues) return modelResult;
        const result = {};
        assignObjectFields(result, modelResult.value);
        if (chronoConfigSchema) {
          const chronoResult = validateSync(chronoConfigSchema, value);
          if (chronoResult.issues) return chronoResult;
          assignObjectFields(result, chronoResult.value);
        }
        for (const schema of middlewareConfigSchemas) {
          const middlewareResult = validateSync(schema, value);
          if (middlewareResult.issues) return middlewareResult;
          assignObjectFields(result, middlewareResult.value);
        }
        return { value: rememberAttachedValue(result, parsedModelConfigSymbol, modelResult.value) };
      }),
      cardInitInput: defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected card init input object" }] };
        const { now: now4, ...middlewareValue } = value;
        let firstMiddlewareFields;
        let combinedFields;
        for (const schema of middlewareCardInitInputSchemas) {
          const middlewareResult = validateSync(schema, middlewareValue);
          if (middlewareResult.issues) return middlewareResult;
          const fields = middlewareResult.value;
          if (firstMiddlewareFields === void 0) {
            firstMiddlewareFields = fields;
            continue;
          }
          combinedFields ??= { ...firstMiddlewareFields };
          assignObjectFields(combinedFields, fields);
        }
        return { value: {
          input: combinedFields ?? firstMiddlewareFields ?? {},
          now: now4
        } };
      }),
      card: defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected card object" }] };
        const modelResult = validateSync(model.schema.memoryState, value);
        if (modelResult.issues) return modelResult;
        const memoryState = modelResult.value;
        const card = { ...memoryState };
        if (chronoCardSchema) {
          const chronoCard = validateSync(chronoCardSchema, value);
          if (chronoCard.issues) return chronoCard;
          assignEnumerableDataFields(card, chronoCard.value);
        }
        const coreFields = parseCoreFields(value);
        if (coreFields.issues) return coreFields;
        card.state = coreFields.value.state;
        card.scheduleStatus = coreFields.value.scheduleStatus;
        for (const schema of middlewareCardSchemas) {
          const middlewareCard = validateSync(schema, value);
          if (middlewareCard.issues) return middlewareCard;
          assignEnumerableDataFields(card, middlewareCard.value);
        }
        return { value: rememberAttachedValue(card, parsedCardMemoryStateSymbol, memoryState) };
      }),
      revlog: defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected revlog object" }] };
        const modelResult = validateSync(model.schema.memoryState, value);
        if (modelResult.issues) return modelResult;
        const result = modelResult.value;
        if (chronoRevlogSchema) {
          const chronoRevlog = validateSync(chronoRevlogSchema, value);
          if (chronoRevlog.issues) return chronoRevlog;
          assignEnumerableDataFields(result, chronoRevlog.value);
        }
        const coreFields = parseCoreFields(value, { rating: true });
        if (coreFields.issues) return coreFields;
        result.scheduleStatus = coreFields.value.scheduleStatus;
        result.rating = coreFields.value.rating;
        result.state = coreFields.value.state;
        for (const schema of middlewareRevlogSchemas) {
          const middlewareRevlog = validateSync(schema, value);
          if (middlewareRevlog.issues) return middlewareRevlog;
          assignEnumerableDataFields(result, middlewareRevlog.value);
        }
        return { value: result };
      }),
      scheduleStatus: scheduleStatusSchema2
    };
  }
  function resolveChronoDefault(value) {
    return isFunction(value) ? value : void 0;
  }
  function createSchedulerDefaultValue(ctx) {
    const { model, chrono, middlewares } = ctx;
    const chronoCardDefault = resolveChronoDefault(chrono.defaultValue?.card);
    const cardDefaults = middlewares.map((middleware) => middleware.defaultValue?.card).filter(isFunction);
    return { newCard(defaultValue, time) {
      const { config } = defaultValue;
      const card = Object.assign(Object.create(emptyRecordPrototype), model.defaultValue.memoryState({ config }));
      card.state = State.New;
      card.scheduleStatus = "new";
      if (chronoCardDefault) Object.assign(card, chronoCardDefault({
        config,
        time,
        previous: null
      }));
      for (const getDefaults of cardDefaults) Object.assign(card, getDefaults(defaultValue));
      return Object.setPrototypeOf(card, Object.prototype);
    } };
  }
  function flattenMiddlewares(node) {
    if (!node) return emptyMiddlewares;
    const middlewares = new Array(node.length);
    let index = node.length;
    for (let current = node; current; current = current.parent) middlewares[--index] = current.middleware;
    return middlewares;
  }
  function defineScheduler(definition) {
    const { model, chrono } = definition;
    function build2(node) {
      let middlewares;
      let defaultValue;
      let schedulerSchema;
      let initialized = false;
      const getMiddlewares = () => {
        middlewares ??= flattenMiddlewares(node);
        return middlewares;
      };
      const scheduler = {
        name: model.name,
        modelDef: model,
        chronoDef: chrono,
        get defaultValue() {
          defaultValue ??= createSchedulerDefaultValue({
            model,
            chrono,
            middlewares: getMiddlewares()
          });
          return defaultValue;
        },
        get schema() {
          schedulerSchema ??= createSchedulerSchema({
            model,
            chrono,
            middlewares: getMiddlewares()
          });
          return schedulerSchema;
        },
        create(ctx) {
          if (!initialized) {
            schedulerSchema = scheduler.schema;
            defaultValue = scheduler.defaultValue;
            initialized = true;
          }
          return new BaseScheduler({
            model,
            chrono,
            schema: schedulerSchema,
            defaultValue,
            middlewares,
            config: ctx.config
          });
        },
        use(...added) {
          if (added.length === 0) return scheduler;
          let child = node;
          let length = node?.length ?? 0;
          for (const middleware of added) child = {
            parent: child,
            middleware,
            length: ++length
          };
          return build2(child);
        }
      };
      return scheduler;
    }
    return build2();
  }
  var parsedModelConfigSymbol, parsedCardMemoryStateSymbol, DEFAULT_DESIRED_RETENTION, FORWARD_PREPARE_OPTIONS, ReviewInput, BaseScheduler, emptyMiddlewares;
  var init_scheduler_BnkL_8NY = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/scheduler-BnkL-8NY.js"() {
      init_inject();
      init_schema_CgTDED3c();
      init_state_B8lS4k1a();
      init_status_Bx46bpYh();
      parsedModelConfigSymbol = Symbol("parsedModelConfig");
      parsedCardMemoryStateSymbol = Symbol("parsedCardMemoryState");
      DEFAULT_DESIRED_RETENTION = 0.9;
      FORWARD_PREPARE_OPTIONS = { freezeCard: false };
      ReviewInput = class {
        input;
        constructor(input) {
          this.input = input;
        }
        get card() {
          return this.input.card;
        }
        set card(_value) {
          throw new Error("Review input card cannot be changed");
        }
        get grade() {
          return this.input.grade;
        }
        set grade(_value) {
          throw new Error("Review input grade cannot be changed");
        }
        get now() {
          return this.input.now;
        }
        set now(_value) {
          throw new Error("Review input now cannot be changed");
        }
      };
      BaseScheduler = class {
        config;
        model;
        chrono;
        schedulerDefinition;
        defaultValue;
        schema;
        nextIntervalHandlers;
        reviewHandlers;
        reviewIntervalHandlers;
        rollbackHandlers;
        constructor(ctx) {
          const { model, chrono, schema, defaultValue, middlewares = [] } = ctx;
          this.schedulerDefinition = Object.freeze({
            model,
            chrono
          });
          this.schema = schema;
          this.defaultValue = defaultValue;
          const config = parse(schema.config, ctx.config);
          this.config = config;
          this.model = model.create({
            config: getAttachedValue(config, parsedModelConfigSymbol),
            bypass: true
          });
          this.chrono = Reflect.apply(chrono.create, chrono, [{ config }]);
          this.nextIntervalHandlers = middlewares.map((middleware) => middleware.handlers?.nextInterval);
          this.reviewHandlers = middlewares.map((middleware) => middleware.handlers?.review);
          this.reviewIntervalHandlers = this.reviewHandlers.flatMap((handler2, index) => [handler2, this.nextIntervalHandlers[index]]);
          this.rollbackHandlers = middlewares.map((middleware) => middleware.handlers?.rollback);
        }
        get definition() {
          return this.schedulerDefinition;
        }
        createNewCard = (options) => {
          const { now: now4, input } = parse(this.schema.cardInitInput, options === void 0 ? {} : options);
          return this.defaultValue.newCard({
            operation: "newCard",
            config: this.config,
            input
          }, this.parseNow(now4));
        };
        newCard = this.createNewCard;
        /**
        * Replays a review history and returns the card and revlog produced by each
        * review.
        *
        * The history is consumed as given: it must already be sorted by review time
        * and must not contain manual ratings.
        */
        forward = (input) => {
          const { history } = input;
          if (history.length === 0) return [];
          const results = new Array(history.length);
          const initialCard = input.initialCard == null ? this.createNewCard({ now: history[0].reviewTime }) : input.initialCard;
          let card = parse(this.schema.card, initialCard);
          for (let index = 0; index < history.length; index++) {
            const review = history[index];
            const now4 = review.reviewTime;
            const prepared = this.prepareParsedReview(card, now4, FORWARD_PREPARE_OPTIONS);
            const result = this.parseReviewResult(this.runReview(prepared, review.rating, now4));
            results[index] = result;
            card = result.card;
          }
          return results;
        };
        forget = (input) => {
          const card = parse(this.schema.card, input.card);
          const now4 = this.parseNow(input.now);
          return this.defaultValue.newCard({
            operation: "forget",
            config: this.config,
            input: card
          }, now4);
        };
        nextInterval = (memoryState, desiredRetention, context) => {
          const grade = parse(gradeSchema, context.grade);
          const elapsedDays = parse(elapsedDaysSchema, context.elapsedDays);
          const retention = parse(desiredRetentionSchema, desiredRetention);
          const card = Object.freeze(parse(this.schema.card, context.card));
          const _memoryState = getAttachedValue(card, parsedCardMemoryStateSymbol);
          if (!_memoryState) throw new Error("Parsed scheduler card is missing model memory state");
          const nextMemoryState = parse(this.schedulerDefinition.model.schema.memoryState, memoryState);
          const candidate = this.createCandidate(_memoryState, elapsedDays, void 0, [grade, nextMemoryState], retention);
          const ctx = {
            instance: this,
            config: this.config,
            input: Object.freeze({
              card,
              grade,
              desiredRetention: retention
            }),
            elapsedDays,
            scheduledDays: void 0,
            candidate
          };
          runMiddlewares(this.nextIntervalHandlers, ctx, (ctx2) => {
            const memoryState2 = ctx2.candidate.step(ctx2.input.grade);
            ctx2.scheduledDays ??= ctx2.candidate.nextInterval(memoryState2, parse(desiredRetentionSchema, ctx2.candidate.desiredRetention[ctx2.input.grade]));
          });
          return parse(scheduledDaysSchema, ctx.scheduledDays);
        };
        review = (input) => {
          const { card: inputCard, grade: inputGrade } = input;
          const grade = parse(gradeSchema, inputGrade);
          const now4 = this.parseNow(input.now);
          const prepared = this.prepareReview(inputCard, now4);
          return this.parseReviewResult(this.runReview(prepared, grade, now4));
        };
        preview = (input) => {
          const inputCard = input.card;
          const now4 = this.parseNow(input.now);
          const prepared = this.prepareReview(inputCard, now4);
          return createLazyIterable(grades, (grade) => {
            const { card, revlog } = this.parseReviewResult(this.runReview(prepared, grade, now4));
            return {
              grade,
              card,
              revlog
            };
          });
        };
        rollback = (input) => {
          const { card: inputCard, revlog: inputRevlog } = input;
          const revlog = parse(this.schema.revlog, inputRevlog);
          const card = parse(this.schema.card, inputCard);
          const ctx = {
            instance: this,
            config: this.config,
            input: {
              card: Object.freeze(card),
              revlog: Object.freeze(revlog)
            },
            result: { card: {} }
          };
          runMiddlewares(this.rollbackHandlers, ctx, (ctx2) => this.finalizeRollback(ctx2));
          this.applyRollbackChronoDefaults(ctx.result, revlog);
          return parse(this.schema.card, ctx.result.card);
        };
        prepareReview(inputCard, now4) {
          const parsedCard = parse(this.schema.card, inputCard);
          return this.prepareParsedReview(parsedCard, now4);
        }
        prepareParsedReview(parsedCard, now4, { freezeCard = true } = {}) {
          const memoryState = getAttachedValue(parsedCard, parsedCardMemoryStateSymbol);
          if (!memoryState) throw new Error("Parsed scheduler card is missing model memory state");
          const card = freezeCard ? Object.freeze(parsedCard) : parsedCard;
          const time = parse(this.schedulerDefinition.chrono.normalize, {
            card,
            time: now4
          });
          const _elapsedDays = card.state === State.New ? 0 : this.chrono.difference(time.previous ?? time.current, now4);
          const elapsedDays = elapsedDaysSchema.parse(_elapsedDays);
          const retrievability = this.model.forgettingCurve(memoryState, elapsedDays);
          return {
            card,
            time,
            elapsedDays,
            memoryState,
            retrievability,
            candidate: this.createCandidate(memoryState, elapsedDays, retrievability)
          };
        }
        createCandidate(memoryState, elapsedDays, retrievability, initial, desiredRetention = DEFAULT_DESIRED_RETENTION) {
          const memoryStateByGrade = new Map(initial ? [initial] : void 0);
          const gradeByMemoryState = /* @__PURE__ */ new Map();
          const step = (grade) => {
            let nextMemoryState = memoryStateByGrade.get(grade);
            if (nextMemoryState === void 0) {
              retrievability ??= this.model.forgettingCurve(memoryState, elapsedDays);
              nextMemoryState = this.model.step({
                memoryState,
                rating: grade,
                elapsedDays,
                retrievability
              });
              memoryStateByGrade.set(grade, nextMemoryState);
            }
            gradeByMemoryState.set(nextMemoryState, grade);
            return nextMemoryState;
          };
          const findGrade = (nextMemoryState) => gradeByMemoryState.get(nextMemoryState);
          const intervalCache = /* @__PURE__ */ new Map();
          const nextInterval = (nextMemoryState, desiredRetention2) => {
            let inner = intervalCache.get(nextMemoryState);
            if (inner) {
              const cached = inner.get(desiredRetention2);
              if (cached !== void 0) return cached;
            } else {
              inner = /* @__PURE__ */ new Map();
              intervalCache.set(nextMemoryState, inner);
            }
            const value = this.model.nextInterval(nextMemoryState, desiredRetention2);
            inner.set(desiredRetention2, value);
            return value;
          };
          return {
            desiredRetention: {
              [Rating.Again]: desiredRetention,
              [Rating.Hard]: desiredRetention,
              [Rating.Good]: desiredRetention,
              [Rating.Easy]: desiredRetention
            },
            step,
            findGrade,
            nextInterval
          };
        }
        runReview(prepared, grade, now4) {
          const ctx = {
            instance: this,
            config: this.config,
            input: new ReviewInput({
              card: prepared.card,
              grade,
              now: now4
            }),
            elapsedDays: prepared.elapsedDays,
            retrievability: prepared.retrievability,
            scheduledDays: void 0,
            candidate: prepared.candidate,
            result: {
              card: {},
              revlog: {}
            }
          };
          runMiddlewares(this.reviewIntervalHandlers, ctx, (ctx2) => {
            const memoryState = ctx2.candidate.step(ctx2.input.grade);
            ctx2.scheduledDays ??= ctx2.candidate.nextInterval(memoryState, parse(desiredRetentionSchema, ctx2.candidate.desiredRetention[ctx2.input.grade]));
            this.finalizeReview(prepared, ctx2, memoryState);
          });
          this.applyReviewChronoDefaults(prepared, ctx);
          return ctx.result;
        }
        parseReviewResult(result) {
          return {
            card: parse(this.schema.card, result.card),
            revlog: parse(this.schema.revlog, result.revlog)
          };
        }
        finalizeReview(prepared, ctx, newMemoryState) {
          const { memoryState } = prepared;
          const { grade } = ctx.input;
          const result = ctx.result;
          assignEnumerableDataFields(result.card, newMemoryState, {
            state: State.Review,
            scheduleStatus: "review"
          });
          assignEnumerableDataFields(result.revlog, memoryState, {
            rating: grade,
            state: prepared.card.state,
            scheduleStatus: prepared.card.scheduleStatus
          });
          return result;
        }
        finalizeRollback(ctx) {
          const result = ctx.result;
          const revlog = ctx.input.revlog;
          assignEnumerableDataFields(result.card, parse(this.schedulerDefinition.model.schema.memoryState, revlog));
          result.card.state = revlog.state;
          result.card.scheduleStatus = revlog.scheduleStatus;
          return result.card;
        }
        applyReviewChronoDefaults(prepared, ctx) {
          const { result, scheduledDays, input: { now: now4 } } = ctx;
          if (scheduledDays === void 0) throw new Error("Expected scheduledDays after review middleware");
          const chronoCardDefault = this.schedulerDefinition.chrono.defaultValue?.card;
          if (chronoCardDefault) assignEnumerableDataFields(result.card, chronoCardDefault({
            config: this.config,
            time: this.chrono.add(now4, scheduledDays),
            previous: now4
          }));
          const chronoRevlogDefault = this.schedulerDefinition.chrono.defaultValue?.revlog;
          if (chronoRevlogDefault) assignEnumerableDataFields(result.revlog, chronoRevlogDefault({
            config: this.config,
            time: prepared.time.current,
            previous: {
              previous: prepared.time.previous,
              current: now4
            }
          }));
        }
        applyRollbackChronoDefaults(result, revlog) {
          if (!this.schedulerDefinition.chrono.schema.card) return;
          const normalizedTime = parse(this.schedulerDefinition.chrono.normalize, { revlog });
          const isNew = revlog.state === State.New;
          const cardFields = this.schedulerDefinition.chrono.defaultValue?.card?.({
            config: this.config,
            previous: isNew ? null : normalizedTime.previous,
            time: normalizedTime.current
          });
          if (cardFields) assignEnumerableDataFields(result.card, cardFields);
        }
        parseNow(now4) {
          return now4 === void 0 ? this.chrono.now() : parse(this.schedulerDefinition.chrono.schema.time, now4);
        }
      };
      emptyMiddlewares = [];
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/index.js
  var init_esm = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/index.js"() {
      init_inject();
      init_schema_CgTDED3c();
      init_define_chrono_DVqT65EB();
      init_middleware_CkL5v5zL();
      init_state_B8lS4k1a();
      init_model();
      init_scheduler_BnkL_8NY();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/schema-D7q2J7dh.mjs
  var FSRSMemoryStateSchema;
  var init_schema_D7q2J7dh = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/schema-D7q2J7dh.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_esm();
      FSRSMemoryStateSchema = defineSchema((value) => {
        if (isObject(value) && isFiniteNumber(value.stability) && isFiniteNumber(value.difficulty)) return { value: {
          stability: value.stability,
          difficulty: value.difficulty
        } };
        return { issues: [{ message: "Expected FSRS memory state" }] };
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/error.mjs
  var FSRSError, FSRSValidationError;
  var init_error = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/error.mjs"() {
      init_inject();
      FSRSError = class FSRSError2 extends Error {
        constructor(message = "FSRS Error") {
          super(message);
          this.name = "FSRSError";
          Error.captureStackTrace?.(this, FSRSError2);
        }
      };
      FSRSValidationError = class FSRSValidationError2 extends FSRSError {
        constructor(message) {
          super(message);
          this.name = "FSRSValidationError";
          Error.captureStackTrace?.(this, FSRSValidationError2);
        }
      };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/middleware/index.js
  var init_middleware = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/middleware/index.js"() {
      init_inject();
      init_middleware_CkL5v5zL();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/middlewares-DSIyRr_E.mjs
  function getFuzzRange(interval, elapsedDays, maximumInterval, fuzzRanges = FUZZ_RANGES) {
    let delta = 1;
    for (const range of fuzzRanges) delta += range.factor * Math.max(Math.min(interval, range.end) - range.start, 0);
    const cappedInterval = Math.min(interval, maximumInterval);
    let minInterval = Math.max(2, Math.round(cappedInterval - delta));
    const maxInterval = Math.min(Math.round(cappedInterval + delta), maximumInterval);
    if (cappedInterval > elapsedDays) minInterval = Math.max(minInterval, elapsedDays + 1);
    minInterval = Math.min(minInterval, maxInterval);
    return {
      minInterval,
      maxInterval
    };
  }
  function fnv1a32(str) {
    let hash = 2166136261;
    for (let index = 0; index < str.length; index += 1) {
      hash ^= str.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      let t = a += 1831565813;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function withFuzzing(interval, elapsedDays, config, seed) {
    if (!config.enableFuzz || interval < 2.5) return config.fractionalDays ? interval : Math.round(interval);
    const { minInterval, maxInterval } = getFuzzRange(interval, elapsedDays, config.maximumInterval);
    const fuzzFactor = fnv1aMulberry32Rng(seed ?? String(Date.now()))();
    return Math.floor(fuzzFactor * (maxInterval - minInterval + 1) + minInterval);
  }
  function isStepUnit(value) {
    if (typeof value !== "string") return false;
    try {
      const minutes = ConvertStepUnitToMinutes(value);
      return Number.isFinite(minutes * 9e4);
    } catch {
      return false;
    }
  }
  function isStepList(value) {
    if (!Array.isArray(value) || Object.getOwnPropertyNames(value).length - 1 < value.length) return false;
    for (let index = 0; index < value.length; index++) if (!Object.hasOwn(value, index) || !isStepUnit(value[index])) return false;
    return true;
  }
  function calculateScheduleDays(candidates, maximumInterval) {
    const first = Math.min(candidates[0], maximumInterval);
    if (candidates.length === 1) return [first];
    const second = Math.min(Math.max(candidates[1], first === 0 ? 0 : first + 1), maximumInterval);
    if (candidates.length === 2) return [first, second];
    const third = Math.min(Math.max(candidates[2], second === 0 ? 0 : second + 1), maximumInterval);
    if (candidates.length === 3) return [
      first,
      second,
      third
    ];
    return [
      first,
      second,
      third,
      Math.min(Math.max(candidates[3], third === 0 ? 0 : third + 1), maximumInterval)
    ];
  }
  function calculateScheduleDay(candidates, maximumInterval) {
    let scheduledDay;
    let subDay = candidates[0];
    for (let index = 0; index < candidates.length; index++) {
      const interval = candidates[index];
      if (interval >= 1) scheduledDay = Math.min(scheduledDay === void 0 ? interval : Math.max(interval, scheduledDay + 1), maximumInterval);
      else if (scheduledDay === void 0 && index > 0) {
        const raised = Math.max(interval, subDay);
        subDay = subDay > 0 && toSeconds(interval) >= toSeconds(candidates[index - 1]) && toSeconds(raised) === toSeconds(subDay) ? subDay + 1 / SECONDS_PER_DAY : raised;
      }
    }
    return scheduledDay ?? subDay;
  }
  function evaluateCostAdrRetention(policy, memoryState, costWeight) {
    const { bounds, coefficients } = policy;
    const stability = clamp(memoryState.stability, bounds.sMin, bounds.sMax);
    const difficulty = clamp(memoryState.difficulty, bounds.dMin, bounds.dMax);
    const logMin = Math.log(bounds.sMin);
    const xs = clamp((Math.log(stability) - logMin) / (Math.log(bounds.sMax) - logMin), 0, 1);
    const xd = clamp((difficulty - bounds.dMin) / (bounds.dMax - bounds.dMin), 0, 1);
    const weight = clamp(costWeight, policy.costWeightMin, policy.costWeightMax);
    const logWeightMin = Math.log1p(policy.costWeightMin);
    const z = clamp((Math.log1p(weight) - logWeightMin) / (Math.log1p(policy.costWeightMax) - logWeightMin), 0, 1);
    const features = [
      1,
      xs,
      xd,
      xs * xd,
      xs * xs
    ];
    const dot = (offset) => features.reduce((sum, feature, index) => sum + coefficients[offset + index] * feature, 0);
    const value = dot(0) - softplus(dot(5)) * z - softplus(dot(10)) * z * z;
    const exp = Math.exp(-Math.abs(value));
    const sigmoid = value >= 0 ? 1 / (1 + exp) : exp / (1 + exp);
    return clamp(policy.retentionMin + (policy.retentionMax - policy.retentionMin) * sigmoid, policy.retentionMin, policy.retentionMax);
  }
  function softplus(value) {
    if (value > 20) return value;
    if (value < -20) return Math.exp(value);
    return Math.log1p(Math.exp(value));
  }
  function createCardId() {
    const crypto2 = globalThis.crypto;
    if (typeof crypto2?.randomUUID === "function") return crypto2.randomUUID();
    const bytes = /* @__PURE__ */ new Uint8Array(16);
    if (typeof crypto2?.getRandomValues === "function") crypto2.getRandomValues(bytes);
    else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
    bytes[6] = bytes[6] & 15 | 64;
    bytes[8] = bytes[8] & 63 | 128;
    const hex = Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  function parseCardId(value) {
    if (typeof value === "string" && value.length > 0) return value;
    if (typeof value === "number" && Number.isFinite(value)) return value;
  }
  function createSchedulerFuzzingMiddleware(options = {}) {
    const { fuzzingRange = FUZZ_RANGES, rng = fnv1aMulberry32Rng } = options;
    function decorateInterval(ctx, reps) {
      if (!ctx.config.enableFuzz) return;
      const card = ctx.input.card;
      const candidate = ctx.candidate;
      if (!candidate[fuzzingDecoratorSymbol]) {
        const nextInterval = candidate.nextInterval;
        const seed = `${card.cardId}${reps}`;
        candidate.nextInterval = (memoryState, desiredRetention) => {
          const interval = nextInterval(memoryState, desiredRetention);
          if (interval < 2.5) return ctx.config.fractionalDays ? interval : Math.round(interval);
          const { minInterval, maxInterval } = getFuzzRange(interval, ctx.elapsedDays, ctx.config.maximumInterval, fuzzingRange);
          const fuzzFactor = rng(seed)();
          return Math.floor(fuzzFactor * (maxInterval - minInterval + 1) + minInterval);
        };
        candidate[fuzzingDecoratorSymbol] = true;
      }
    }
    return defineMiddleware({
      name: Symbol("ts-fsrs.fuzzing"),
      schema: {
        config: fuzzingConfigSchema,
        cardInitInput: fuzzingCardInitInputSchema,
        card: fuzzingCardFieldsSchema,
        revlog: fuzzingRevlogFieldsSchema
      },
      defaultValue: { card(ctx) {
        if (ctx.operation === "forget") return {
          cardId: ctx.input.cardId,
          reps: ctx.config.clearStatsOnForget === false ? ctx.input.reps : 0
        };
        return {
          cardId: ctx.input.cardId ?? createCardId(),
          reps: 0
        };
      } },
      handlers: {
        nextInterval(ctx, next) {
          decorateInterval(ctx, ctx.input.card.reps + 1);
          if (ctx.config.enableFuzz) ctx.scheduledDays = void 0;
          next();
        },
        review(ctx, next) {
          const card = ctx.input.card;
          if (!ctx.config.enableFuzz) {
            next();
            ctx.result.card.cardId = card.cardId;
            ctx.result.card.reps ??= card.reps + 1;
            ctx.result.revlog.cardId = card.cardId;
            return;
          }
          const reps = ctx.result.card.reps ?? card.reps + 1;
          decorateInterval(ctx, reps);
          next();
          ctx.result.card.cardId = card.cardId;
          ctx.result.card.reps ??= reps;
          ctx.result.revlog.cardId = card.cardId;
        },
        rollback(ctx, next) {
          next();
          ctx.result.card.cardId = ctx.input.revlog.cardId;
          ctx.result.card.reps ??= Math.max(0, ctx.input.card.reps - 1);
        }
      }
    });
  }
  function scheduleLearningSteps(ctx, next) {
    if (!ctx.config.enableShortTerm) {
      next();
      return;
    }
    const resolved = resolveLearningSteps(ctx);
    next();
    const { grade } = ctx.input;
    const stepInterval = resolved.stepIntervals[grade];
    if (stepInterval !== void 0 && !resolved.overridesStep[grade]) ctx.scheduledDays = stepInterval;
    return resolved;
  }
  function resolveLearningSteps(ctx) {
    const candidate = ctx.candidate;
    const cached = candidate[resolvedStepsSymbol];
    if (cached) return cached;
    const { card } = ctx.input;
    const { config } = ctx;
    const stepList = card.state === State.Relearning || card.state === State.Review ? config.relearningSteps : config.learningSteps;
    const steps = calculateLearningSteps(config, card.state, card.learningStep);
    const stepIntervals = {};
    for (const grade of grades) {
      const step = steps[grade];
      if (!step) continue;
      const minutes = Math.round(Math.max(0, step.scheduledMinutes) * SECONDS_PER_MINUTE) / SECONDS_PER_MINUTE;
      if (minutes > 0) stepIntervals[grade] = minutes / MINUTES_PER_DAY;
    }
    const resolved = {
      steps,
      hasSteps: stepList.length > 0,
      stepIntervals,
      overridesStep: {}
    };
    candidate[resolvedStepsSymbol] = resolved;
    const nextInterval = candidate.nextInterval;
    candidate.nextInterval = (memoryState, desiredRetention) => {
      const grade = candidate.findGrade(memoryState);
      if (grade === void 0) return nextInterval(memoryState, desiredRetention);
      const interval = getLearningStepInterval(resolved, grade, config, () => nextInterval(memoryState, desiredRetention));
      const stepInterval = resolved.stepIntervals[grade];
      resolved.overridesStep[grade] = stepInterval !== void 0 && interval !== stepInterval;
      return interval;
    };
    return resolved;
  }
  function getLearningStepInterval(resolved, grade, { allowModelOverride, graduatingInterval }, modelInterval) {
    const stepInterval = resolved.stepIntervals[grade];
    switch (grade) {
      case Rating.Again:
        if (stepInterval === void 0) return modelInterval();
        return allowModelOverride ? Math.max(stepInterval, Math.min(modelInterval(), graduatingInterval)) : stepInterval;
      default:
        if (stepInterval === void 0) return resolved.hasSteps ? Math.max(modelInterval(), graduatingInterval) : modelInterval();
        return allowModelOverride ? Math.max(stepInterval, modelInterval()) : stepInterval;
    }
  }
  function nextLearningState(state) {
    if (state === State.New) return State.Learning;
    if (state === State.Review) return State.Relearning;
    return state;
  }
  var FUZZ_RANGES, fnv1aMulberry32Rng, DECIMAL_PATTERN, ConvertStepUnitToMinutes, calculateLearningSteps, defaultLearningSteps, defaultRelearningSteps, defaultGraduatingInterval, learningStepsConfigSchema, learningStepFieldsSchema, SECONDS_PER_DAY, toSeconds, COST_ADR_DEFAULT_GOAL_COST_WEIGHT, COST_ADR_DEFAULT_POLICY, costAdrPolicySchema, costAdrConfigSchema, costAdrRetentionsSymbol, schedulerCostAdrMiddleware, desiredRetentionConfigSchema, retentionInjectedSymbol, schedulerDesiredRetentionMiddleware, fuzzingConfigSchema, fuzzingCardInitInputSchema, fuzzingCardFieldsSchema, fuzzingRevlogFieldsSchema, fuzzingDecoratorSymbol, schedulerFuzzingMiddleware, MINUTES_PER_DAY, SECONDS_PER_MINUTE, resolvedStepsSymbol, schedulerLearningStepsMiddleware, DEFAULT_LEECH_THRESHOLD, leechConfigSchema, leechCardFieldsSchema, schedulerLeechMiddleware, DEFAULT_MAXIMUM_INTERVAL, monotonicIntervalConfigSchema, schedulerMaximumIntervalMiddleware, schedulerMonotonicIntervalMiddleware, scheduledDaysFieldsSchema, schedulerScheduledDaysMiddleware;
  var init_middlewares_DSIyRr_E = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/middlewares-DSIyRr_E.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_schema_D7q2J7dh();
      init_error();
      init_esm();
      init_middleware();
      FUZZ_RANGES = Object.freeze([
        {
          start: 2.5,
          end: 7,
          factor: 0.15
        },
        {
          start: 7,
          end: 20,
          factor: 0.1
        },
        {
          start: 20,
          end: Number.POSITIVE_INFINITY,
          factor: 0.05
        }
      ]);
      fnv1aMulberry32Rng = (seed) => mulberry32(fnv1a32(seed));
      DECIMAL_PATTERN = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
      ConvertStepUnitToMinutes = (step) => {
        if (typeof step !== "string" || step.length < 2) throw new FSRSValidationError(`Invalid step value: ${step}`);
        const unit = step.slice(-1);
        const numericPart = step.slice(0, -1);
        if (!DECIMAL_PATTERN.test(numericPart)) throw new FSRSValidationError(`Invalid step value: ${step}`);
        const value = Number(numericPart);
        if (!Number.isFinite(value)) throw new FSRSValidationError(`Invalid step value: ${step}`);
        let minutes;
        switch (unit) {
          case "m":
            minutes = value;
            break;
          case "h":
            minutes = value * 60;
            break;
          case "d":
            minutes = value * 1440;
            break;
          default:
            throw new FSRSValidationError(`Invalid step unit: ${step}, expected m/h/d`);
        }
        if (!Number.isFinite(minutes) || !Number.isFinite(minutes * 60)) throw new FSRSValidationError(`Invalid step value: ${step}`);
        return minutes;
      };
      calculateLearningSteps = (config, state, learningStep) => {
        const steps = state === State.Relearning || state === State.Review ? config.relearningSteps : config.learningSteps;
        const stepsLength = steps.length;
        if (stepsLength === 0 || learningStep >= stepsLength) return {};
        const learningStepUnit = steps[Math.max(0, learningStep)];
        if (state === State.Review) return { [Rating.Again]: {
          scheduledMinutes: ConvertStepUnitToMinutes(learningStepUnit),
          nextStep: 0
        } };
        const firstMinutes = ConvertStepUnitToMinutes(steps[0]);
        const secondMinutes = stepsLength > 1 ? ConvertStepUnitToMinutes(steps[1]) : void 0;
        const hardMinutes = secondMinutes === void 0 ? firstMinutes * 1.5 : (firstMinutes + secondMinutes) / 2;
        const result = {
          [Rating.Again]: {
            scheduledMinutes: firstMinutes,
            nextStep: 0
          },
          [Rating.Hard]: {
            scheduledMinutes: hardMinutes,
            nextStep: learningStep
          }
        };
        const nextStepUnit = steps[learningStep + 1];
        if (nextStepUnit) {
          const nextMinutes = learningStep === 0 && secondMinutes !== void 0 ? secondMinutes : ConvertStepUnitToMinutes(nextStepUnit);
          if (nextMinutes > 0) result[Rating.Good] = {
            scheduledMinutes: nextMinutes,
            nextStep: learningStep + 1
          };
        }
        return result;
      };
      defaultLearningSteps = Object.freeze(["1m", "10m"]);
      defaultRelearningSteps = Object.freeze(["10m"]);
      defaultGraduatingInterval = 1;
      learningStepsConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected learning steps config object" }] };
        const { enableShortTerm, learningSteps, relearningSteps } = value;
        if (typeof enableShortTerm !== "boolean") return { issues: [{ message: "Expected enableShortTerm boolean" }] };
        if (!isStepList(learningSteps)) return { issues: [{ message: "Expected valid learningSteps array" }] };
        if (!isStepList(relearningSteps)) return { issues: [{ message: "Expected valid relearningSteps array" }] };
        const { graduatingInterval = 1, allowModelOverride = false } = value;
        if (!isFiniteNumber(graduatingInterval) || graduatingInterval <= 0) return { issues: [{ message: "Expected positive graduatingInterval days" }] };
        if (typeof allowModelOverride !== "boolean") return { issues: [{ message: "Expected allowModelOverride boolean" }] };
        return { value: {
          enableShortTerm,
          learningSteps,
          relearningSteps,
          graduatingInterval,
          allowModelOverride
        } };
      });
      learningStepFieldsSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected learning step fields object" }] };
        const { learningStep } = value;
        if (learningStep === void 0) return { value: { learningStep: 0 } };
        if (typeof learningStep !== "number" || !Number.isSafeInteger(learningStep) || learningStep < 0) return { issues: [{ message: "Expected non-negative integer learningStep" }] };
        return { value: { learningStep } };
      });
      SECONDS_PER_DAY = 86400;
      toSeconds = (days) => Math.round(days * SECONDS_PER_DAY);
      COST_ADR_DEFAULT_GOAL_COST_WEIGHT = 64;
      COST_ADR_DEFAULT_POLICY = Object.freeze({
        coefficients: Object.freeze([
          -0.202,
          9.14,
          -0.0978,
          0.226,
          -5.31,
          -7.44,
          24.1,
          -0.375,
          1.81,
          -22.9,
          -5.82,
          22.3,
          1.72,
          -1.99,
          -19.4
        ]),
        costWeightMin: 0,
        costWeightMax: 1024,
        retentionMin: 0.3,
        retentionMax: 0.995,
        bounds: Object.freeze({
          sMin: 1e-4,
          sMax: 36500,
          dMin: 1,
          dMax: 10
        })
      });
      costAdrPolicySchema = defineSchema((value) => {
        if (!isObject2(value) || !isNumberArray(value.coefficients) || value.coefficients.length !== 15 || value.coefficients.some((coefficient) => coefficient < -64 || coefficient > 64) || !isFiniteNumber(value.costWeightMin) || !isFiniteNumber(value.costWeightMax) || value.costWeightMin < 0 || value.costWeightMax <= value.costWeightMin || Math.log1p(value.costWeightMax) <= Math.log1p(value.costWeightMin) || !isFiniteNumber(value.retentionMin) || !isFiniteNumber(value.retentionMax) || value.retentionMin <= 0 || value.retentionMax <= value.retentionMin || value.retentionMax >= 1) return { issues: [{ message: "Expected valid Cost ADR policy" }] };
        const { bounds } = value;
        if (!isObject2(bounds) || !isFiniteNumber(bounds.sMin) || !isFiniteNumber(bounds.sMax) || !isFiniteNumber(bounds.dMin) || !isFiniteNumber(bounds.dMax) || bounds.sMin <= 0 || bounds.sMax <= bounds.sMin || Math.log(bounds.sMax) <= Math.log(bounds.sMin) || bounds.dMax <= bounds.dMin || !Number.isFinite(bounds.dMax - bounds.dMin)) return { issues: [{ message: "Expected valid Cost ADR bounds" }] };
        return { value: {
          coefficients: Array.from(value.coefficients),
          costWeightMin: value.costWeightMin,
          costWeightMax: value.costWeightMax,
          retentionMin: value.retentionMin,
          retentionMax: value.retentionMax,
          bounds: {
            sMin: bounds.sMin,
            sMax: bounds.sMax,
            dMin: bounds.dMin,
            dMax: bounds.dMax
          }
        } };
      });
      costAdrConfigSchema = defineSchema((value) => {
        if (!isObject2(value) || !isFiniteNumber(value.goalCostWeight) || value.goalCostWeight < 0 || value.goalCostWeight > 1024) return { issues: [{ message: "Expected finite goalCostWeight in [0, 1024]" }] };
        const policy = costAdrPolicySchema["~standard"].validate(value.costAdrPolicy);
        if (policy.issues) return policy;
        return { value: {
          costAdrPolicy: policy.value,
          goalCostWeight: value.goalCostWeight
        } };
      });
      costAdrRetentionsSymbol = Symbol("ts-fsrs.cost-adr.retentions");
      schedulerCostAdrMiddleware = defineMiddleware({
        name: Symbol("ts-fsrs.cost-adr"),
        schema: { config: costAdrConfigSchema },
        handlers: { nextInterval(ctx, next) {
          const { costAdrPolicy, goalCostWeight } = ctx.config;
          const candidate = ctx.candidate;
          candidate[costAdrRetentionsSymbol] ??= {
            retentions: candidate.desiredRetention,
            lastGrade: 0
          };
          const cached = candidate[costAdrRetentionsSymbol];
          for (const grade of grades) {
            if (grade > ctx.input.grade) break;
            if (grade <= cached.lastGrade) continue;
            cached.retentions[grade] = evaluateCostAdrRetention(costAdrPolicy, parse(FSRSMemoryStateSchema, candidate.step(grade)), goalCostWeight);
            cached.lastGrade = grade;
          }
          next();
        } }
      });
      desiredRetentionConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected desiredRetention in (0, 1)" }] };
        const retention = value.desiredRetention;
        const desiredRetention = {};
        if (typeof retention === "number") {
          const result = desiredRetentionSchema.safeParse(retention);
          if (!result.success) return { issues: [{ message: "Expected desiredRetention in (0, 1)" }] };
          for (const grade of grades) desiredRetention[grade] = result.data;
        } else {
          if (!isObject2(retention)) return { issues: [{ message: "Expected desiredRetention in (0, 1)" }] };
          for (const grade of grades) {
            const result = desiredRetentionSchema.safeParse(retention[grade]);
            if (!result.success) return { issues: [{ message: "Expected desiredRetention in (0, 1)" }] };
            desiredRetention[grade] = result.data;
          }
        }
        return { value: { desiredRetention } };
      });
      retentionInjectedSymbol = Symbol("ts-fsrs.desired-retention.injected");
      schedulerDesiredRetentionMiddleware = defineMiddleware({
        name: Symbol("ts-fsrs.desired-retention"),
        schema: { config: desiredRetentionConfigSchema },
        handlers: { nextInterval(ctx, next) {
          const candidate = ctx.candidate;
          if (ctx.input.desiredRetention === void 0 && !candidate[retentionInjectedSymbol]) {
            for (const grade of grades) candidate.desiredRetention[grade] = ctx.config.desiredRetention[grade];
            candidate[retentionInjectedSymbol] = true;
          }
          next();
        } }
      });
      fuzzingConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected fuzzing config object" }] };
        const { enableFuzz, maximumInterval } = value;
        if (typeof enableFuzz !== "boolean") return { issues: [{ message: "Expected enableFuzz boolean" }] };
        if (typeof maximumInterval !== "number" || !Number.isSafeInteger(maximumInterval) || maximumInterval <= 0) return { issues: [{ message: "Expected positive integer maximumInterval" }] };
        const fractional = fractionalDaysConfigSchema["~standard"].validate(value);
        if (fractional.issues) return fractional;
        return { value: {
          enableFuzz,
          maximumInterval,
          fractionalDays: fractional.value.fractionalDays
        } };
      });
      fuzzingCardInitInputSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected fuzzing card init input object" }] };
        if (value.cardId === void 0) return { value: {} };
        const cardId = parseCardId(value.cardId);
        return cardId === void 0 ? { issues: [{ message: "Expected new card cardId" }] } : { value: { cardId } };
      });
      fuzzingCardFieldsSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected card cardId" }] };
        const cardId = parseCardId(value.cardId);
        if (cardId === void 0) return { issues: [{ message: "Expected card cardId" }] };
        const { reps } = value;
        if (typeof reps !== "number" || !Number.isSafeInteger(reps) || reps < 0) return { issues: [{ message: "Expected non-negative integer reps" }] };
        return { value: {
          cardId,
          reps
        } };
      });
      fuzzingRevlogFieldsSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected revlog cardId" }] };
        const cardId = parseCardId(value.cardId);
        return cardId === void 0 ? { issues: [{ message: "Expected revlog cardId" }] } : { value: { cardId } };
      });
      fuzzingDecoratorSymbol = Symbol("ts-fsrs.fuzzing.decorator");
      schedulerFuzzingMiddleware = createSchedulerFuzzingMiddleware();
      MINUTES_PER_DAY = 1440;
      SECONDS_PER_MINUTE = 60;
      resolvedStepsSymbol = Symbol("ts-fsrs.learning-steps.resolved");
      schedulerLearningStepsMiddleware = defineMiddleware({
        name: Symbol("ts-fsrs.learning-steps"),
        schema: {
          config: learningStepsConfigSchema,
          card: learningStepFieldsSchema,
          revlog: learningStepFieldsSchema
        },
        defaultValue: { card() {
          return { learningStep: 0 };
        } },
        handlers: {
          nextInterval: scheduleLearningSteps,
          review(ctx, next) {
            const resolved = ctx.config.enableShortTerm ? resolveLearningSteps(ctx) : void 0;
            next();
            const { card, grade } = ctx.input;
            const { graduatingInterval } = ctx.config;
            const scheduledDays = ctx.scheduledDays;
            const step = resolved?.stepIntervals[grade] !== void 0 ? resolved.steps[grade] : void 0;
            ctx.result.revlog.learningStep = card.learningStep;
            ctx.result.card.learningStep = 0;
            if (grade === Rating.Again && resolved?.overridesStep[grade] === true || scheduledDays !== void 0 && scheduledDays < graduatingInterval) {
              ctx.result.card.state = nextLearningState(card.state);
              ctx.result.card.scheduleStatus = "learning";
              if (step) ctx.result.card.learningStep = Math.max(0, step.nextStep);
            }
          },
          rollback(ctx, next) {
            next();
            ctx.result.card.learningStep = ctx.input.revlog.learningStep;
          }
        }
      });
      DEFAULT_LEECH_THRESHOLD = 0;
      leechConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected leech config object" }] };
        const leechThreshold = value.leechThreshold === void 0 ? 0 : value.leechThreshold;
        if (typeof leechThreshold !== "number" || !Number.isSafeInteger(leechThreshold) || leechThreshold < 0) return { issues: [{ message: "Expected non-negative integer leechThreshold" }] };
        return { value: { leechThreshold } };
      });
      leechCardFieldsSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected leech card fields" }] };
        const { lapses } = value;
        if (typeof lapses !== "number" || !Number.isSafeInteger(lapses) || lapses < 0) return { issues: [{ message: "Expected non-negative integer lapses" }] };
        return { value: { lapses } };
      });
      schedulerLeechMiddleware = defineMiddleware({
        name: Symbol("ts-fsrs.leech"),
        scheduleStatus: ["suspended"],
        schema: {
          config: leechConfigSchema,
          card: leechCardFieldsSchema
        },
        defaultValue: { card(ctx) {
          return { lapses: ctx.operation === "forget" && ctx.config.clearStatsOnForget === false ? ctx.input.lapses : 0 };
        } },
        handlers: {
          review(ctx, next) {
            next();
            const card = ctx.input.card;
            const isLapse = card.state === State.Review && ctx.input.grade === Rating.Again;
            ctx.result.card.lapses ??= isLapse ? card.lapses + 1 : card.lapses;
            const { lapses } = ctx.result.card;
            const { leechThreshold } = ctx.config;
            if (isLapse && leechThreshold > 0 && lapses % leechThreshold === 0) ctx.result.card.scheduleStatus = "suspended";
          },
          rollback(ctx, next) {
            next();
            const card = ctx.input.card;
            const revlog = ctx.input.revlog;
            const isLapse = revlog.rating === Rating.Again && revlog.state === State.Review;
            ctx.result.card.lapses ??= Math.max(0, card.lapses - (isLapse ? 1 : 0));
          }
        }
      });
      DEFAULT_MAXIMUM_INTERVAL = 36500;
      monotonicIntervalConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected monotonic interval config" }] };
        const maximumInterval = value.maximumInterval === void 0 ? DEFAULT_MAXIMUM_INTERVAL : value.maximumInterval;
        if (typeof maximumInterval !== "number" || !Number.isSafeInteger(maximumInterval) || maximumInterval <= 0) return { issues: [{ message: "Expected positive integer maximumInterval" }] };
        return { value: { maximumInterval } };
      });
      schedulerMaximumIntervalMiddleware = defineMiddleware({
        name: Symbol("ts-fsrs.maximum-interval"),
        schema: { config: monotonicIntervalConfigSchema },
        handlers: { nextInterval(ctx, next) {
          next();
          if (ctx.scheduledDays !== void 0) ctx.scheduledDays = Math.min(ctx.scheduledDays, ctx.config.maximumInterval);
        } }
      });
      schedulerMonotonicIntervalMiddleware = defineMiddleware({
        name: Symbol("ts-fsrs.monotonic-interval"),
        schema: { config: monotonicIntervalConfigSchema },
        handlers: { nextInterval(ctx, next) {
          const { grade } = ctx.input;
          const interval = (rating) => ctx.candidate.nextInterval(ctx.candidate.step(rating), parse(desiredRetentionSchema, ctx.candidate.desiredRetention[rating]));
          const schedule = (...candidates) => calculateScheduleDay(candidates, ctx.config.maximumInterval);
          next();
          const scheduledDays = ctx.scheduledDays;
          switch (grade) {
            case Rating.Again:
              ctx.scheduledDays = schedule(scheduledDays);
              break;
            case Rating.Hard:
              ctx.scheduledDays = schedule(interval(Rating.Again), scheduledDays);
              break;
            case Rating.Good:
              ctx.scheduledDays = schedule(interval(Rating.Again), interval(Rating.Hard), scheduledDays);
              break;
            case Rating.Easy:
              ctx.scheduledDays = schedule(interval(Rating.Again), interval(Rating.Hard), interval(Rating.Good), scheduledDays);
          }
        } }
      });
      scheduledDaysFieldsSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected object with scheduledDays" }] };
        const scheduledDays = scheduledDaysSchema.safeParse(value.scheduledDays);
        if (!scheduledDays.success) return scheduledDays;
        return { value: { scheduledDays: scheduledDays.data } };
      });
      schedulerScheduledDaysMiddleware = defineMiddleware({
        name: Symbol("ts-fsrs.scheduled-days"),
        schema: {
          config: fractionalDaysConfigSchema,
          card: scheduledDaysFieldsSchema,
          revlog: scheduledDaysFieldsSchema
        },
        defaultValue: { card() {
          return { scheduledDays: 0 };
        } },
        handlers: {
          review(ctx, next) {
            const previousScheduledDays = ctx.input.card.scheduledDays;
            next();
            const days = Math.max(0, ctx.scheduledDays ?? 0);
            ctx.result.card.scheduledDays = ctx.config.fractionalDays ? days : Math.floor(days);
            ctx.result.revlog.scheduledDays = previousScheduledDays;
          },
          rollback(ctx, next) {
            next();
            ctx.result.card.scheduledDays = ctx.input.revlog.scheduledDays;
          }
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/constants-YU7EeO-L.mjs
  var FSRS5_DECAY, FSRS5_FACTOR, FSRS5_W17_W18_CEILING, FSRS5_MODEL_BOUNDS, FSRS5_DEFAULT_WEIGHTS, FSRS5ParameterBounds;
  var init_constants_YU7EeO_L = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/constants-YU7EeO-L.mjs"() {
      init_inject();
      FSRS5_DECAY = 0.5;
      FSRS5_FACTOR = 19 / 81;
      FSRS5_W17_W18_CEILING = 2;
      FSRS5_MODEL_BOUNDS = Object.freeze({
        sMin: 0.01,
        sMax: 36500,
        dMin: 1,
        dMax: 10
      });
      FSRS5_DEFAULT_WEIGHTS = Object.freeze([
        0.40255,
        1.18385,
        3.173,
        15.69105,
        7.1949,
        0.5345,
        1.4604,
        46e-4,
        1.54575,
        0.1192,
        1.01925,
        1.9395,
        0.11,
        0.29605,
        2.2698,
        0.2315,
        2.9898,
        0.51655,
        0.6621
      ]);
      FSRS5ParameterBounds = () => [
        [FSRS5_MODEL_BOUNDS.sMin, 100],
        [FSRS5_MODEL_BOUNDS.sMin, 100],
        [FSRS5_MODEL_BOUNDS.sMin, 100],
        [FSRS5_MODEL_BOUNDS.sMin, 100],
        [FSRS5_MODEL_BOUNDS.dMin, FSRS5_MODEL_BOUNDS.dMax],
        [1e-3, 4],
        [1e-3, 4],
        [1e-3, 0.75],
        [0, 4.5],
        [0, 0.8],
        [1e-3, 3.5],
        [1e-3, 5],
        [1e-3, 0.25],
        [1e-3, 0.9],
        [0, 4],
        [0, 1],
        [1, 6],
        [0, 2],
        [0, 2]
      ];
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/fsrs-6-Bt0f3F6X.mjs
  function forgetting_curve(decayOrParams, elapsed_days, stability) {
    const { decay, factor } = computeDecayFactor(decayOrParams);
    return roundTo(Math.pow(1 + factor * elapsed_days / stability, decay), 8);
  }
  var FSRS6_DECAY, FSRS6_W17_W18_CEILING, FSRS6_MODEL_BOUNDS, FSRS6_DEFAULT_WEIGHTS, FSRS6ParameterBounds, decaySchema, clipFSRS6Parameters, checkFSRS6Parameters, migrateFSRS6Parameters, fsrs6ConfigSchema, computeDecayFactor, FSRS6Algorithm, createFSRS6Model, FSRS6Model;
  var init_fsrs_6_Bt0f3F6X = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/fsrs-6-Bt0f3F6X.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_schema_D7q2J7dh();
      init_error();
      init_constants_YU7EeO_L();
      init_esm();
      FSRS6_DECAY = 0.1542;
      FSRS6_W17_W18_CEILING = 2;
      FSRS6_MODEL_BOUNDS = Object.freeze({
        sMin: 1e-3,
        sMax: 36500,
        dMin: 1,
        dMax: 10
      });
      FSRS6_DEFAULT_WEIGHTS = Object.freeze([
        0.212,
        1.2931,
        2.3065,
        8.2956,
        6.4133,
        0.8334,
        3.0194,
        1e-3,
        1.8722,
        0.1666,
        0.796,
        1.4835,
        0.0614,
        0.2629,
        1.6483,
        0.6014,
        1.8729,
        0.5425,
        0.0912,
        0.0658,
        FSRS6_DECAY
      ]);
      FSRS6ParameterBounds = (w17W18Ceiling, enableShortTerm = true) => [
        [FSRS6_MODEL_BOUNDS.sMin, 100],
        [FSRS6_MODEL_BOUNDS.sMin, 100],
        [FSRS6_MODEL_BOUNDS.sMin, 100],
        [FSRS6_MODEL_BOUNDS.sMin, 100],
        [FSRS6_MODEL_BOUNDS.dMin, FSRS6_MODEL_BOUNDS.dMax],
        [1e-3, 4],
        [1e-3, 4],
        [1e-3, 0.75],
        [0, 4.5],
        [0, 0.8],
        [1e-3, 3.5],
        [1e-3, 5],
        [1e-3, 0.25],
        [1e-3, 0.9],
        [0, 4],
        [0, 1],
        [1, 6],
        [0, w17W18Ceiling],
        [0, w17W18Ceiling],
        [enableShortTerm ? 0.01 : 0, 0.8],
        [0.1, 0.8]
      ];
      decaySchema = defineSchema((value) => typeof value === "number" && value >= 0.1 && value <= 0.8 ? { value } : { issues: [{ message: "Expected decay between 0.1 and 0.8" }] });
      clipFSRS6Parameters = (parameters, numRelearningSteps = 0, enableShortTerm = true) => {
        const clip = FSRS6ParameterBounds(2, enableShortTerm).slice(0, parameters.length);
        if (Math.max(0, numRelearningSteps) > 1 && parameters.length >= 19) {
          const w11 = clamp(parameters[11] || 0, clip[11][0], clip[11][1]);
          const w13 = clamp(parameters[13] || 0, clip[13][0], clip[13][1]);
          const w14 = clamp(parameters[14] || 0, clip[14][0], clip[14][1]);
          const value = -(Math.log(w11) + Math.log(Math.pow(2, w13) - 1) + w14 * 0.3) / numRelearningSteps;
          const w17W18Ceiling = clamp(roundTo(Math.sqrt(Math.max(value, 0)), 8), 0.01, 2);
          clip[17] = [clip[17][0], w17W18Ceiling];
          clip[18] = [clip[18][0], w17W18Ceiling];
        }
        return clip.map(([min, max], index) => clamp(parameters[index] || 0, min, max));
      };
      checkFSRS6Parameters = (parameters, numRelearningSteps = 0, enableShortTerm = true) => {
        const clipped = clipFSRS6Parameters(Array.from(parameters), numRelearningSteps, enableShortTerm);
        if (!(parameters.length === FSRS6_DEFAULT_WEIGHTS.length && clipped.every((value, index) => value === parameters[index]))) throw new FSRSValidationError("Expected FSRS6 weights within model bounds.");
        return parameters;
      };
      migrateFSRS6Parameters = (parameters) => {
        if (!Array.isArray(parameters) || parameters.length === 0) return [...FSRS6_DEFAULT_WEIGHTS];
        switch (parameters.length) {
          case 21:
            return Array.from(parameters);
          case 19:
            return Array.from(parameters).concat([0, FSRS5_DECAY]);
          case 17: {
            const weights = Array.from(parameters);
            weights[4] = +(weights[5] * 2 + weights[4]).toFixed(8);
            weights[5] = +(Math.log(weights[5] * 3 + 1) / 3).toFixed(8);
            weights[6] = +(weights[6] + 0.5).toFixed(8);
            return weights.concat([
              0,
              0,
              0,
              FSRS5_DECAY
            ]);
          }
          default:
            throw new FSRSValidationError(`Invalid parameters length "${parameters.length}", expected 17, 19 or 21.`);
        }
      };
      fsrs6ConfigSchema = defineSchema((value) => {
        if (isObject2(value) && isNumberArray(value.weights) && typeof value.enableShortTerm === "boolean" && typeof value.numRelearningSteps === "number" && Number.isSafeInteger(value.numRelearningSteps) && value.numRelearningSteps >= 0) return { value: {
          weights: value.weights,
          enableShortTerm: value.enableShortTerm,
          numRelearningSteps: value.numRelearningSteps
        } };
        return { issues: [{ message: "Expected FSRS6 config" }] };
      });
      computeDecayFactor = (decayOrParams) => {
        const decay = typeof decayOrParams === "number" ? -decayOrParams : -decayOrParams[20];
        const factor = Math.exp(Math.pow(decay, -1) * Math.log(0.9)) - 1;
        return {
          decay,
          factor: roundTo(factor, 8)
        };
      };
      FSRS6Algorithm = class {
        weights;
        enableShortTerm;
        bounds;
        decayWeight = NaN;
        decay = 0;
        factor = 0;
        forgetting_curve;
        constructor(weights, enableShortTerm, bounds) {
          this.weights = weights;
          this.enableShortTerm = enableShortTerm;
          this.bounds = bounds;
          if (!Array.isArray(weights) || weights.length !== 21) throw new FSRSValidationError(`FSRS6Algorithm requires exactly 21 weights, but received ${weights?.length}`);
          this.forgetting_curve = (elapsed_days, stability) => {
            const { decay, factor } = this.getDecayFactor();
            return roundTo(Math.pow(1 + factor * elapsed_days / stability, decay), 8);
          };
        }
        getDecayFactor() {
          const decayWeight = this.weights[20];
          if (decayWeight !== this.decayWeight) {
            const { decay, factor } = computeDecayFactor(decayWeight);
            this.decayWeight = decayWeight;
            this.decay = decay;
            this.factor = factor;
          }
          return {
            decay: this.decay,
            factor: this.factor
          };
        }
        init_stability(g) {
          return clamp(this.weights[g - 1], this.bounds.sMin, this.bounds.sMax);
        }
        init_difficulty(g) {
          const w = this.weights;
          const d = w[4] - Math.exp((g - 1) * w[5]) + 1;
          return roundTo(d, 8);
        }
        next_interval(s, desired_retention) {
          if (!Number.isFinite(desired_retention) || desired_retention <= 0 || desired_retention > 1) throw new FSRSValidationError("Desired retention rate should be in the range (0,1]");
          const { decay, factor } = this.getDecayFactor();
          return Math.max(Math.round(s / factor * (Math.pow(desired_retention, 1 / decay) - 1)), 1);
        }
        /**
        * @see https://github.com/open-spaced-repetition/fsrs4anki/issues/697
        */
        linear_damping(delta_d, old_d) {
          return roundTo(delta_d * (10 - old_d) / 9, 8);
        }
        next_difficulty(d, g) {
          const delta_d = -this.weights[6] * (g - 3);
          const next_d = d + this.linear_damping(delta_d, d);
          return clamp(this.mean_reversion(this.init_difficulty(Rating.Easy), next_d), 1, 10);
        }
        mean_reversion(init, current) {
          const w = this.weights;
          return roundTo(w[7] * init + (1 - w[7]) * current, 8);
        }
        next_recall_stability(d, s, r, g) {
          const w = this.weights;
          const hard_penalty = Rating.Hard === g ? w[15] : 1;
          const easy_bound = Rating.Easy === g ? w[16] : 1;
          return roundTo(clamp(s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp((1 - r) * w[10]) - 1) * hard_penalty * easy_bound), this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_forget_stability(d, s, r) {
          const w = this.weights;
          return roundTo(clamp(w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - r) * w[14]), this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_short_term_stability(s, g) {
          const w = this.weights;
          const sinc = Math.pow(s, -w[19]) * Math.exp(w[17] * (g - 3 + w[18]));
          const maskedSinc = g >= Rating.Hard ? Math.max(sinc, 1) : sinc;
          return roundTo(clamp(s * maskedSinc, this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_state(memory_state, t, g, r) {
          const { difficulty: d, stability: s } = memory_state ?? {
            difficulty: 0,
            stability: 0
          };
          if (t < 0) throw new FSRSValidationError(`Invalid delta_t "${t}"`);
          if (g < 0 || g > 4) throw new FSRSValidationError(`Invalid grade "${g}"`);
          if (g === Rating.Manual) return {
            difficulty: d,
            stability: s
          };
          const grade = g;
          if (d === 0 && s === 0) return {
            difficulty: clamp(this.init_difficulty(grade), 1, 10),
            stability: this.init_stability(grade)
          };
          if (d < 1 || s < this.bounds.sMin) throw new FSRSValidationError(`Invalid memory state { difficulty: ${d}, stability: ${s} }`);
          const w = this.weights;
          r = typeof r === "number" ? r : this.forgetting_curve(t, s);
          let new_s;
          if (t === 0 && this.enableShortTerm) new_s = this.next_short_term_stability(s, grade);
          else if (g === 1) {
            const s_after_fail = this.next_forget_stability(d, s, r);
            let [w_17, w_18] = [0, 0];
            if (this.enableShortTerm) {
              w_17 = w[17];
              w_18 = w[18];
            }
            const next_s_min = s / Math.exp(w_17 * w_18);
            new_s = clamp(roundTo(next_s_min, 8), this.bounds.sMin, s_after_fail);
          } else new_s = this.next_recall_stability(d, s, r, grade);
          return {
            difficulty: this.next_difficulty(d, grade),
            stability: new_s
          };
        }
      };
      createFSRS6Model = (config) => {
        const bounds = FSRS6_MODEL_BOUNDS;
        const algo = new FSRS6Algorithm(config.weights, config.enableShortTerm, FSRS6_MODEL_BOUNDS);
        const step = ({ memoryState, rating, elapsedDays, retrievability }) => {
          return algo.next_state(memoryState, elapsedDays, rating, retrievability);
        };
        const nextInterval = (memoryState, desiredRetention) => {
          return algo.next_interval(memoryState.stability, desiredRetention);
        };
        const forgettingCurve = (memoryState, elapsedDays) => {
          return algo.forgetting_curve(elapsedDays, memoryState.stability);
        };
        const forward = ({ history, initialState }) => {
          const states2 = [];
          let memoryState = initialState || null;
          for (const review of history) {
            memoryState = step({
              memoryState,
              rating: review.rating,
              elapsedDays: review.deltaT
            });
            states2.push(memoryState);
          }
          return states2;
        };
        return {
          config,
          bounds,
          algorithm: algo,
          step,
          nextInterval,
          forgettingCurve,
          forward
        };
      };
      FSRS6Model = defineModel({
        name: "fsrs-6",
        schema: {
          config: fsrs6ConfigSchema,
          memoryState: FSRSMemoryStateSchema
        },
        defaultValue: { memoryState() {
          return {
            stability: 0,
            difficulty: 0
          };
        } },
        create({ config, migrate = true, clip = true, check = true, bypass = false }) {
          if (bypass) return createFSRS6Model(config);
          let weights = migrate ? migrateFSRS6Parameters(config.weights) : config.weights;
          if (clip && Array.isArray(weights)) weights = clipFSRS6Parameters(weights, config.numRelearningSteps, config.enableShortTerm);
          if (check) checkFSRS6Parameters(weights, config.numRelearningSteps, config.enableShortTerm);
          const $config = fsrs6ConfigSchema.parse({
            weights,
            enableShortTerm: config.enableShortTerm,
            numRelearningSteps: config.numRelearningSteps
          });
          return createFSRS6Model(Object.freeze($config));
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/chrono/date/index.js
  function isValidDate2(value) {
    return dateSchema.safeParse(value).success;
  }
  function invalidDateFields() {
    return { issues: [{ message: "Expected valid Date fields" }] };
  }
  function elapsedUtcDays(from, to) {
    return (to.getTime() - from.getTime()) / MS_PER_DAY;
  }
  function dateDiffInDays(last, cur) {
    const utc1 = Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate());
    const utc2 = Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth(), cur.getUTCDate());
    return Math.floor((utc2 - utc1) / MS_PER_DAY);
  }
  var MS_PER_DAY, dateCardFieldsSchema, dateRevlogFieldsSchema, differenceByMode, dateChrono, now, compare, add;
  var init_date = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/chrono/date/index.js"() {
      init_inject();
      init_schema_CgTDED3c();
      init_define_chrono_DVqT65EB();
      MS_PER_DAY = 864e5;
      dateCardFieldsSchema = defineSchema((value) => {
        if (!isObject2(value) || !("dueAt" in value)) return invalidDateFields();
        const { dueAt, lastReviewAt } = value;
        if (!isValidDate2(dueAt)) return invalidDateFields();
        if (lastReviewAt !== void 0 && lastReviewAt !== null && !isValidDate2(lastReviewAt)) return invalidDateFields();
        return { value: {
          dueAt,
          lastReviewAt: lastReviewAt !== void 0 ? lastReviewAt : null
        } };
      });
      dateRevlogFieldsSchema = defineSchema((value) => {
        if (!isObject2(value) || !("reviewTime" in value)) return invalidDateFields();
        const card = dateCardFieldsSchema["~standard"].validate(value);
        if (card.issues) return card;
        const { reviewTime } = value;
        if (!isValidDate2(reviewTime)) return invalidDateFields();
        const revlog = card.value;
        revlog.reviewTime = reviewTime;
        return { value: revlog };
      });
      differenceByMode = {
        elapsed: elapsedUtcDays,
        calendar: dateDiffInDays
      };
      dateChrono = defineChrono({
        schema: {
          config: fractionalDaysConfigSchema,
          card: dateCardFieldsSchema,
          revlog: dateRevlogFieldsSchema,
          time: dateSchema
        },
        normalize(value) {
          if (!isObject2(value)) return { issues: [{ message: "Expected valid Date fields" }] };
          if ("card" in value) {
            const card = dateCardFieldsSchema["~standard"].validate(value.card);
            if (card.issues) return card;
            const time = dateSchema["~standard"].validate(value.time);
            if (time.issues) return time;
            return { value: {
              previous: card.value.lastReviewAt,
              current: card.value.dueAt
            } };
          }
          const revlog = dateRevlogFieldsSchema["~standard"].validate(value.revlog);
          if (revlog.issues) return revlog;
          return { value: {
            previous: revlog.value.lastReviewAt,
            current: revlog.value.dueAt
          } };
        },
        defaultValue: {
          card({ previous, time }) {
            return {
              dueAt: time,
              lastReviewAt: previous ?? null
            };
          },
          revlog({ time, previous }) {
            return {
              dueAt: time,
              lastReviewAt: previous?.previous ?? null,
              reviewTime: previous?.current ?? time
            };
          }
        },
        create({ config }) {
          const differenceMode = config.fractionalDays ? "elapsed" : "calendar";
          const difference2 = differenceByMode[differenceMode];
          return {
            now,
            compare,
            difference: difference2,
            add
          };
        }
      });
      now = () => /* @__PURE__ */ new Date();
      compare = (left, right) => {
        const leftTime = left.getTime();
        const rightTime = right.getTime();
        return leftTime < rightTime ? -1 : leftTime > rightTime ? 1 : 0;
      };
      add = (from, days) => new Date(from.getTime() + days * MS_PER_DAY);
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/chrono/numeric/index.js
  var numericTimeNormalizer, numericChrono, now2, difference, add2;
  var init_numeric = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/chrono/numeric/index.js"() {
      init_inject();
      init_schema_CgTDED3c();
      init_define_chrono_DVqT65EB();
      numericTimeNormalizer = defineChronoTimeNormalizer((value) => {
        const time = numberSchema["~standard"].validate(value.time);
        if (time.issues) return time;
        return { value: {
          previous: 0,
          current: time.value
        } };
      });
      numericChrono = defineChrono({
        schema: { time: numberSchema },
        normalize: numericTimeNormalizer,
        create() {
          return {
            now: now2,
            difference,
            add: add2
          };
        }
      });
      now2 = () => 0;
      difference = (from, to) => to - from;
      add2 = (from, days) => from + days;
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/chrono/temporal-instant/index.js
  function getTemporalInstantConstructor() {
    const temporal = globalThis.Temporal;
    if (temporal?.Instant === void 0) throw new ReferenceError("Temporal.Instant is not available in this runtime. Install a Temporal polyfill or upgrade to Node.js 26+ for native Temporal support. See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal#browser_compatibility");
    return temporal.Instant;
  }
  function parseTimeZoneId(timezone) {
    if (timezone === "UTC" || UTC_OFFSET_RE.test(timezone)) return timezone;
    try {
      return getTemporalInstantConstructor().fromEpochNanoseconds(0n).toZonedDateTimeISO(timezone).timeZoneId;
    } catch {
      return;
    }
  }
  function invalidInstantFields() {
    return { issues: [{ message: "Expected Temporal.Instant fields" }] };
  }
  function utcDateDifferenceInDays(from, to) {
    const fromDate = from.toZonedDateTimeISO("UTC").toPlainDate();
    const toDate = to.toZonedDateTimeISO("UTC").toPlainDate();
    return fromDate.until(toDate, { largestUnit: "day" }).days;
  }
  function addFixedUtcDays(from, days) {
    return from.add({ milliseconds: Math.round(days * MS_PER_DAY2) });
  }
  function compare2(left, right) {
    if (left.epochNanoseconds < right.epochNanoseconds) return -1;
    if (left.epochNanoseconds > right.epochNanoseconds) return 1;
    return 0;
  }
  function zonedDateDifferenceInDays(from, to, timezone) {
    const fromDate = from.toZonedDateTimeISO(timezone).toPlainDate();
    const toDate = to.toZonedDateTimeISO(timezone).toPlainDate();
    return fromDate.until(toDate, { largestUnit: "day" }).days;
  }
  function fractionalZonedDifferenceInDays(from, to, timezone) {
    const fromZoned = from.toZonedDateTimeISO(timezone);
    const toZoned = to.toZonedDateTimeISO(timezone);
    return fromZoned.until(toZoned, {
      largestUnit: "day",
      smallestUnit: "nanosecond"
    }).total({
      unit: "day",
      relativeTo: fromZoned
    });
  }
  function addZonedCalendarDays(from, days, timezone) {
    const whole = Math.trunc(days);
    const fraction = days - whole;
    const shifted = from.toZonedDateTimeISO(timezone).add({ days: whole });
    if (fraction === 0) return shifted.toInstant();
    const neighbor = shifted.add({ days: fraction > 0 ? 1 : -1 });
    const dayLengthMs = Math.abs(Number((neighbor.epochNanoseconds - shifted.epochNanoseconds) / NS_PER_MS));
    const milliseconds = Math.round(Math.abs(fraction) * dayLengthMs) * Math.sign(fraction);
    return shifted.add({ milliseconds }).toInstant();
  }
  var UTC_OFFSET_RE, temporalInstantConfigSchema, temporalInstantSchema, temporalInstantCardFieldsSchema, temporalInstantRevlogFieldsSchema, MS_PER_DAY2, NS_PER_MS, differenceByMode2, addByMode, temporalInstantChrono, now3;
  var init_temporal_instant = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/@open-spaced-repetition/srs-kit/dist/esm/chrono/temporal-instant/index.js"() {
      init_inject();
      init_schema_CgTDED3c();
      init_define_chrono_DVqT65EB();
      UTC_OFFSET_RE = /^[+-](?:[01]\d|2[0-3]):[0-5]\d$/;
      temporalInstantConfigSchema = defineSchema((value) => {
        if (!isObject2(value)) return { issues: [{ message: "Expected temporal instant config" }] };
        const timezone = value.timezone === void 0 ? "UTC" : value.timezone;
        if (typeof timezone !== "string") return { issues: [{ message: "Expected timezone to be a string" }] };
        const timezoneId = parseTimeZoneId(timezone);
        if (timezoneId === void 0) return { issues: [{ message: "Expected valid timezone" }] };
        const fractional = fractionalDaysConfigSchema["~standard"].validate(value);
        if (fractional.issues) return fractional;
        return { value: {
          timezone: timezoneId,
          fractionalDays: fractional.value.fractionalDays
        } };
      });
      temporalInstantSchema = defineSchema((value) => {
        return value instanceof getTemporalInstantConstructor() ? { value } : { issues: [{ message: "Expected Temporal.Instant" }] };
      });
      temporalInstantCardFieldsSchema = defineSchema((value) => {
        if (!isObject2(value) || !("dueAt" in value)) return invalidInstantFields();
        const dueAt = temporalInstantSchema.safeParse(value.dueAt);
        if (!dueAt.success) return invalidInstantFields();
        if (value.lastReviewAt === void 0 || value.lastReviewAt === null) return { value: {
          dueAt: dueAt.data,
          lastReviewAt: null
        } };
        const lastReviewAt = temporalInstantSchema.safeParse(value.lastReviewAt);
        if (!lastReviewAt.success) return invalidInstantFields();
        return { value: {
          dueAt: dueAt.data,
          lastReviewAt: lastReviewAt.data
        } };
      });
      temporalInstantRevlogFieldsSchema = defineSchema((value) => {
        if (!isObject2(value) || !("reviewTime" in value)) return invalidInstantFields();
        const card = temporalInstantCardFieldsSchema["~standard"].validate(value);
        if (card.issues) return card;
        const reviewTime = temporalInstantSchema.safeParse(value.reviewTime);
        if (!reviewTime.success) return invalidInstantFields();
        const revlog = card.value;
        revlog.reviewTime = reviewTime.data;
        return { value: revlog };
      });
      MS_PER_DAY2 = 864e5;
      NS_PER_MS = 1000000n;
      differenceByMode2 = {
        fractional: fractionalZonedDifferenceInDays,
        utc: utcDateDifferenceInDays,
        zoned: zonedDateDifferenceInDays
      };
      addByMode = {
        utc: addFixedUtcDays,
        zoned: addZonedCalendarDays
      };
      temporalInstantChrono = defineChrono({
        schema: {
          config: temporalInstantConfigSchema,
          card: temporalInstantCardFieldsSchema,
          revlog: temporalInstantRevlogFieldsSchema,
          time: temporalInstantSchema
        },
        normalize(value) {
          if (!isObject2(value)) return { issues: [{ message: "Expected Temporal.Instant fields" }] };
          if ("card" in value) {
            const card = temporalInstantCardFieldsSchema["~standard"].validate(value.card);
            if (card.issues) return card;
            const time = temporalInstantSchema["~standard"].validate(value.time);
            if (time.issues) return time;
            return { value: {
              previous: card.value.lastReviewAt,
              current: card.value.dueAt
            } };
          }
          const revlog = temporalInstantRevlogFieldsSchema["~standard"].validate(value.revlog);
          if (revlog.issues) return revlog;
          return { value: {
            previous: revlog.value.lastReviewAt,
            current: revlog.value.dueAt
          } };
        },
        defaultValue: {
          card({ previous, time }) {
            return {
              dueAt: time,
              lastReviewAt: previous ?? null
            };
          },
          revlog({ time, previous }) {
            return {
              dueAt: time,
              lastReviewAt: previous?.previous ?? null,
              reviewTime: previous?.current ?? time
            };
          }
        },
        create({ config }) {
          getTemporalInstantConstructor();
          const { fractionalDays, timezone } = config;
          const addMode = timezone === "UTC" ? "utc" : "zoned";
          const differenceMode = fractionalDays ? "fractional" : addMode;
          return {
            now: now3,
            compare: compare2,
            difference: (from, to) => differenceByMode2[differenceMode](from, to, timezone),
            add: (from, days) => addByMode[addMode](from, days, timezone)
          };
        }
      });
      now3 = () => Temporal.Now.instant();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-3.mjs
  var fsrs_3_exports = {};
  __export(fsrs_3_exports, {
    FSRS3Algorithm: () => FSRS3Algorithm,
    FSRS3Model: () => FSRS3Model,
    FSRS3ParameterBounds: () => FSRS3ParameterBounds,
    FSRS3_DEFAULT_WEIGHTS: () => FSRS3_DEFAULT_WEIGHTS,
    FSRS3_MODEL_BOUNDS: () => FSRS3_MODEL_BOUNDS,
    checkFSRS3Parameters: () => checkFSRS3Parameters,
    clipFSRS3Parameters: () => clipFSRS3Parameters,
    forgettingCurve: () => forgetting_curve2,
    fsrs3ConfigSchema: () => fsrs3ConfigSchema,
    migrateFSRS3Parameters: () => migrateFSRS3Parameters
  });
  function forgetting_curve2(elapsed_days, stability) {
    return roundTo(Math.pow(0.9, elapsed_days / stability), 8);
  }
  var FSRS3Algorithm, FSRS3_MODEL_BOUNDS, FSRS3_DEFAULT_WEIGHTS, FSRS3ParameterBounds, clipFSRS3Parameters, checkFSRS3Parameters, migrateFSRS3Parameters, fsrs3ConfigSchema, createFSRS3Model, FSRS3Model;
  var init_fsrs_3 = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-3.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_schema_D7q2J7dh();
      init_error();
      init_esm();
      FSRS3Algorithm = class {
        weights;
        bounds;
        constructor(weights, bounds) {
          this.weights = weights;
          this.bounds = bounds;
          if (!Array.isArray(weights) || weights.length !== 13) throw new FSRSValidationError(`FSRS3Algorithm requires exactly 13 weights, but received ${weights?.length}`);
        }
        init_stability(g) {
          const w = this.weights;
          return clamp(w[0] + (g - 1) * w[1], this.bounds.sMin, this.bounds.sMax);
        }
        init_difficulty(g) {
          const w = this.weights;
          return clamp(w[2] + (g - 3) * w[3], this.bounds.dMin, this.bounds.dMax);
        }
        next_interval(s, desired_retention) {
          if (!Number.isFinite(desired_retention) || desired_retention <= 0 || desired_retention > 1) throw new FSRSValidationError("Desired retention rate should be in the range (0,1]");
          const intervalModifier = Math.log(desired_retention) / Math.log(0.9);
          return roundTo(Math.max(Math.round(s * intervalModifier), 1), 8);
        }
        next_difficulty(d, g) {
          const w = this.weights;
          const next_d = d + w[4] * (g - 3);
          return roundTo(clamp(this.mean_reversion(w[2], next_d), this.bounds.dMin, this.bounds.dMax), 8);
        }
        mean_reversion(init, current) {
          const w = this.weights;
          return roundTo(w[5] * init + (1 - w[5]) * current, 8);
        }
        next_recall_stability(d, s, r) {
          const w = this.weights;
          return roundTo(clamp(s * (1 + Math.exp(w[6]) * (11 - d) * Math.pow(s, w[7]) * (Math.exp((1 - r) * w[8]) - 1)), this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_forget_stability(d, s, r) {
          const w = this.weights;
          return roundTo(clamp(w[9] * Math.pow(d, w[10]) * Math.pow(s, w[11]) * Math.exp((1 - r) * w[12]), this.bounds.sMin, this.bounds.sMax), 8);
        }
        forgetting_curve = forgetting_curve2;
        next_state(memory_state, t, g, r) {
          const { difficulty: d, stability: s } = memory_state ?? {
            difficulty: 0,
            stability: 0
          };
          if (t < 0) throw new FSRSValidationError(`Invalid delta_t "${t}"`);
          if (g < 0 || g > 4) throw new FSRSValidationError(`Invalid grade "${g}"`);
          if (g === Rating.Manual) return {
            difficulty: d,
            stability: s
          };
          const grade = g;
          if (d === 0 && s === 0) return {
            difficulty: this.init_difficulty(grade),
            stability: this.init_stability(grade)
          };
          if (d < this.bounds.dMin || s < this.bounds.sMin) throw new FSRSValidationError(`Invalid memory state { difficulty: ${d}, stability: ${s} }`);
          r = typeof r === "number" ? r : this.forgetting_curve(t, s);
          const new_d = this.next_difficulty(d, grade);
          return {
            difficulty: new_d,
            stability: grade === Rating.Again ? this.next_forget_stability(new_d, s, r) : this.next_recall_stability(new_d, s, r)
          };
        }
      };
      FSRS3_MODEL_BOUNDS = Object.freeze({
        sMin: 0.01,
        sMax: 36500,
        dMin: 1,
        dMax: 10
      });
      FSRS3_DEFAULT_WEIGHTS = Object.freeze([
        0.9605,
        1.7234,
        4.8527,
        -1.1917,
        -1.2956,
        0.0573,
        1.7352,
        -0.1673,
        1.065,
        1.8907,
        -0.3832,
        0.5867,
        1.0721
      ]);
      FSRS3ParameterBounds = () => [
        [0.1, 10],
        [0.1, 5],
        [FSRS3_MODEL_BOUNDS.dMin, FSRS3_MODEL_BOUNDS.dMax],
        [-5, -0.1],
        [-5, -0.1],
        [0.05, 0.5],
        [0, 2],
        [-0.8, -0.15],
        [0.01, 1.5],
        [0.5, 5],
        [-2, -0.01],
        [0.01, 0.9],
        [0.01, 2]
      ];
      clipFSRS3Parameters = (parameters) => {
        return FSRS3ParameterBounds().slice(0, parameters.length).map(([min, max], index) => clamp(parameters[index] ?? 0, min, max));
      };
      checkFSRS3Parameters = (parameters) => {
        const clipped = clipFSRS3Parameters(Array.from(parameters));
        if (!(parameters.length === FSRS3_DEFAULT_WEIGHTS.length && clipped.every((value, index) => value === parameters[index]))) throw new FSRSValidationError("Expected FSRS3 weights within model bounds.");
        return parameters;
      };
      migrateFSRS3Parameters = (parameters) => {
        if (!Array.isArray(parameters) || parameters.length === 0) return [...FSRS3_DEFAULT_WEIGHTS];
        return parameters.slice(0, FSRS3_DEFAULT_WEIGHTS.length);
      };
      fsrs3ConfigSchema = defineSchema((value) => {
        if (isObject2(value) && isNumberArray(value.weights)) return { value: { weights: value.weights } };
        return { issues: [{ message: "Expected FSRS3 config" }] };
      });
      createFSRS3Model = (config) => {
        const bounds = FSRS3_MODEL_BOUNDS;
        const algo = new FSRS3Algorithm(config.weights, bounds);
        const step = ({ memoryState, rating, elapsedDays, retrievability }) => {
          return algo.next_state(memoryState, elapsedDays, rating, retrievability);
        };
        const nextInterval = (memoryState, desiredRetention) => {
          return algo.next_interval(memoryState.stability, desiredRetention);
        };
        const forgettingCurve = (memoryState, elapsedDays) => {
          return algo.forgetting_curve(elapsedDays, memoryState.stability);
        };
        const forward = ({ history, initialState }) => {
          const states2 = [];
          let memoryState = initialState || null;
          for (const review of history) {
            memoryState = step({
              memoryState,
              rating: review.rating,
              elapsedDays: review.deltaT
            });
            states2.push(memoryState);
          }
          return states2;
        };
        return {
          config,
          bounds,
          algorithm: algo,
          step,
          nextInterval,
          forgettingCurve,
          forward
        };
      };
      FSRS3Model = defineModel({
        name: "fsrs-3",
        schema: {
          config: fsrs3ConfigSchema,
          memoryState: FSRSMemoryStateSchema
        },
        defaultValue: { memoryState() {
          return {
            stability: 0,
            difficulty: 0
          };
        } },
        create({ config, migrate = true, clip = true, check = true, bypass = false }) {
          if (bypass) return createFSRS3Model(config);
          let weights = migrate ? migrateFSRS3Parameters(config.weights) : config.weights;
          if (clip && Array.isArray(weights)) weights = clipFSRS3Parameters(weights);
          if (check) checkFSRS3Parameters(weights);
          const $config = fsrs3ConfigSchema.parse({ weights });
          return createFSRS3Model(Object.freeze($config));
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-4.mjs
  var fsrs_4_exports = {};
  __export(fsrs_4_exports, {
    FSRS4Algorithm: () => FSRS4Algorithm,
    FSRS4Model: () => FSRS4Model,
    FSRS4_DEFAULT_WEIGHTS: () => FSRS4_DEFAULT_WEIGHTS,
    FSRS4_MODEL_BOUNDS: () => FSRS4_MODEL_BOUNDS,
    checkFSRS4Parameters: () => checkFSRS4Parameters,
    clipFSRS4Parameters: () => clipFSRS4Parameters,
    forgettingCurve: () => forgetting_curve3,
    fsrs4ConfigSchema: () => fsrs4ConfigSchema,
    migrateFSRS4Parameters: () => migrateFSRS4Parameters
  });
  function forgetting_curve3(elapsed_days, stability) {
    return roundTo(Math.pow(1 + elapsed_days / (9 * stability), -1), 8);
  }
  var FSRS4Algorithm, FSRS4_MODEL_BOUNDS, FSRS4_DEFAULT_WEIGHTS, FSRS4ParameterBounds, clipFSRS4Parameters, checkFSRS4Parameters, migrateFSRS4Parameters, fsrs4ConfigSchema, createFSRS4Model, FSRS4Model;
  var init_fsrs_4 = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-4.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_schema_D7q2J7dh();
      init_error();
      init_esm();
      FSRS4Algorithm = class {
        weights;
        bounds;
        constructor(weights, bounds) {
          this.weights = weights;
          this.bounds = bounds;
          if (!Array.isArray(weights) || weights.length !== 17) throw new FSRSValidationError(`FSRS4Algorithm requires exactly 17 weights, but received ${weights?.length}`);
        }
        init_stability(g) {
          return clamp(this.weights[g - 1], this.bounds.sMin, this.bounds.sMax);
        }
        init_difficulty(g) {
          const w = this.weights;
          const d = w[4] - (g - 3) * w[5];
          return clamp(roundTo(d, 8), this.bounds.dMin, this.bounds.dMax);
        }
        next_interval(s, desired_retention) {
          if (!Number.isFinite(desired_retention) || desired_retention <= 0 || desired_retention > 1) throw new FSRSValidationError("Requested retention rate should be in the range (0,1]");
          const intervalModifier = roundTo(9 * (1 / desired_retention - 1), 8);
          return Math.max(Math.round(s * intervalModifier), 1);
        }
        next_difficulty(d, g) {
          const next_d = d - this.weights[6] * (g - 3);
          return clamp(this.mean_reversion(this.weights[4], next_d), this.bounds.dMin, this.bounds.dMax);
        }
        mean_reversion(init, current) {
          const w = this.weights;
          return roundTo(w[7] * init + (1 - w[7]) * current, 8);
        }
        next_recall_stability(d, s, r, g) {
          const w = this.weights;
          const hard_penalty = Rating.Hard === g ? w[15] : 1;
          const easy_bound = Rating.Easy === g ? w[16] : 1;
          return roundTo(clamp(s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp((1 - r) * w[10]) - 1) * hard_penalty * easy_bound), this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_forget_stability(d, s, r) {
          const w = this.weights;
          return roundTo(clamp(w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - r) * w[14]), this.bounds.sMin, this.bounds.sMax), 8);
        }
        forgetting_curve = forgetting_curve3;
        next_state(memory_state, t, g, r) {
          const { difficulty: d, stability: s } = memory_state ?? {
            difficulty: 0,
            stability: 0
          };
          if (t < 0) throw new FSRSValidationError(`Invalid delta_t "${t}"`);
          if (g < 0 || g > 4) throw new FSRSValidationError(`Invalid grade "${g}"`);
          if (g === Rating.Manual) return {
            difficulty: d,
            stability: s
          };
          const grade = g;
          if (d === 0 && s === 0) return {
            difficulty: this.init_difficulty(grade),
            stability: this.init_stability(grade)
          };
          if (d < this.bounds.dMin || s < this.bounds.sMin) throw new FSRSValidationError(`Invalid memory state { difficulty: ${d}, stability: ${s} }`);
          r = typeof r === "number" ? r : this.forgetting_curve(t, s);
          const new_s = grade === Rating.Again ? this.next_forget_stability(d, s, r) : this.next_recall_stability(d, s, r, grade);
          return {
            difficulty: this.next_difficulty(d, grade),
            stability: new_s
          };
        }
      };
      FSRS4_MODEL_BOUNDS = Object.freeze({
        sMin: 0.01,
        sMax: 36500,
        dMin: 1,
        dMax: 10
      });
      FSRS4_DEFAULT_WEIGHTS = Object.freeze([
        0.4,
        0.9,
        2.3,
        10.9,
        4.93,
        0.94,
        0.86,
        0.01,
        1.49,
        0.14,
        0.94,
        2.18,
        0.05,
        0.34,
        1.26,
        0.29,
        2.61
      ]);
      FSRS4ParameterBounds = () => [
        [FSRS4_MODEL_BOUNDS.sMin, FSRS4_MODEL_BOUNDS.sMax],
        [FSRS4_MODEL_BOUNDS.sMin, FSRS4_MODEL_BOUNDS.sMax],
        [FSRS4_MODEL_BOUNDS.sMin, FSRS4_MODEL_BOUNDS.sMax],
        [FSRS4_MODEL_BOUNDS.sMin, FSRS4_MODEL_BOUNDS.sMax],
        [1, 10],
        [0.1, 5],
        [0.1, 5],
        [0, 0.5],
        [0, 3],
        [0.1, 0.8],
        [0.01, 2.5],
        [0.5, 5],
        [0.01, 0.2],
        [0.01, 0.9],
        [0.01, 2],
        [0, 1],
        [1, 4]
      ];
      clipFSRS4Parameters = (parameters) => {
        return FSRS4ParameterBounds().slice(0, parameters.length).map(([min, max], index) => clamp(parameters[index] ?? 0, min, max));
      };
      checkFSRS4Parameters = (parameters) => {
        const clipped = clipFSRS4Parameters(Array.from(parameters));
        if (!(parameters.length === FSRS4_DEFAULT_WEIGHTS.length && clipped.every((value, index) => value === parameters[index]))) throw new FSRSValidationError("Expected FSRS4 weights within model bounds.");
        return parameters;
      };
      migrateFSRS4Parameters = (parameters) => {
        if (!Array.isArray(parameters) || parameters.length === 0) return [...FSRS4_DEFAULT_WEIGHTS];
        return parameters.slice(0, FSRS4_DEFAULT_WEIGHTS.length);
      };
      fsrs4ConfigSchema = defineSchema((value) => {
        if (isObject2(value) && isNumberArray(value.weights)) return { value: { weights: value.weights } };
        return { issues: [{ message: "Expected FSRS4 config" }] };
      });
      createFSRS4Model = (config) => {
        const bounds = FSRS4_MODEL_BOUNDS;
        const algo = new FSRS4Algorithm(config.weights, FSRS4_MODEL_BOUNDS);
        const step = ({ memoryState, rating, elapsedDays, retrievability }) => {
          return algo.next_state(memoryState, elapsedDays, rating, retrievability);
        };
        const nextInterval = (memoryState, desiredRetention) => {
          return algo.next_interval(memoryState.stability, desiredRetention);
        };
        const forgettingCurve = (memoryState, elapsedDays) => {
          return algo.forgetting_curve(elapsedDays, memoryState.stability);
        };
        const forward = ({ history, initialState }) => {
          const states2 = [];
          let memoryState = initialState || null;
          for (const review of history) {
            memoryState = step({
              memoryState,
              rating: review.rating,
              elapsedDays: review.deltaT
            });
            states2.push(memoryState);
          }
          return states2;
        };
        return {
          config,
          bounds,
          algorithm: algo,
          step,
          nextInterval,
          forgettingCurve,
          forward
        };
      };
      FSRS4Model = defineModel({
        name: "fsrs-4",
        schema: {
          config: fsrs4ConfigSchema,
          memoryState: FSRSMemoryStateSchema
        },
        defaultValue: { memoryState() {
          return {
            stability: 0,
            difficulty: 0
          };
        } },
        create({ config, migrate = true, clip = true, check = true, bypass = false }) {
          if (bypass) return createFSRS4Model(config);
          let weights = migrate ? migrateFSRS4Parameters(config.weights) : config.weights;
          if (clip && Array.isArray(weights)) weights = clipFSRS4Parameters(weights);
          if (check) checkFSRS4Parameters(weights);
          const $config = fsrs4ConfigSchema.parse({ weights });
          return createFSRS4Model(Object.freeze($config));
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-4dot5.mjs
  var fsrs_4dot5_exports = {};
  __export(fsrs_4dot5_exports, {
    FSRS4Dot5Algorithm: () => FSRS4Dot5Algorithm,
    FSRS4Dot5Model: () => FSRS4Dot5Model,
    FSRS4Dot5_DECAY: () => FSRS4Dot5_DECAY,
    FSRS4Dot5_DEFAULT_WEIGHTS: () => FSRS4Dot5_DEFAULT_WEIGHTS,
    FSRS4Dot5_FACTOR: () => FSRS4Dot5_FACTOR,
    FSRS4Dot5_MODEL_BOUNDS: () => FSRS4Dot5_MODEL_BOUNDS,
    checkFSRS4Dot5Parameters: () => checkFSRS4Dot5Parameters,
    clipFSRS4Dot5Parameters: () => clipFSRS4Dot5Parameters,
    forgettingCurve: () => forgetting_curve4,
    fsrs4Dot5ConfigSchema: () => fsrs4Dot5ConfigSchema,
    migrateFSRS4Dot5Parameters: () => migrateFSRS4Dot5Parameters
  });
  function forgetting_curve4(elapsed_days, stability) {
    return roundTo(Math.pow(1 + FSRS4Dot5_FACTOR * elapsed_days / stability, -FSRS4Dot5_DECAY), 8);
  }
  var FSRS4Dot5_DECAY, FSRS4Dot5_FACTOR, FSRS4Dot5_MODEL_BOUNDS, FSRS4Dot5_DEFAULT_WEIGHTS, FSRS4Dot5ParameterBounds, FSRS4Dot5Algorithm, clipFSRS4Dot5Parameters, checkFSRS4Dot5Parameters, migrateFSRS4Dot5Parameters, fsrs4Dot5ConfigSchema, createFSRS4Dot5Model, FSRS4Dot5Model;
  var init_fsrs_4dot5 = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-4dot5.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_schema_D7q2J7dh();
      init_error();
      init_esm();
      FSRS4Dot5_DECAY = 0.5;
      FSRS4Dot5_FACTOR = 19 / 81;
      FSRS4Dot5_MODEL_BOUNDS = Object.freeze({
        sMin: 0.01,
        sMax: 36500,
        dMin: 1,
        dMax: 10
      });
      FSRS4Dot5_DEFAULT_WEIGHTS = Object.freeze([
        0.4872,
        1.4003,
        3.7145,
        13.8206,
        5.1618,
        1.2298,
        0.8975,
        0.031,
        1.6474,
        0.1367,
        1.0461,
        2.1072,
        0.0793,
        0.3246,
        1.587,
        0.2272,
        2.8755
      ]);
      FSRS4Dot5ParameterBounds = () => [
        [FSRS4Dot5_MODEL_BOUNDS.sMin, 100],
        [FSRS4Dot5_MODEL_BOUNDS.sMin, 100],
        [FSRS4Dot5_MODEL_BOUNDS.sMin, 100],
        [FSRS4Dot5_MODEL_BOUNDS.sMin, 100],
        [0, FSRS4Dot5_MODEL_BOUNDS.dMax],
        [0.01, 5],
        [0.01, 5],
        [0, 0.8],
        [0, 6],
        [0, 0.8],
        [0.01, 5],
        [0.2, 6],
        [0.01, 0.4],
        [0.01, 0.9],
        [0.01, 4],
        [0, 1],
        [1, 10]
      ];
      FSRS4Dot5Algorithm = class {
        weights;
        bounds;
        constructor(weights, bounds) {
          this.weights = weights;
          this.bounds = bounds;
          if (!Array.isArray(weights) || weights.length !== 17) throw new FSRSValidationError(`FSRS4Dot5Algorithm requires exactly 17 weights, but received ${weights?.length}`);
        }
        init_stability(g) {
          return clamp(this.weights[g - 1], this.bounds.sMin, this.bounds.sMax);
        }
        init_difficulty(g) {
          const w = this.weights;
          const d = w[4] - (g - 3) * w[5];
          return clamp(roundTo(d, 8), this.bounds.dMin, this.bounds.dMax);
        }
        next_interval(s, desired_retention) {
          if (!Number.isFinite(desired_retention) || desired_retention <= 0 || desired_retention > 1) throw new FSRSValidationError("Desired retention rate should be in the range (0,1]");
          const intervalModifier = roundTo((Math.pow(desired_retention, 1 / -FSRS4Dot5_DECAY) - 1) / FSRS4Dot5_FACTOR, 8);
          return Math.max(Math.round(s * intervalModifier), 1);
        }
        next_difficulty(d, g) {
          const next_d = d - this.weights[6] * (g - 3);
          return clamp(this.mean_reversion(this.weights[4], next_d), this.bounds.dMin, this.bounds.dMax);
        }
        mean_reversion(init, current) {
          const w = this.weights;
          return roundTo(w[7] * init + (1 - w[7]) * current, 8);
        }
        next_recall_stability(d, s, r, g) {
          const w = this.weights;
          const hard_penalty = Rating.Hard === g ? w[15] : 1;
          const easy_bound = Rating.Easy === g ? w[16] : 1;
          return roundTo(clamp(s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp((1 - r) * w[10]) - 1) * hard_penalty * easy_bound), this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_forget_stability(d, s, r) {
          const w = this.weights;
          const next_s = w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - r) * w[14]);
          return roundTo(clamp(Math.min(next_s, s), this.bounds.sMin, this.bounds.sMax), 8);
        }
        forgetting_curve = forgetting_curve4;
        next_state(memory_state, t, g, r) {
          const { difficulty: d, stability: s } = memory_state ?? {
            difficulty: 0,
            stability: 0
          };
          if (t < 0) throw new FSRSValidationError(`Invalid delta_t "${t}"`);
          if (g < 0 || g > 4) throw new FSRSValidationError(`Invalid grade "${g}"`);
          if (g === Rating.Manual) return {
            difficulty: d,
            stability: s
          };
          const grade = g;
          if (d === 0 && s === 0) return {
            difficulty: this.init_difficulty(grade),
            stability: this.init_stability(grade)
          };
          if (d < this.bounds.dMin || s < this.bounds.sMin) throw new FSRSValidationError(`Invalid memory state { difficulty: ${d}, stability: ${s} }`);
          r = typeof r === "number" ? r : this.forgetting_curve(t, s);
          const new_s = g === Rating.Again ? this.next_forget_stability(d, s, r) : this.next_recall_stability(d, s, r, grade);
          return {
            difficulty: this.next_difficulty(d, grade),
            stability: new_s
          };
        }
      };
      clipFSRS4Dot5Parameters = (parameters) => {
        return FSRS4Dot5ParameterBounds().slice(0, parameters.length).map(([min, max], index) => clamp(parameters[index] || 0, min, max));
      };
      checkFSRS4Dot5Parameters = (parameters) => {
        const clipped = clipFSRS4Dot5Parameters(Array.from(parameters));
        if (!(parameters.length === FSRS4Dot5_DEFAULT_WEIGHTS.length && clipped.every((value, index) => value === parameters[index]))) throw new FSRSValidationError("Expected FSRS4.5 weights within model bounds.");
        return parameters;
      };
      migrateFSRS4Dot5Parameters = (parameters) => {
        if (!Array.isArray(parameters) || parameters.length === 0) return [...FSRS4Dot5_DEFAULT_WEIGHTS];
        return parameters.slice(0, FSRS4Dot5_DEFAULT_WEIGHTS.length);
      };
      fsrs4Dot5ConfigSchema = defineSchema((value) => {
        if (isObject2(value) && isNumberArray(value.weights)) return { value: { weights: value.weights } };
        return { issues: [{ message: "Expected FSRS4.5 config" }] };
      });
      createFSRS4Dot5Model = (config) => {
        const bounds = FSRS4Dot5_MODEL_BOUNDS;
        const algo = new FSRS4Dot5Algorithm(config.weights, FSRS4Dot5_MODEL_BOUNDS);
        const step = ({ memoryState, rating, elapsedDays, retrievability }) => {
          return algo.next_state(memoryState, elapsedDays, rating, retrievability);
        };
        const nextInterval = (memoryState, desiredRetention) => {
          return algo.next_interval(memoryState.stability, desiredRetention);
        };
        const forgettingCurve = (memoryState, elapsedDays) => {
          return algo.forgetting_curve(elapsedDays, memoryState.stability);
        };
        const forward = ({ history, initialState }) => {
          const states2 = [];
          let memoryState = initialState || null;
          for (const review of history) {
            memoryState = step({
              memoryState,
              rating: review.rating,
              elapsedDays: review.deltaT
            });
            states2.push(memoryState);
          }
          return states2;
        };
        return {
          config,
          bounds,
          algorithm: algo,
          step,
          nextInterval,
          forgettingCurve,
          forward
        };
      };
      FSRS4Dot5Model = defineModel({
        name: "fsrs-4dot5",
        schema: {
          config: fsrs4Dot5ConfigSchema,
          memoryState: FSRSMemoryStateSchema
        },
        defaultValue: { memoryState() {
          return {
            stability: 0,
            difficulty: 0
          };
        } },
        create({ config, migrate = true, clip = true, check = true, bypass = false }) {
          if (bypass) return createFSRS4Dot5Model(config);
          let weights = migrate ? migrateFSRS4Dot5Parameters(config.weights) : config.weights;
          if (clip && Array.isArray(weights)) weights = clipFSRS4Dot5Parameters(weights);
          if (check) checkFSRS4Dot5Parameters(weights);
          const $config = fsrs4Dot5ConfigSchema.parse({ weights });
          return createFSRS4Dot5Model(Object.freeze($config));
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-5.mjs
  var fsrs_5_exports = {};
  __export(fsrs_5_exports, {
    FSRS5Algorithm: () => FSRS5Algorithm,
    FSRS5Model: () => FSRS5Model,
    FSRS5_DECAY: () => FSRS5_DECAY,
    FSRS5_DEFAULT_WEIGHTS: () => FSRS5_DEFAULT_WEIGHTS,
    FSRS5_FACTOR: () => FSRS5_FACTOR,
    FSRS5_MODEL_BOUNDS: () => FSRS5_MODEL_BOUNDS,
    FSRS5_W17_W18_CEILING: () => FSRS5_W17_W18_CEILING,
    checkFSRS5Parameters: () => checkFSRS5Parameters,
    clipFSRS5Parameters: () => clipFSRS5Parameters,
    forgettingCurve: () => forgetting_curve5,
    fsrs5ConfigSchema: () => fsrs5ConfigSchema,
    migrateFSRS5Parameters: () => migrateFSRS5Parameters
  });
  function forgetting_curve5(elapsed_days, stability) {
    return roundTo(Math.pow(1 + FSRS5_FACTOR * elapsed_days / stability, -FSRS5_DECAY), 8);
  }
  var FSRS5Algorithm, clipFSRS5Parameters, checkFSRS5Parameters, migrateFSRS5Parameters, fsrs5ConfigSchema, createFSRS5Model, FSRS5Model;
  var init_fsrs_5 = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-5.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_schema_D7q2J7dh();
      init_error();
      init_constants_YU7EeO_L();
      init_esm();
      FSRS5Algorithm = class {
        weights;
        enableShortTerm;
        bounds;
        constructor(weights, enableShortTerm, bounds) {
          this.weights = weights;
          this.enableShortTerm = enableShortTerm;
          this.bounds = bounds;
          if (!Array.isArray(weights) || weights.length !== 19) throw new FSRSValidationError(`FSRS5Algorithm requires exactly 19 weights, but received ${weights?.length}`);
        }
        init_stability(g) {
          return clamp(this.weights[g - 1], this.bounds.sMin, this.bounds.sMax);
        }
        init_difficulty(g) {
          const w = this.weights;
          const d = w[4] - Math.exp((g - 1) * w[5]) + 1;
          return clamp(roundTo(d, 8), this.bounds.dMin, this.bounds.dMax);
        }
        next_interval(s, desired_retention) {
          if (!Number.isFinite(desired_retention) || desired_retention <= 0 || desired_retention > 1) throw new FSRSValidationError("Requested retention rate should be in the range (0,1]");
          const intervalModifier = roundTo((Math.pow(desired_retention, 1 / -FSRS5_DECAY) - 1) / FSRS5_FACTOR, 8);
          return Math.max(Math.round(s * intervalModifier), 1);
        }
        /**
        * @see https://github.com/open-spaced-repetition/fsrs4anki/issues/697
        */
        linear_damping(delta_d, old_d) {
          return roundTo(delta_d * (10 - old_d) / 9, 8);
        }
        next_difficulty(d, g) {
          const delta_d = -this.weights[6] * (g - 3);
          const next_d = d + this.linear_damping(delta_d, d);
          return clamp(this.mean_reversion(this.init_difficulty(Rating.Easy), next_d), this.bounds.dMin, this.bounds.dMax);
        }
        mean_reversion(init, current) {
          const w = this.weights;
          return roundTo(w[7] * init + (1 - w[7]) * current, 8);
        }
        next_recall_stability(d, s, r, g) {
          const w = this.weights;
          const hard_penalty = Rating.Hard === g ? w[15] : 1;
          const easy_bound = Rating.Easy === g ? w[16] : 1;
          return roundTo(clamp(s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp((1 - r) * w[10]) - 1) * hard_penalty * easy_bound), this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_forget_stability(d, s, r) {
          const w = this.weights;
          return roundTo(clamp(w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - r) * w[14]), this.bounds.sMin, this.bounds.sMax), 8);
        }
        next_short_term_stability(s, g) {
          const w = this.weights;
          return roundTo(clamp(s * Math.exp(w[17] * (g - 3 + w[18])), this.bounds.sMin, this.bounds.sMax), 8);
        }
        forgetting_curve = forgetting_curve5;
        next_state(memory_state, t, g, r) {
          const { difficulty: d, stability: s } = memory_state ?? {
            difficulty: 0,
            stability: 0
          };
          if (t < 0) throw new FSRSValidationError(`Invalid delta_t "${t}"`);
          if (g < 0 || g > 4) throw new FSRSValidationError(`Invalid grade "${g}"`);
          if (g === Rating.Manual) return {
            difficulty: d,
            stability: s
          };
          const grade = g;
          if (d === 0 && s === 0) return {
            difficulty: this.init_difficulty(grade),
            stability: this.init_stability(grade)
          };
          if (d < this.bounds.dMin || s < this.bounds.sMin) throw new FSRSValidationError(`Invalid memory state { difficulty: ${d}, stability: ${s} }`);
          r = typeof r === "number" ? r : this.forgetting_curve(t, s);
          let new_s;
          if (t === 0 && this.enableShortTerm) new_s = this.next_short_term_stability(s, grade);
          else if (g === Rating.Again) {
            const s_after_fail = this.next_forget_stability(d, s, r);
            let [w_17, w_18] = [0, 0];
            if (this.enableShortTerm) {
              w_17 = this.weights[17];
              w_18 = this.weights[18];
            }
            const next_s_min = s / Math.exp(w_17 * w_18);
            new_s = clamp(roundTo(next_s_min, 8), this.bounds.sMin, s_after_fail);
          } else new_s = this.next_recall_stability(d, s, r, grade);
          return {
            difficulty: this.next_difficulty(d, grade),
            stability: new_s
          };
        }
      };
      clipFSRS5Parameters = (parameters) => {
        return FSRS5ParameterBounds().slice(0, parameters.length).map(([min, max], index) => clamp(parameters[index] || 0, min, max));
      };
      checkFSRS5Parameters = (parameters) => {
        const clipped = clipFSRS5Parameters(Array.from(parameters));
        if (!(parameters.length === FSRS5_DEFAULT_WEIGHTS.length && clipped.every((value, index) => value === parameters[index]))) throw new FSRSValidationError("Expected FSRS5 weights within model bounds.");
        return parameters;
      };
      migrateFSRS5Parameters = (parameters) => {
        if (!Array.isArray(parameters) || parameters.length === 0) return [...FSRS5_DEFAULT_WEIGHTS];
        if (parameters.length > 19) return parameters.slice(0, 19);
        switch (parameters.length) {
          case 19:
            return Array.from(parameters);
          case 17: {
            const weights = Array.from(parameters);
            weights[4] = roundTo(weights[5] * 2 + weights[4], 8);
            weights[5] = roundTo(Math.log(weights[5] * 3 + 1) / 3, 8);
            weights[6] = roundTo(weights[6] + 0.5, 8);
            return weights.concat([0, 0]);
          }
          default:
            throw new FSRSValidationError(`Invalid parameters length "${parameters.length}", expected 17 or 19.`);
        }
      };
      fsrs5ConfigSchema = defineSchema((value) => {
        if (isObject2(value) && isNumberArray(value.weights) && typeof value.enableShortTerm === "boolean") return { value: {
          weights: value.weights,
          enableShortTerm: value.enableShortTerm
        } };
        return { issues: [{ message: "Expected FSRS5 config" }] };
      });
      createFSRS5Model = (config) => {
        const bounds = FSRS5_MODEL_BOUNDS;
        const algo = new FSRS5Algorithm(config.weights, config.enableShortTerm, FSRS5_MODEL_BOUNDS);
        const step = ({ memoryState, rating, elapsedDays, retrievability }) => {
          return algo.next_state(memoryState, elapsedDays, rating, retrievability);
        };
        const nextInterval = (memoryState, desiredRetention) => {
          return algo.next_interval(memoryState.stability, desiredRetention);
        };
        const forgettingCurve = (memoryState, elapsedDays) => {
          return algo.forgetting_curve(elapsedDays, memoryState.stability);
        };
        const forward = ({ history, initialState }) => {
          const states2 = [];
          let memoryState = initialState || null;
          for (const review of history) {
            memoryState = step({
              memoryState,
              rating: review.rating,
              elapsedDays: review.deltaT
            });
            states2.push(memoryState);
          }
          return states2;
        };
        return {
          config,
          bounds,
          algorithm: algo,
          step,
          nextInterval,
          forgettingCurve,
          forward
        };
      };
      FSRS5Model = defineModel({
        name: "fsrs-5",
        schema: {
          config: fsrs5ConfigSchema,
          memoryState: FSRSMemoryStateSchema
        },
        defaultValue: { memoryState() {
          return {
            stability: 0,
            difficulty: 0
          };
        } },
        create({ config, migrate = true, clip = true, check = true, bypass = false }) {
          if (bypass) return createFSRS5Model(config);
          let weights = migrate ? migrateFSRS5Parameters(config.weights) : config.weights;
          if (clip && Array.isArray(weights)) weights = clipFSRS5Parameters(weights);
          if (check) checkFSRS5Parameters(weights);
          const $config = fsrs5ConfigSchema.parse({
            weights,
            enableShortTerm: config.enableShortTerm
          });
          return createFSRS5Model(Object.freeze($config));
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-6.mjs
  var fsrs_6_exports = {};
  __export(fsrs_6_exports, {
    FSRS6Algorithm: () => FSRS6Algorithm,
    FSRS6Model: () => FSRS6Model,
    FSRS6_DECAY: () => FSRS6_DECAY,
    FSRS6_DEFAULT_WEIGHTS: () => FSRS6_DEFAULT_WEIGHTS,
    FSRS6_MODEL_BOUNDS: () => FSRS6_MODEL_BOUNDS,
    FSRS6_W17_W18_CEILING: () => FSRS6_W17_W18_CEILING,
    checkFSRS6Parameters: () => checkFSRS6Parameters,
    clipFSRS6Parameters: () => clipFSRS6Parameters,
    computeDecayFactor: () => computeDecayFactor,
    decaySchema: () => decaySchema,
    forgettingCurve: () => forgetting_curve,
    fsrs6ConfigSchema: () => fsrs6ConfigSchema,
    migrateFSRS6Parameters: () => migrateFSRS6Parameters
  });
  var init_fsrs_6 = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-6.mjs"() {
      init_inject();
      init_fsrs_6_Bt0f3F6X();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-7.mjs
  var fsrs_7_exports = {};
  __export(fsrs_7_exports, {
    FSRS7Algorithm: () => FSRS7Algorithm,
    FSRS7MemoryStateSchema: () => FSRS7MemoryStateSchema,
    FSRS7Model: () => FSRS7Model,
    FSRS7ParameterBounds: () => FSRS7ParameterBounds,
    FSRS7_DEFAULT_WEIGHTS: () => FSRS7_DEFAULT_WEIGHTS,
    FSRS7_MODEL_BOUNDS: () => FSRS7_MODEL_BOUNDS,
    checkFSRS7Parameters: () => checkFSRS7Parameters,
    clipFSRS7Parameters: () => clipFSRS7Parameters,
    curve: () => curve,
    decaySchema: () => decaySchema2,
    fsrs7ConfigSchema: () => fsrs7ConfigSchema,
    migrateFSRS7Parameters: () => migrateFSRS7Parameters
  });
  function prepare_fast(w, s) {
    const decay = -clamp(w[23] * Math.pow(s, w[33] - 0.3), 0.01, 0.95);
    return {
      decay,
      scale: (Math.exp(Math.min(Math.log(w[25]) / decay, 60)) - 1) / s
    };
  }
  function fast_component(t, params) {
    const days = Math.max(t, 0);
    const { decay, scale } = params;
    const base = 1 + scale * days;
    return {
      recall: Math.pow(base, decay),
      derivative: decay * Math.pow(base, decay - 1) * scale
    };
  }
  function prepare_curve(w, state, bounds) {
    const { sMin: sMin2, sMax, stabilityFastMin, stabilityFastMax, dMin: dMin2, dMax: dMax2 } = bounds;
    const s = clamp(state.stability, sMin2, sMax);
    const sFast = clamp(state.stabilityFast, stabilityFastMin, stabilityFastMax);
    const d = clamp(state.difficulty, dMin2, dMax2);
    const fast = prepare_fast(w, sFast);
    const decay = -clamp(w[24], 0.01, 0.95);
    const scale = (Math.pow(w[26], 1 / decay) - 1) * Math.exp((d - 5) * (w[32] - 0.3)) / s;
    const weight1 = w[27] * Math.pow(sFast, -w[29]);
    const weight2 = w[28] * Math.pow(s, w[30]) * Math.exp((d - 5) * (w[31] - 0.5));
    return {
      fast,
      decay,
      scale,
      weight1,
      weight2,
      total: weight1 + weight2
    };
  }
  function compute_curve(t, params) {
    const { decay, scale, weight1, weight2, total } = params;
    const days = Math.max(t, 0);
    const fast = fast_component(days, params.fast);
    const base = 1 + scale * days;
    const slow = Math.pow(base, decay);
    const derivative = decay * Math.pow(base, decay - 1) * scale;
    return {
      retrievability: (weight1 * fast.recall + weight2 * slow) / total * 0.99998 + 1e-5,
      derivative: (weight1 * fast.derivative + weight2 * derivative) / total * 0.99998,
      fast: fast.recall,
      slow,
      fastWeight: weight1,
      slowWeight: weight2,
      total
    };
  }
  function curve(weights, elapsedDays, state) {
    return compute_curve(elapsedDays, prepare_curve(weights, state, FSRS7_MODEL_BOUNDS));
  }
  function clipFSRS7Parameters(parameters) {
    const clipped = Array.from(parameters);
    if (clipped.length < FSRS7_DEFAULT_WEIGHTS.length) return clipped;
    for (const [index, [min, max]] of FSRS7ParameterBounds().entries()) {
      const low = index > 0 && index < 4 ? Math.max(min, clipped[index - 1]) : index === 26 ? Math.max(min, clipped[25]) : min;
      clipped[index] = clamp(Number.isFinite(clipped[index]) ? clipped[index] : low, low, max);
    }
    return clipped;
  }
  function checkFSRS7Parameters(parameters) {
    if (parameters.length !== FSRS7_DEFAULT_WEIGHTS.length || !clipFSRS7Parameters(parameters).every((value, index) => value === parameters[index])) throw new FSRSValidationError("Expected FSRS7 weights within model bounds.");
    return parameters;
  }
  function migrateFSRS7Parameters(parameters) {
    if (!parameters || parameters.length === 0) return [...FSRS7_DEFAULT_WEIGHTS];
    if (parameters.length !== FSRS7_DEFAULT_WEIGHTS.length) throw new FSRSValidationError(`Invalid parameters length "${parameters.length}", expected 34. FSRS-7 requires its own weights; replay review history to migrate memory states.`);
    return Array.from(parameters);
  }
  function createFSRS7Model(config) {
    const bounds = FSRS7_MODEL_BOUNDS;
    const algorithm = new FSRS7Algorithm(config.weights, bounds);
    return {
      config,
      bounds,
      algorithm,
      step: ({ memoryState, elapsedDays, rating, retrievability }) => algorithm.next_state(memoryState, elapsedDays, rating, retrievability),
      nextInterval: (state, desiredRetention) => algorithm.next_interval(state, desiredRetention),
      forgettingCurve: (state, elapsedDays) => algorithm.curve(elapsedDays, state).retrievability,
      forward({ history, initialState }) {
        const states2 = [];
        let state = initialState ?? null;
        for (const { rating, deltaT } of history) {
          state = algorithm.next_state(state, deltaT, rating);
          states2.push(state);
        }
        return states2;
      }
    };
  }
  var FSRS7_MODEL_BOUNDS, sMin, dMin, dMax, FSRS7ParameterBounds, FSRS7_DEFAULT_WEIGHTS, MIN_T, LOG_MIN_T, DR_MIN, DR_MAX, FSRS7Algorithm, decaySchema2, fsrs7ConfigSchema, FSRS7MemoryStateSchema, FSRS7Model;
  var init_fsrs_7 = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/models/fsrs-7.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_error();
      init_esm();
      FSRS7_MODEL_BOUNDS = Object.freeze({
        sMin: 1e-4,
        sMax: 36500,
        stabilityFastMin: 1e-4,
        stabilityFastMax: 36500,
        dMin: 1,
        dMax: 10
      });
      ({ sMin, dMin, dMax } = FSRS7_MODEL_BOUNDS);
      FSRS7ParameterBounds = () => [
        [sMin, 100 / 2],
        [sMin, 100],
        [sMin, 100],
        [sMin, 100],
        [dMin, dMax],
        [1e-3, 4],
        [0.1, 4],
        [0, 4],
        [0, 1.2],
        [0.3, 3],
        [0.01, 1.5],
        [0.1, 1],
        [0, 3.5],
        [0, 1],
        [1, 7],
        [0, 4],
        [0, 2],
        [0.5, 6],
        [1e-3, 1.5],
        [1e-3, 1],
        [0, 5],
        [0, 1],
        [1, 7],
        [0.01, 0.25],
        [0.01, 0.95],
        [0.2, 0.85],
        [0.5, 0.99],
        [0.01, 1],
        [0.1, 1],
        [0, 0.9],
        [0.1, 1.1],
        [0, 1],
        [0, 0.6],
        [0, 0.6]
      ];
      FSRS7_DEFAULT_WEIGHTS = Object.freeze([
        0.1104,
        2.2395,
        3.9221,
        11.7841,
        6.1686,
        0.6457,
        3.6807,
        1.9795,
        0,
        1.3826,
        0.7024,
        0.5999,
        0.8146,
        0.6398,
        1,
        1.3207,
        0.6707,
        3.8668,
        0.4416,
        0.0934,
        1.8631,
        0.6162,
        1.0869,
        0.1567,
        0.0801,
        0.2421,
        0.9464,
        0.1433,
        0.7145,
        0,
        0.5667,
        0.3734,
        0.5333,
        0.3048
      ]);
      MIN_T = 1 / 86400;
      LOG_MIN_T = Math.log(MIN_T);
      DR_MIN = 1e-4;
      DR_MAX = 0.9999;
      FSRS7Algorithm = class {
        weights;
        bounds;
        logSMax;
        constructor(weights, bounds) {
          this.weights = weights;
          this.bounds = bounds;
          if (!Array.isArray(weights) || weights.length !== 34 || !weights.every(Number.isFinite)) throw new FSRSValidationError("FSRS7Algorithm requires exactly 34 finite weights");
          this.logSMax = Math.log(bounds.sMax);
        }
        init_stability(grade) {
          return clamp(this.weights[grade - 1], this.bounds.sMin, this.bounds.sMax);
        }
        init_difficulty(grade) {
          const w = this.weights;
          return w[4] - Math.exp(w[5] * (grade - 1)) + 1;
        }
        /**
        * Retrievability and its elapsed-day derivative, plus the raw trace recalls
        * and the unnormalised weights mixing them.
        */
        curve(t, state) {
          return compute_curve(t, prepare_curve(this.weights, state, this.bounds));
        }
        /** Raw fractional days for retention in (0,1); rates >= 0.9999 yield zero. */
        next_interval(state, desiredRetention) {
          const { sMin: sMin2, sMax, stabilityFastMin, stabilityFastMax } = this.bounds;
          if (!Number.isFinite(desiredRetention) || desiredRetention <= 0 || desiredRetention >= 1) throw new FSRSValidationError("Desired retention rate should be in the range (0,1)");
          const target = clamp(desiredRetention, DR_MIN, DR_MAX);
          if (target >= 0.9999) return 0;
          const s = clamp(state.stability, sMin2, sMax);
          const sFast = clamp(state.stabilityFast, stabilityFastMin, stabilityFastMax);
          const maxStability = Math.max(s, sFast);
          const params = prepare_curve(this.weights, state, this.bounds);
          let logT = Math.log(maxStability);
          for (let i = 0; i < 7; i++) {
            logT = clamp(logT, LOG_MIN_T, this.logSMax);
            const t = clamp(Math.exp(logT), MIN_T, sMax);
            const { retrievability, derivative } = compute_curve(t, params);
            logT -= clamp((retrievability - target) / Math.min(derivative * t, -1e-12), -4, 4);
            if (!Number.isFinite(logT)) break;
          }
          const interval = clamp(Math.exp(logT), 0, sMax);
          if (Math.abs(compute_curve(interval, params).retrievability - target) <= 1e-3) return interval;
          let low = 0;
          let high = Math.min(Math.max(maxStability, 1), sMax);
          while (compute_curve(high, params).retrievability > target && high < sMax) high = Math.min(high * 2, sMax);
          for (let i = 0; i < 50; i++) {
            const mid = (low + high) / 2;
            if (compute_curve(mid, params).retrievability > target) low = mid;
            else high = mid;
          }
          return (low + high) / 2;
        }
        next_stability(s, d, r, grade, start) {
          const w = this.weights;
          const fail = w[start + 3] * (Math.pow(s + 1, w[start + 4]) - 1) * Math.exp((1 - r) * w[start + 5]);
          const pls = Math.min(s, fail);
          if (grade === Rating.Again) return pls;
          const hardPenalty = grade === Rating.Hard ? w[start + 6] : 1;
          const easyBonus = grade === Rating.Easy ? w[start + 7] : 1;
          const increase = Math.exp(w[start] - 1.5) * (11 - d) * Math.pow(s, -w[start + 1]) * (Math.exp((1 - r) * w[start + 2]) - 1) * hardPenalty * easyBonus + 1;
          return Math.max(pls, s * increase);
        }
        next_state(memoryState, elapsedDays, rating, retrievability) {
          const { sMin: sMin2, sMax, stabilityFastMin, stabilityFastMax, dMin: dMin2, dMax: dMax2 } = this.bounds;
          if (!Number.isSafeInteger(rating) || rating < Rating.Manual || rating > Rating.Easy) throw new FSRSValidationError(`Invalid grade "${rating}"`);
          const state = memoryState === null ? {
            stability: 0,
            stabilityFast: 0,
            difficulty: 0
          } : memoryState;
          if (rating === Rating.Manual) return {
            stability: state.stability,
            stabilityFast: state.stabilityFast,
            difficulty: state.difficulty
          };
          const grade = rating;
          if (state.stability === 0 && state.stabilityFast === 0 && state.difficulty === 0) {
            const stability2 = this.init_stability(grade);
            return {
              stability: clamp(roundTo(stability2, 8), sMin2, sMax),
              stabilityFast: clamp(roundTo(stability2 * 0.8, 8), stabilityFastMin, stabilityFastMax),
              difficulty: clamp(roundTo(this.init_difficulty(grade), 8), dMin2, dMax2)
            };
          }
          if (state.stability <= 0 || state.stabilityFast <= 0) throw new FSRSValidationError("Invalid FSRS7 memory state: both stabilities must be positive");
          if (retrievability !== void 0 && (!Number.isFinite(retrievability) || retrievability <= 0 || retrievability >= 1)) throw new FSRSValidationError("Retrievability should be in the range (0,1)");
          const s = clamp(state.stability, sMin2, sMax);
          const sFast = clamp(state.stabilityFast, stabilityFastMin, stabilityFastMax);
          const d = clamp(state.difficulty, dMin2, dMax2);
          const r = retrievability ?? compute_curve(elapsedDays, prepare_curve(this.weights, state, this.bounds)).retrievability;
          const stability = this.next_stability(s, d, r, grade, 7);
          let stabilityFast = this.next_stability(sFast, d, fast_component(elapsedDays, prepare_fast(this.weights, sFast)).recall, grade, 15);
          if (grade === Rating.Again) stabilityFast = Math.min(stabilityFast, stability * 0.8);
          let deltaD = -this.weights[6] * (grade - 3);
          if (grade === Rating.Again) deltaD *= r + 0.1;
          const difficulty = 0.01 * this.init_difficulty(Rating.Easy) + 0.99 * (d + (10 - d) * deltaD / 9);
          return {
            stability: clamp(roundTo(stability, 8), sMin2, sMax),
            stabilityFast: clamp(roundTo(stabilityFast, 8), stabilityFastMin, stabilityFastMax),
            difficulty: clamp(roundTo(difficulty, 8), dMin2, dMax2)
          };
        }
      };
      decaySchema2 = defineSchema((value) => {
        if (isFiniteNumber(value) && value >= 0.01 && value <= 0.95) return { value };
        return { issues: [{ message: "Expected finite decay in the range [0.01, 0.95]" }] };
      });
      fsrs7ConfigSchema = defineSchema((value) => {
        if (isObject2(value) && isNumberArray(value.weights) && value.weights.length === FSRS7_DEFAULT_WEIGHTS.length) return { value: { weights: value.weights } };
        return { issues: [{ message: `Expected FSRS7 config with exactly ${FSRS7_DEFAULT_WEIGHTS.length} finite weights` }] };
      });
      FSRS7MemoryStateSchema = defineSchema((value) => {
        if (isObject2(value) && isFiniteNumber(value.stability) && isFiniteNumber(value.stabilityFast) && isFiniteNumber(value.difficulty)) return { value: {
          stability: value.stability,
          stabilityFast: value.stabilityFast,
          difficulty: value.difficulty
        } };
        return { issues: [{ message: "Expected FSRS7 memory state with finite stability, stabilityFast and difficulty" }] };
      });
      FSRS7Model = defineModel({
        name: "fsrs-7",
        schema: {
          config: fsrs7ConfigSchema,
          memoryState: FSRS7MemoryStateSchema
        },
        defaultValue: { memoryState() {
          return {
            stability: 0,
            stabilityFast: 0,
            difficulty: 0
          };
        } },
        create({ config, migrate = true, clip = true, check = true, bypass = false }) {
          if (bypass) return createFSRS7Model(config);
          let weights = migrate ? migrateFSRS7Parameters(config.weights) : config.weights;
          if (clip && Array.isArray(weights)) weights = clipFSRS7Parameters(weights);
          if (check) checkFSRS7Parameters(weights);
          return createFSRS7Model(Object.freeze(fsrs7ConfigSchema.parse({ weights })));
        }
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/index.mjs
  var dist_exports = {};
  __export(dist_exports, {
    AbstractScheduler: () => AbstractScheduler,
    CLAMP_PARAMETERS: () => CLAMP_PARAMETERS,
    COST_ADR_DEFAULT_GOAL_COST_WEIGHT: () => COST_ADR_DEFAULT_GOAL_COST_WEIGHT,
    COST_ADR_DEFAULT_POLICY: () => COST_ADR_DEFAULT_POLICY,
    ConvertStepUnitToMinutes: () => ConvertStepUnitToMinutes,
    DEFAULT_LEECH_THRESHOLD: () => DEFAULT_LEECH_THRESHOLD,
    DEFAULT_MAXIMUM_INTERVAL: () => DEFAULT_MAXIMUM_INTERVAL,
    DefaultScheduler: () => DefaultScheduler,
    FSRS: () => FSRS,
    FSRS5_DEFAULT_DECAY: () => FSRS5_DECAY,
    FSRS6_DEFAULT_DECAY: () => FSRS6_DECAY,
    FSRSMemoryStateSchema: () => FSRSMemoryStateSchema,
    FSRSVersion: () => FSRSVersion,
    FUZZ_RANGES: () => FUZZ_RANGES,
    Grades: () => Grades,
    INIT_S_MAX: () => INIT_S_MAX,
    Rating: () => Rating,
    S_MAX: () => S_MAX,
    S_MIN: () => S_MIN,
    State: () => State,
    StrategyMode: () => StrategyMode,
    TypeConvert: () => TypeConvert,
    W17_W18_Ceiling: () => W17_W18_Ceiling,
    calculateLearningSteps: () => calculateLearningSteps,
    calculateScheduleDay: () => calculateScheduleDay,
    calculateScheduleDays: () => calculateScheduleDays,
    checkParameters: () => checkParameters,
    clamp: () => clamp,
    costAdrConfigSchema: () => costAdrConfigSchema,
    costAdrPolicySchema: () => costAdrPolicySchema,
    createEmptyCard: () => createEmptyCard,
    createSchedulerFuzzingMiddleware: () => createSchedulerFuzzingMiddleware,
    dateChrono: () => dateChrono,
    dateDiffInDays: () => dateDiffInDays2,
    date_diff: () => date_diff,
    date_scheduler: () => date_scheduler,
    defaultGraduatingInterval: () => defaultGraduatingInterval,
    defaultLearningSteps: () => defaultLearningSteps,
    defaultRelearningSteps: () => defaultRelearningSteps,
    default_enable_fuzz: () => default_enable_fuzz,
    default_enable_short_term: () => default_enable_short_term,
    default_maximum_interval: () => default_maximum_interval,
    default_request_retention: () => default_request_retention,
    default_w: () => default_w,
    defineChrono: () => defineChrono,
    defineMiddleware: () => defineMiddleware,
    defineModel: () => defineModel,
    defineScheduler: () => defineScheduler,
    desiredRetentionConfigSchema: () => desiredRetentionConfigSchema,
    desiredRetentionSchema: () => desiredRetentionSchema,
    elapsedDaysSchema: () => elapsedDaysSchema,
    fnv1aMulberry32Rng: () => fnv1aMulberry32Rng,
    formatDate: () => formatDate,
    fsrs: () => fsrs,
    fuzzingCardFieldsSchema: () => fuzzingCardFieldsSchema,
    fuzzingCardInitInputSchema: () => fuzzingCardInitInputSchema,
    fuzzingConfigSchema: () => fuzzingConfigSchema,
    fuzzingRevlogFieldsSchema: () => fuzzingRevlogFieldsSchema,
    generatorParameters: () => generatorParameters,
    getFuzzRange: () => getFuzzRange,
    get_fuzz_range: () => get_fuzz_range,
    gradeSchema: () => gradeSchema,
    learningStepFieldsSchema: () => learningStepFieldsSchema,
    learningStepsConfigSchema: () => learningStepsConfigSchema,
    leechCardFieldsSchema: () => leechCardFieldsSchema,
    leechConfigSchema: () => leechConfigSchema,
    monotonicIntervalConfigSchema: () => monotonicIntervalConfigSchema,
    numericChrono: () => numericChrono,
    ratingSchema: () => ratingSchema,
    roundTo: () => roundTo,
    scheduledDaysFieldsSchema: () => scheduledDaysFieldsSchema,
    scheduledDaysSchema: () => scheduledDaysSchema,
    schedulerCostAdrMiddleware: () => schedulerCostAdrMiddleware,
    schedulerDesiredRetentionMiddleware: () => schedulerDesiredRetentionMiddleware,
    schedulerFuzzingMiddleware: () => schedulerFuzzingMiddleware,
    schedulerLearningStepsMiddleware: () => schedulerLearningStepsMiddleware,
    schedulerLeechMiddleware: () => schedulerLeechMiddleware,
    schedulerMaximumIntervalMiddleware: () => schedulerMaximumIntervalMiddleware,
    schedulerMonotonicIntervalMiddleware: () => schedulerMonotonicIntervalMiddleware,
    schedulerScheduledDaysMiddleware: () => schedulerScheduledDaysMiddleware,
    schedulerStatsMiddleware: () => schedulerStatsMiddleware,
    show_diff_message: () => show_diff_message,
    stateSchema: () => stateSchema,
    statsConfigSchema: () => statsConfigSchema,
    statsFieldsSchema: () => statsFieldsSchema,
    temporalInstantChrono: () => temporalInstantChrono,
    withFuzzing: () => withFuzzing
  });
  function date_scheduler(now4, t, isDay) {
    return new Date(isDay ? TypeConvert.time(now4).getTime() + t * 24 * 60 * 60 * 1e3 : TypeConvert.time(now4).getTime() + t * 60 * 1e3);
  }
  function date_diff(now4, pre, unit) {
    if (!now4 || !pre) throw new FSRSValidationError("Invalid date");
    const diff = TypeConvert.time(now4).getTime() - TypeConvert.time(pre).getTime();
    let r = 0;
    switch (unit) {
      case "days":
        r = Math.floor(diff / 864e5);
        break;
      case "minutes":
        r = Math.floor(diff / 6e4);
    }
    return r;
  }
  function formatDate(dateInput) {
    const date = TypeConvert.time(dateInput);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    return `${year}-${padZero(month)}-${padZero(day)} ${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
  }
  function padZero(num) {
    return num < 10 ? `0${num}` : `${num}`;
  }
  function show_diff_message(due, last_review, unit, timeUnit = TIMEUNITFORMAT) {
    due = TypeConvert.time(due);
    last_review = TypeConvert.time(last_review);
    if (timeUnit.length !== TIMEUNITFORMAT.length) timeUnit = TIMEUNITFORMAT;
    let diff = due.getTime() - last_review.getTime();
    let i = 0;
    diff /= 1e3;
    for (i = 0; i < TIMEUNIT.length; i++) {
      if (diff < TIMEUNIT[i]) break;
      diff /= TIMEUNIT[i];
    }
    return `${Math.floor(diff)}${unit ? timeUnit[i] : ""}`;
  }
  function get_fuzz_range(interval, elapsed_days, maximum_interval) {
    const { minInterval, maxInterval } = getFuzzRange(interval, elapsed_days, maximum_interval);
    return {
      min_ivl: minInterval,
      max_ivl: maxInterval
    };
  }
  function dateDiffInDays2(last, cur) {
    const utc1 = Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate());
    const utc2 = Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth(), cur.getUTCDate());
    return Math.floor((utc2 - utc1) / 864e5);
  }
  function createEmptyCard(now4) {
    return {
      due: now4 ? TypeConvert.time(now4) : /* @__PURE__ */ new Date(),
      stability: 0,
      difficulty: 0,
      scheduled_days: 0,
      reps: 0,
      lapses: 0,
      learning_steps: 0,
      state: State.New,
      last_review: void 0
    };
  }
  function createRuntimeDefaultSchedulerDefinition(model) {
    return defineScheduler({
      model,
      chrono: dateChrono
    }).use(...defaultSchedulerMiddlewares);
  }
  async function getSchedulerPreset(version2) {
    const resolvedVersion = version2 ?? "FSRS-7";
    if (!Object.hasOwn(schedulerPresetLoaders, resolvedVersion)) throw new FSRSValidationError(`Unsupported FSRS version "${version2}"`);
    let preset = schedulerPresetCache.get(resolvedVersion);
    if (!preset) {
      preset = schedulerPresetLoaders[resolvedVersion]().then(({ model, migrateParameters }) => ({
        definition: createRuntimeDefaultSchedulerDefinition(model),
        migrateParameters
      }));
      schedulerPresetCache.set(resolvedVersion, preset);
    }
    return preset;
  }
  async function DefaultScheduler(options = {}) {
    const version2 = options.version ?? "FSRS-7";
    const isFSRS7 = version2 === "FSRS-7";
    const preset = await getSchedulerPreset(version2);
    const { weights, enableShortTerm = true, desiredRetention = 0.9, learningSteps = defaultLearningSteps, relearningSteps = defaultRelearningSteps, allowModelOverride = isFSRS7, enableFuzz = false, maximumInterval = DEFAULT_MAXIMUM_INTERVAL } = options;
    const migratedWeights = preset.migrateParameters(weights ? Array.from(weights) : void 0, relearningSteps.length, enableShortTerm);
    return preset.definition.create({ config: {
      fractionalDays: isFSRS7,
      weights: migratedWeights,
      enableShortTerm,
      numRelearningSteps: relearningSteps.length,
      desiredRetention,
      learningSteps: Array.from(learningSteps),
      relearningSteps: Array.from(relearningSteps),
      graduatingInterval: options.graduatingInterval,
      allowModelOverride,
      enableFuzz,
      maximumInterval,
      clearStatsOnForget: options.clearStatsOnForget
    } });
  }
  var TypeConvert, TIMEUNIT, TIMEUNITFORMAT, Grades, AbstractScheduler, version, default_request_retention, default_maximum_interval, default_enable_fuzz, default_enable_short_term, FSRSVersion, S_MIN, S_MAX, INIT_S_MAX, default_w, W17_W18_Ceiling, CLAMP_PARAMETERS, checkParameters, generatorParameters, StrategyMode, SECONDS_PER_MINUTE2, BasicScheduler, LongTermScheduler, Reschedule, FSRS, fsrs, defaultSchedulerMiddlewares, schedulerPresetLoaders, schedulerPresetCache;
  var init_dist = __esm({
    "../../../../../AppData/Local/kaobiguo-web/src/app/vendor/node_modules/ts-fsrs/dist/index.mjs"() {
      init_inject();
      init_schema_utils_DX7uVwiJ();
      init_schema_D7q2J7dh();
      init_error();
      init_middlewares_DSIyRr_E();
      init_constants_YU7EeO_L();
      init_fsrs_6_Bt0f3F6X();
      init_esm();
      init_date();
      init_numeric();
      init_temporal_instant();
      TypeConvert = class TypeConvert2 {
        /** @deprecated Map legacy card fields to the selected scheduler's card input and deserialize dates explicitly. */
        static card(card) {
          return {
            ...card,
            state: TypeConvert2.state(card.state),
            due: TypeConvert2.time(card.due),
            last_review: card.last_review ? TypeConvert2.time(card.last_review) : void 0
          };
        }
        /** @deprecated Use ratingSchema for numeric values; map string labels explicitly before validation. */
        static rating(value) {
          if (typeof value === "string") {
            const firstLetter = value.charAt(0).toUpperCase();
            const restOfString = value.slice(1).toLowerCase();
            const ret = Rating[`${firstLetter}${restOfString}`];
            if (ret === void 0) throw new FSRSValidationError(`Invalid rating:[${value}]`);
            return ret;
          } else if (typeof value === "number") return value;
          throw new FSRSValidationError(`Invalid rating:[${value}]`);
        }
        /** @deprecated Use stateSchema for numeric values; map string labels explicitly before validation. */
        static state(value) {
          if (typeof value === "string") {
            const firstLetter = value.charAt(0).toUpperCase();
            const restOfString = value.slice(1).toLowerCase();
            const ret = State[`${firstLetter}${restOfString}`];
            if (ret === void 0) throw new FSRSValidationError(`Invalid state:[${value}]`);
            return ret;
          } else if (typeof value === "number") return value;
          throw new FSRSValidationError(`Invalid state:[${value}]`);
        }
        /** @deprecated Use new Date(value) for supported serialized inputs and reject invalid dates before passing them to dateChrono. */
        static time(value) {
          if (value instanceof Date) return value;
          const date = new Date(value);
          if (typeof value === "object" && value !== null && !Number.isNaN(Date.parse(value) || +date)) return date;
          else if (typeof value === "string") {
            const timestamp = Date.parse(value);
            if (!Number.isNaN(timestamp)) return new Date(timestamp);
            else throw new FSRSValidationError(`Invalid date:[${value}]`);
          } else if (typeof value === "number") return new Date(value);
          throw new FSRSValidationError(`Invalid date:[${value}]`);
        }
        /** @deprecated Map review logs to the selected scheduler's revlog input; preserve pre-review timestamps for rollback. */
        static review_log(log) {
          return {
            ...log,
            due: TypeConvert2.time(log.due),
            rating: TypeConvert2.rating(log.rating),
            state: TypeConvert2.state(log.state),
            review: TypeConvert2.time(log.review)
          };
        }
      };
      TIMEUNIT = [
        60,
        60,
        24,
        31,
        12
      ];
      TIMEUNITFORMAT = [
        "second",
        "min",
        "hour",
        "day",
        "month",
        "year"
      ];
      Grades = Object.freeze([
        Rating.Again,
        Rating.Hard,
        Rating.Good,
        Rating.Easy
      ]);
      AbstractScheduler = class {
        last;
        current;
        review_time;
        next = /* @__PURE__ */ new Map();
        model;
        parameters;
        strategies;
        elapsed_days = 0;
        _seed;
        /** @deprecated Use defineScheduler(...).create({ config }). */
        constructor(card, now4, model, parameters, strategies) {
          this.model = model;
          this.parameters = parameters;
          this.last = TypeConvert.card(card);
          this.current = TypeConvert.card(card);
          this.review_time = TypeConvert.time(now4);
          this.strategies = strategies;
          this.init();
        }
        checkGrade(grade) {
          if (!Number.isFinite(grade) || grade < 1 || grade > 4) throw new FSRSValidationError(`Invalid grade "${grade}",expected 1-4`);
        }
        init() {
          const { state, last_review } = this.current;
          let interval = 0;
          if (state !== State.New && last_review) interval = dateDiffInDays2(last_review, this.review_time);
          this.current.last_review = this.review_time;
          this.elapsed_days = interval;
          this.current.reps += 1;
          this._seed = `${this.review_time.getTime()}_${this.current.reps}_${this.current.difficulty * this.current.stability}`;
        }
        /** @deprecated Use scheduler.preview({ card, now }) from the new scheduler API. */
        preview() {
          return {
            [Rating.Again]: this.review(Rating.Again),
            [Rating.Hard]: this.review(Rating.Hard),
            [Rating.Good]: this.review(Rating.Good),
            [Rating.Easy]: this.review(Rating.Easy),
            [Symbol.iterator]: this.previewIterator.bind(this)
          };
        }
        *previewIterator() {
          for (const grade of Grades) yield this.review(grade);
        }
        /** @deprecated Use scheduler.review({ card, now, grade }) from the new scheduler API. */
        review(grade) {
          const { state } = this.last;
          let item;
          this.checkGrade(grade);
          switch (state) {
            case State.New:
              item = this.newState(grade);
              break;
            case State.Learning:
            case State.Relearning:
              item = this.learningState(grade);
              break;
            case State.Review:
              item = this.reviewState(grade);
          }
          return item;
        }
        buildLog(rating) {
          const { last_review, due } = this.last;
          return {
            rating,
            state: this.current.state,
            due: last_review || due,
            stability: this.current.stability,
            difficulty: this.current.difficulty,
            scheduled_days: this.current.scheduled_days,
            learning_steps: this.current.learning_steps,
            review: this.review_time
          };
        }
      };
      version = "6.0.0";
      default_request_retention = 0.9;
      default_maximum_interval = 36500;
      default_enable_fuzz = false;
      default_enable_short_term = true;
      FSRSVersion = `v${version}`;
      S_MIN = FSRS6_MODEL_BOUNDS.sMin;
      S_MAX = FSRS6_MODEL_BOUNDS.sMax;
      INIT_S_MAX = 100;
      default_w = FSRS6_DEFAULT_WEIGHTS;
      W17_W18_Ceiling = 2;
      CLAMP_PARAMETERS = FSRS6ParameterBounds;
      checkParameters = (parameters) => {
        if (parameters.find((param) => !Number.isFinite(param)) !== void 0) throw new FSRSValidationError(`Non-finite or NaN value in parameters ${parameters}`);
        else if (![
          17,
          19,
          21
        ].includes(parameters.length)) throw new FSRSValidationError(`Invalid parameter length: ${parameters.length}. Must be 17, 19 or 21 for FSRSv4, 5 and 6 respectively.`);
        return parameters;
      };
      generatorParameters = (props) => {
        const learning_steps = Array.isArray(props?.learning_steps) ? props.learning_steps : defaultLearningSteps;
        const relearning_steps = Array.isArray(props?.relearning_steps) ? props.relearning_steps : defaultRelearningSteps;
        const enable_short_term = props?.enable_short_term ?? true;
        const w = migrateFSRS6Parameters(props?.w ? Array.from(props.w) : void 0);
        return {
          request_retention: props?.request_retention || 0.9,
          maximum_interval: props?.maximum_interval || 36500,
          w,
          enable_fuzz: props?.enable_fuzz ?? false,
          enable_short_term,
          learning_steps,
          relearning_steps
        };
      };
      StrategyMode = /* @__PURE__ */ (function(StrategyMode2) {
        StrategyMode2["SCHEDULER"] = "Scheduler";
        StrategyMode2["LEARNING_STEPS"] = "LearningSteps";
        return StrategyMode2;
      })({});
      SECONDS_PER_MINUTE2 = 60;
      BasicScheduler = class extends AbstractScheduler {
        learningSteps;
        learningStepsConfig;
        learningStepsResult;
        constructor(card, now4, model, parameters, strategies) {
          super(card, now4, model, parameters, strategies);
          this.learningStepsConfig = {
            learningSteps: parameters.learning_steps,
            relearningSteps: parameters.relearning_steps
          };
          let learningSteps = calculateLearningSteps;
          if (this.strategies) {
            const customStrategy = this.strategies.get("LearningSteps");
            if (customStrategy) learningSteps = customStrategy;
          }
          this.learningSteps = learningSteps;
        }
        getLearningInfo(card, grade) {
          card.learning_steps = card.learning_steps || 0;
          let steps = this.learningStepsResult;
          if (!steps) {
            steps = this.learningSteps(this.learningStepsConfig, card.state, card.learning_steps);
            this.learningStepsResult = steps;
          }
          return {
            scheduled_minutes: Math.round(Math.max(0, steps[grade]?.scheduledMinutes ?? 0) * SECONDS_PER_MINUTE2) / SECONDS_PER_MINUTE2,
            next_steps: Math.max(0, steps[grade]?.nextStep ?? 0)
          };
        }
        /**
        * @description This function applies the learning steps based on the current card's state and grade.
        */
        applyLearningSteps(nextCard, grade, to_state) {
          const { scheduled_minutes, next_steps } = this.getLearningInfo(this.current, grade);
          if (scheduled_minutes > 0 && scheduled_minutes < 1440) {
            nextCard.learning_steps = next_steps;
            nextCard.scheduled_days = 0;
            nextCard.state = to_state;
            nextCard.due = date_scheduler(this.review_time, scheduled_minutes, false);
          } else {
            nextCard.state = State.Review;
            if (scheduled_minutes >= 1440) {
              nextCard.learning_steps = next_steps;
              nextCard.due = date_scheduler(this.review_time, scheduled_minutes, false);
              nextCard.scheduled_days = Math.floor(scheduled_minutes / 1440);
            } else {
              nextCard.learning_steps = 0;
              const interval = this.scheduler_next_interval(nextCard, this.elapsed_days);
              nextCard.scheduled_days = interval;
              nextCard.due = date_scheduler(this.review_time, interval, true);
            }
          }
        }
        newState(grade) {
          const exist = this.next.get(grade);
          if (exist) return exist;
          const next = this.next_ds(this.elapsed_days, grade);
          this.applyLearningSteps(next, grade, State.Learning);
          const item = {
            card: next,
            log: this.buildLog(grade)
          };
          this.next.set(grade, item);
          return item;
        }
        learningState(grade) {
          const exist = this.next.get(grade);
          if (exist) return exist;
          const next = this.next_ds(this.elapsed_days, grade);
          this.applyLearningSteps(next, grade, this.last.state);
          const item = {
            card: next,
            log: this.buildLog(grade)
          };
          this.next.set(grade, item);
          return item;
        }
        reviewState(grade) {
          const exist = this.next.get(grade);
          if (exist) return exist;
          const interval = this.elapsed_days;
          const retrievability = this.model.forgettingCurve(this.current, interval);
          const next_again = this.next_ds(interval, Rating.Again, retrievability);
          const next_hard = this.next_ds(interval, Rating.Hard, retrievability);
          const next_good = this.next_ds(interval, Rating.Good, retrievability);
          const next_easy = this.next_ds(interval, Rating.Easy, retrievability);
          this.next_interval(next_hard, next_good, next_easy, interval);
          this.next_state(next_hard, next_good, next_easy);
          this.applyLearningSteps(next_again, Rating.Again, State.Relearning);
          next_again.lapses += 1;
          const item_again = {
            card: next_again,
            log: this.buildLog(Rating.Again)
          };
          const item_hard = {
            card: next_hard,
            log: super.buildLog(Rating.Hard)
          };
          const item_good = {
            card: next_good,
            log: super.buildLog(Rating.Good)
          };
          const item_easy = {
            card: next_easy,
            log: super.buildLog(Rating.Easy)
          };
          this.next.set(Rating.Again, item_again);
          this.next.set(Rating.Hard, item_hard);
          this.next.set(Rating.Good, item_good);
          this.next.set(Rating.Easy, item_easy);
          return this.next.get(grade);
        }
        /**
        * Review next_ds
        */
        next_ds(t, g, retrievability) {
          const next_state = this.model.step({
            memoryState: this.current,
            elapsedDays: t,
            rating: g,
            retrievability
          });
          const card = TypeConvert.card(this.current);
          card.difficulty = next_state.difficulty;
          card.stability = next_state.stability;
          return card;
        }
        /**
        * Review next_interval
        */
        next_interval(next_hard, next_good, next_easy, interval) {
          const { maximum_interval } = this.parameters;
          const [hard_interval, good_interval, easy_interval] = calculateScheduleDays([
            this.scheduler_next_interval(next_hard, interval),
            this.scheduler_next_interval(next_good, interval),
            this.scheduler_next_interval(next_easy, interval)
          ], maximum_interval);
          next_hard.scheduled_days = hard_interval;
          next_hard.due = date_scheduler(this.review_time, hard_interval, true);
          next_good.scheduled_days = good_interval;
          next_good.due = date_scheduler(this.review_time, good_interval, true);
          next_easy.scheduled_days = easy_interval;
          next_easy.due = date_scheduler(this.review_time, easy_interval, true);
        }
        scheduler_next_interval(card, elapsed_days) {
          const params = this.parameters;
          const base = this.model.nextInterval(card, params.request_retention);
          return withFuzzing(base, elapsed_days, {
            enableFuzz: params.enable_fuzz,
            maximumInterval: params.maximum_interval
          }, this._seed);
        }
        /**
        * Review next_state
        */
        next_state(next_hard, next_good, next_easy) {
          next_hard.state = State.Review;
          next_hard.learning_steps = 0;
          next_good.state = State.Review;
          next_good.learning_steps = 0;
          next_easy.state = State.Review;
          next_easy.learning_steps = 0;
        }
      };
      LongTermScheduler = class extends AbstractScheduler {
        newState(grade) {
          const exist = this.next.get(grade);
          if (exist) return exist;
          this.current.scheduled_days = 0;
          const first_interval = 0;
          const next_again = this.next_ds(first_interval, Rating.Again);
          const next_hard = this.next_ds(first_interval, Rating.Hard);
          const next_good = this.next_ds(first_interval, Rating.Good);
          const next_easy = this.next_ds(first_interval, Rating.Easy);
          this.next_interval(next_again, next_hard, next_good, next_easy, first_interval);
          this.next_state(next_again, next_hard, next_good, next_easy);
          this.update_next(next_again, next_hard, next_good, next_easy);
          return this.next.get(grade);
        }
        next_ds(t, g) {
          const next_state = this.model.step({
            memoryState: {
              difficulty: this.current.difficulty,
              stability: this.current.stability
            },
            elapsedDays: t,
            rating: g
          });
          const card = TypeConvert.card(this.current);
          card.difficulty = next_state.difficulty;
          card.stability = next_state.stability;
          return card;
        }
        /**
        * @see https://github.com/open-spaced-repetition/ts-fsrs/issues/98#issuecomment-2241923194
        */
        learningState(grade) {
          return this.reviewState(grade);
        }
        reviewState(grade) {
          const exist = this.next.get(grade);
          if (exist) return exist;
          const interval = this.elapsed_days;
          const next_again = this.next_ds(interval, Rating.Again);
          const next_hard = this.next_ds(interval, Rating.Hard);
          const next_good = this.next_ds(interval, Rating.Good);
          const next_easy = this.next_ds(interval, Rating.Easy);
          this.next_interval(next_again, next_hard, next_good, next_easy, interval);
          this.next_state(next_again, next_hard, next_good, next_easy);
          next_again.lapses += 1;
          this.update_next(next_again, next_hard, next_good, next_easy);
          return this.next.get(grade);
        }
        /**
        * Review/New next_interval
        */
        next_interval(next_again, next_hard, next_good, next_easy, interval) {
          const { maximum_interval } = this.parameters;
          const [again_interval, hard_interval, good_interval, easy_interval] = calculateScheduleDays([
            this.scheduler_next_interval(next_again, interval),
            this.scheduler_next_interval(next_hard, interval),
            this.scheduler_next_interval(next_good, interval),
            this.scheduler_next_interval(next_easy, interval)
          ], maximum_interval);
          next_again.scheduled_days = again_interval;
          next_again.due = date_scheduler(this.review_time, again_interval, true);
          next_hard.scheduled_days = hard_interval;
          next_hard.due = date_scheduler(this.review_time, hard_interval, true);
          next_good.scheduled_days = good_interval;
          next_good.due = date_scheduler(this.review_time, good_interval, true);
          next_easy.scheduled_days = easy_interval;
          next_easy.due = date_scheduler(this.review_time, easy_interval, true);
        }
        scheduler_next_interval(card, elapsed_days) {
          const params = this.parameters;
          const base = this.model.nextInterval({
            stability: card.stability,
            difficulty: card.difficulty
          }, params.request_retention);
          return withFuzzing(base, elapsed_days, {
            enableFuzz: params.enable_fuzz,
            maximumInterval: params.maximum_interval
          }, this._seed);
        }
        /**
        * Review/New next_state
        */
        next_state(next_again, next_hard, next_good, next_easy) {
          next_again.state = State.Review;
          next_again.learning_steps = 0;
          next_hard.state = State.Review;
          next_hard.learning_steps = 0;
          next_good.state = State.Review;
          next_good.learning_steps = 0;
          next_easy.state = State.Review;
          next_easy.learning_steps = 0;
        }
        update_next(next_again, next_hard, next_good, next_easy) {
          const item_again = {
            card: next_again,
            log: this.buildLog(Rating.Again)
          };
          const item_hard = {
            card: next_hard,
            log: super.buildLog(Rating.Hard)
          };
          const item_good = {
            card: next_good,
            log: super.buildLog(Rating.Good)
          };
          const item_easy = {
            card: next_easy,
            log: super.buildLog(Rating.Easy)
          };
          this.next.set(Rating.Again, item_again);
          this.next.set(Rating.Hard, item_hard);
          this.next.set(Rating.Good, item_good);
          this.next.set(Rating.Easy, item_easy);
        }
      };
      Reschedule = class {
        fsrs;
        /**
        * Creates an instance of the `Reschedule` class.
        * @param fsrs - An instance of the FSRS class used for scheduling.
        */
        constructor(fsrs2) {
          this.fsrs = fsrs2;
        }
        /**
        * Replays a review for a card and determines the next review date based on the given rating.
        * @param card - The card being reviewed.
        * @param reviewed - The date the card was reviewed.
        * @param rating - The grade given to the card during the review.
        * @returns A `RecordLogItem` containing the updated card and review log.
        */
        replay(card, reviewed, rating) {
          return this.fsrs.next(card, reviewed, rating);
        }
        /**
        * Processes a manual review for a card, allowing for custom state, stability, difficulty, and due date.
        * @param card - The card being reviewed.
        * @param state - The state of the card after the review.
        * @param reviewed - The date the card was reviewed.
        * @param stability - (Optional) The stability of the card.
        * @param difficulty - (Optional) The difficulty of the card.
        * @param due - (Optional) The due date for the next review.
        * @returns A `RecordLogItem` containing the updated card and review log.
        * @throws Will throw an error if the state or due date is not provided when required.
        */
        handleManualRating(card, state, reviewed, stability, difficulty, due) {
          if (typeof state === "undefined") throw new FSRSValidationError("reschedule: state is required for manual rating");
          let log;
          let next_card;
          if (state === State.New) {
            log = {
              rating: Rating.Manual,
              state,
              due: due ?? reviewed,
              stability: card.stability,
              difficulty: card.difficulty,
              scheduled_days: card.scheduled_days,
              learning_steps: card.learning_steps,
              review: reviewed
            };
            next_card = createEmptyCard(reviewed);
            next_card.last_review = reviewed;
          } else {
            if (typeof due === "undefined") throw new FSRSValidationError("reschedule: due is required for manual rating");
            const scheduled_days = date_diff(due, reviewed, "days");
            log = {
              rating: Rating.Manual,
              state: card.state,
              due: card.last_review || card.due,
              stability: card.stability,
              difficulty: card.difficulty,
              scheduled_days: card.scheduled_days,
              learning_steps: card.learning_steps,
              review: reviewed
            };
            next_card = {
              ...card,
              state,
              due,
              last_review: reviewed,
              stability: stability || card.stability,
              difficulty: difficulty || card.difficulty,
              scheduled_days,
              reps: card.reps + 1
            };
          }
          return {
            card: next_card,
            log
          };
        }
        /**
        * Reschedules a card based on its review history.
        *
        * @param current_card - The card to be rescheduled.
        * @param reviews - An array of review history objects.
        * @returns An array of record log items representing the rescheduling process.
        */
        reschedule(current_card, reviews) {
          const collections = [];
          let cur_card = createEmptyCard(current_card.due);
          for (const review of reviews) {
            let item;
            review.review = TypeConvert.time(review.review);
            if (review.rating === Rating.Manual) item = this.handleManualRating(cur_card, review.state, review.review, review.stability, review.difficulty, review.due ? TypeConvert.time(review.due) : void 0);
            else item = this.replay(cur_card, review.review, review.rating);
            collections.push(item);
            cur_card = item.card;
          }
          return collections;
        }
        calculateManualRecord(current_card, now4, record_log_item, update_memory) {
          if (!record_log_item) return null;
          const { card: reschedule_card } = record_log_item;
          const cur_card = TypeConvert.card(current_card);
          if (cur_card.due.getTime() === reschedule_card.due.getTime()) return null;
          cur_card.scheduled_days = date_diff(reschedule_card.due, cur_card.due, "days");
          return this.handleManualRating(cur_card, reschedule_card.state, TypeConvert.time(now4), update_memory ? reschedule_card.stability : void 0, update_memory ? reschedule_card.difficulty : void 0, reschedule_card.due);
        }
      };
      FSRS = class {
        strategyHandler = /* @__PURE__ */ new Map();
        Scheduler;
        #parameters;
        #model;
        /** @deprecated Use DefaultScheduler(options) or defineScheduler(...).create({ config }). */
        constructor(parameters = {}) {
          this.parameters = parameters;
        }
        /** @deprecated Use the model property of a scheduler created with DefaultScheduler or defineScheduler. */
        get model() {
          return this.#model;
        }
        /** @deprecated Use scheduler.config on a scheduler created with DefaultScheduler or defineScheduler. */
        get parameters() {
          return this.#parameters;
        }
        /** @deprecated Create a new scheduler with the updated config; scheduler.config is readonly. */
        set parameters(parameters) {
          const normalized = this.prepare_parameters(parameters);
          this.#parameters = new Proxy(normalized, this.params_handler_proxy());
          this.rebuildModel();
          this.Scheduler = normalized.enable_short_term ? BasicScheduler : LongTermScheduler;
        }
        prepare_parameters = (parameters) => {
          const generated = generatorParameters(parameters);
          generated.w = clipFSRS6Parameters(Array.from(generated.w), generated.relearning_steps.length, generated.enable_short_term);
          return generated;
        };
        rebuildModel() {
          this.#model = FSRS6Model.create({
            config: {
              weights: this.#parameters.w,
              enableShortTerm: this.#parameters.enable_short_term,
              numRelearningSteps: this.#parameters.relearning_steps.length
            },
            bypass: true
          });
        }
        params_handler_proxy() {
          const _this = this;
          return { set: (target, prop, value) => {
            if (prop === "enable_short_term") _this.Scheduler = value === true ? BasicScheduler : LongTermScheduler;
            else if (prop === "w") value = clipFSRS6Parameters(migrateFSRS6Parameters(value), target.relearning_steps.length, target.enable_short_term);
            Reflect.set(target, prop, value);
            if (prop === "enable_short_term" || prop === "w") _this.rebuildModel();
            return true;
          } };
        }
        /** @deprecated Compose policies with defineScheduler(...).use(defineMiddleware(...)). */
        useStrategy(mode, handler2) {
          this.strategyHandler.set(mode, handler2);
          return this;
        }
        /** @deprecated Create a new scheduler definition with only the required middleware. */
        clearStrategy(mode) {
          if (mode) this.strategyHandler.delete(mode);
          else this.strategyHandler.clear();
          return this;
        }
        getScheduler(card, now4) {
          return new (this.strategyHandler.get("Scheduler") || this.Scheduler)(card, now4, this.#model, this.#parameters, this.strategyHandler);
        }
        /**
        * Display the collection of cards and logs for the four scenarios after scheduling the card at the current time.
        * @param card Card to be processed
        * @param now Current time or scheduled time
        * @example
        * ```typescript
        * const card: Card = createEmptyCard(new Date());
        * const f = fsrs();
        * const recordLog = f.repeat(card, new Date());
        * ```
        * @deprecated Use scheduler.preview({ card, now }) with the new card shape.
        */
        repeat(card, now4) {
          return this.getScheduler(card, now4).preview();
        }
        /**
        * Display the collection of cards and logs for the card scheduled at the current time, after applying a specific grade rating.
        * @param card Card to be processed
        * @param now Current time or scheduled time
        * @param grade Rating of the review (Again, Hard, Good, Easy)
        * @example
        * ```typescript
        * const card: Card = createEmptyCard(new Date());
        * const f = fsrs();
        * const recordLogItem = f.next(card, new Date(), Rating.Again);
        * ```
        * @deprecated Use scheduler.review({ card, now, grade }) with the new card shape.
        */
        next(card, now4, grade) {
          const instance = this.getScheduler(card, now4);
          const g = TypeConvert.rating(grade);
          if (g === Rating.Manual) throw new FSRSValidationError("Cannot review a manual rating");
          return instance.review(g);
        }
        /**
        * Get the retrievability of the card
        * @param card  Card to be processed
        * @param now  Current time or scheduled time
        * @returns  The retrievability of the card
        * @deprecated Use scheduler.model.forgettingCurve(memoryState, elapsedDays). Return 0 for New cards and clamp elapsedDays to at least zero; preserve floored elapsed 24-hour days for legacy parity rather than assuming calendar-day chronology is equivalent.
        */
        retrievability(card, now4) {
          const processedCard = TypeConvert.card(card);
          now4 = now4 ? TypeConvert.time(now4) : /* @__PURE__ */ new Date();
          const t = processedCard.state !== State.New ? Math.max(date_diff(now4, processedCard.last_review, "days"), 0) : 0;
          return processedCard.state !== State.New ? this.#model.forgettingCurve(processedCard, t) : 0;
        }
        /**
        *
        * @param card Card to be processed
        * @param log last review log
        * @example
        * ```typescript
        * const now = new Date();
        * const f = fsrs();
        * const emptyCard = createEmptyCard(now);
        * const repeat = f.repeat(emptyCard, now);
        * const { card, log } = repeat[Rating.Hard];
        * const rollbackCard = f.rollback(card, log);
        * ```
        * @deprecated Use scheduler.rollback({ card, revlog }) with matching new-format records.
        */
        rollback(card, log) {
          const processedCard = TypeConvert.card(card);
          const processedLog = TypeConvert.review_log(log);
          if (processedLog.rating === Rating.Manual) throw new FSRSValidationError("Cannot rollback a manual rating");
          let last_due;
          let last_review;
          let last_lapses;
          switch (processedLog.state) {
            case State.New:
              last_due = processedLog.due;
              last_review = void 0;
              last_lapses = 0;
              break;
            case State.Learning:
            case State.Relearning:
            case State.Review:
              last_due = processedLog.review;
              last_review = processedLog.due;
              last_lapses = processedCard.lapses - (processedLog.rating === Rating.Again && processedLog.state === State.Review ? 1 : 0);
          }
          return {
            ...processedCard,
            due: last_due,
            stability: processedLog.stability,
            difficulty: processedLog.difficulty,
            scheduled_days: processedLog.scheduled_days,
            reps: Math.max(0, processedCard.reps - 1),
            lapses: Math.max(0, last_lapses),
            learning_steps: processedLog.learning_steps,
            state: processedLog.state,
            last_review
          };
        }
        /**
        *
        * @param card Card to be processed
        * @param now Current time or scheduled time
        * @param reset_count Should the review count information(reps,lapses) be reset. (Optional)
        * @example
        * ```typescript
        * const now = new Date();
        * const f = fsrs();
        * const emptyCard = createEmptyCard(now);
        * const scheduling_cards = f.repeat(emptyCard, now);
        * const { card, log } = scheduling_cards[Rating.Hard];
        * const forgetCard = f.forget(card, new Date(), true);
        * ```
        * @deprecated Use scheduler.forget({ card, now }); configure clearStatsOnForget explicitly to preserve the desired counter behavior.
        */
        forget(card, now4, reset_count = false) {
          const processedCard = TypeConvert.card(card);
          now4 = TypeConvert.time(now4);
          const scheduled_days = processedCard.state === State.New ? 0 : date_diff(now4, processedCard.due, "days");
          const forget_log = {
            rating: Rating.Manual,
            state: processedCard.state,
            due: processedCard.due,
            stability: processedCard.stability,
            difficulty: processedCard.difficulty,
            scheduled_days,
            learning_steps: processedCard.learning_steps,
            review: now4
          };
          return {
            card: {
              ...processedCard,
              due: now4,
              stability: 0,
              difficulty: 0,
              scheduled_days: 0,
              reps: reset_count ? 0 : processedCard.reps,
              lapses: reset_count ? 0 : processedCard.lapses,
              learning_steps: 0,
              state: State.New,
              last_review: processedCard.last_review
            },
            log: forget_log
          };
        }
        /**
        * Reschedules the current card and returns the rescheduled collections and reschedule item.
        *
        * @param {CardInput | Card} current_card - The current card to be rescheduled.
        * @param {Array<FSRSHistory>} reviews - The array of FSRSHistory objects representing the reviews.
        * @param {Partial<RescheduleOptions>} options - The optional reschedule options.
        * @returns {IReschedule} - The rescheduled collections and reschedule item.
        *
        * @example
        * ```typescript
        * const f = fsrs()
        * const grades: Grade[] = [Rating.Good, Rating.Good, Rating.Good, Rating.Good]
        * const reviews_at = [
        *   new Date(2024, 8, 13),
        *   new Date(2024, 8, 13),
        *   new Date(2024, 8, 17),
        *   new Date(2024, 8, 28),
        * ]
        *
        * const reviews: FSRSHistory[] = []
        * for (let i = 0; i < grades.length; i++) {
        *   reviews.push({
        *     rating: grades[i],
        *     review: reviews_at[i],
        *   })
        * }
        *
        * const results_short = scheduler.reschedule(
        *   createEmptyCard(),
        *   reviews,
        *   {
        *     skipManual: false,
        *   }
        * )
        * console.log(results_short)
        * ```
        * @deprecated Use Reschedule from ts-fsrs/reschedule; convert history to rating/reviewTime records.
        */
        reschedule(current_card, reviews = [], options = {}) {
          const { reviewsOrderBy, skipManual = true, now: now4 = /* @__PURE__ */ new Date(), update_memory_state: updateMemoryState = false } = options;
          if (reviewsOrderBy && typeof reviewsOrderBy === "function") reviews.sort(reviewsOrderBy);
          if (skipManual) reviews = reviews.filter((review) => review.rating !== Rating.Manual);
          const rescheduleSvc = new Reschedule(this);
          const collections = rescheduleSvc.reschedule(options.first_card || createEmptyCard(), reviews);
          const len = collections.length;
          const cur_card = TypeConvert.card(current_card);
          return {
            collections,
            reschedule_item: rescheduleSvc.calculateManualRecord(cur_card, now4, len ? collections[len - 1] : void 0, updateMemoryState) ?? null
          };
        }
      };
      fsrs = (params) => {
        return new FSRS(params || {});
      };
      defaultSchedulerMiddlewares = [
        schedulerDesiredRetentionMiddleware,
        schedulerFuzzingMiddleware,
        schedulerStatsMiddleware,
        schedulerScheduledDaysMiddleware,
        schedulerLearningStepsMiddleware,
        schedulerMaximumIntervalMiddleware,
        schedulerMonotonicIntervalMiddleware
      ];
      schedulerPresetLoaders = {
        "FSRS-3": async () => {
          const { FSRS3Model: FSRS3Model2, migrateFSRS3Parameters: migrateFSRS3Parameters2 } = await Promise.resolve().then(() => (init_fsrs_3(), fsrs_3_exports));
          return {
            model: FSRS3Model2,
            migrateParameters: migrateFSRS3Parameters2
          };
        },
        "FSRS-4": async () => {
          const { FSRS4Model: FSRS4Model2, migrateFSRS4Parameters: migrateFSRS4Parameters2 } = await Promise.resolve().then(() => (init_fsrs_4(), fsrs_4_exports));
          return {
            model: FSRS4Model2,
            migrateParameters: migrateFSRS4Parameters2
          };
        },
        "FSRS-4.5": async () => {
          const { FSRS4Dot5Model: FSRS4Dot5Model2, migrateFSRS4Dot5Parameters: migrateFSRS4Dot5Parameters2 } = await Promise.resolve().then(() => (init_fsrs_4dot5(), fsrs_4dot5_exports));
          return {
            model: FSRS4Dot5Model2,
            migrateParameters: migrateFSRS4Dot5Parameters2
          };
        },
        "FSRS-5": async () => {
          const { FSRS5Model: FSRS5Model2, migrateFSRS5Parameters: migrateFSRS5Parameters2 } = await Promise.resolve().then(() => (init_fsrs_5(), fsrs_5_exports));
          return {
            model: FSRS5Model2,
            migrateParameters: migrateFSRS5Parameters2
          };
        },
        "FSRS-6": async () => {
          const { FSRS6Model: FSRS6Model2, migrateFSRS6Parameters: migrateFSRS6Parameters2 } = await Promise.resolve().then(() => (init_fsrs_6(), fsrs_6_exports));
          return {
            model: FSRS6Model2,
            migrateParameters: migrateFSRS6Parameters2
          };
        },
        "FSRS-7": async () => {
          const { FSRS7Model: FSRS7Model2, migrateFSRS7Parameters: migrateFSRS7Parameters2 } = await Promise.resolve().then(() => (init_fsrs_7(), fsrs_7_exports));
          return {
            model: FSRS7Model2,
            migrateParameters: migrateFSRS7Parameters2
          };
        }
      };
      schedulerPresetCache = /* @__PURE__ */ new Map();
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/store.js
  var require_store = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/store.js"(exports, module) {
      init_inject();
      var fs = require_fs();
      var path = require_path_browserify();
      var url = require_url();
      function todayISO() {
        const d = /* @__PURE__ */ new Date();
        return toISO(d);
      }
      function toISO(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
      }
      function dateISO(d) {
        return toISO(d instanceof Date ? d : new Date(d));
      }
      function addDays(iso, n) {
        const [y, m, d] = iso.split("-").map(Number);
        const dt = new Date(y, m - 1, d + n);
        return toISO(dt);
      }
      function daysBetween(fromISO, toISO2) {
        const a = /* @__PURE__ */ new Date(fromISO + "T00:00:00");
        const b = /* @__PURE__ */ new Date(toISO2 + "T00:00:00");
        return Math.round((b - a) / 864e5);
      }
      function defaultRecords() {
        return {
          schema_version: "1.0",
          updated_at: null,
          profile_id: "local-default",
          answers: {},
          // 官方真題 questionId → {attempts:[{t,pick,ok,cause}],last_ok,streak}
          variant_answers: {},
          // AI 變體題 questionId → 獨立作答紀錄，不進真題能力分
          variant_accuracy: { attempts: 0, correct: 0, total_difficulty: 0, avg_difficulty: null },
          srs: {},
          // questionId → {state,due,interval,ease,lapses,consec_ok}
          sessions: [],
          // 一般練習工作階段
          mock_exams: [],
          // 模擬考成績：{id,total,by_subject,wrong_kps,at,subjects}
          ability: null,
          plan: { exam_date: "2027-03-06", daily_minutes: 90, started: todayISO(), done_days: [] },
          settings: {
            theme: "light",
            cram_mode: false,
            allow_variants: false,
            // 預設不把 AI 變體題抽進模擬考
            allow_interleave: true,
            // 一般練習預設交錯（跨科／跨知識點混排，避免連續同 KP）；模擬考仍分科配題
            scheduler: "fsrs",
            // fsrs | simplified（載入失敗會由 initScheduler 改寫並揭露）
            fsrs_w: null
            // FSRS 21 參數預設值；成功載入後填入 records.settings，未來可調
          },
          custom_questions: [],
          // 虛擬題庫：{id,source,state,stem,options,answer,explanation,kp[],created_at}
          kp_mastery: {},
          // kpId → {status: unknown|understood|unfamiliar, covered}
          verifications: []
          // 驗證模式紀錄
        };
      }
      var Store = class {
        constructor(rootDir) {
          this.rootDir = rootDir;
          this.recordDir = import_process.default.env.TLE_RECORD_DIR || path.join(rootDir, "紀錄");
          this.recordFile = path.join(this.recordDir, "records.json");
          this.data = defaultRecords();
          this.load();
          this.fsrs = null;
          this.fsrsMod = null;
          this.schedulerEngine = "pending";
          this.schedulerNote = "排程引擎載入中";
        }
        // ---------- FSRS 引擎載入（離線 vendor，不可連 CDN） ----------
        // 成功：內層間隔交給 ts-fsrs；失敗：明確降為 simplified 並保留錯誤原因，供 /api/scheduler/status 與「關於」揭露。
        async initScheduler() {
          const fsrsEntry = path.join(this.rootDir, "app", "vendor", "node_modules", "ts-fsrs", "dist", "index.mjs");
          try {
            if (!fs.existsSync(fsrsEntry)) throw new Error("找不到 vendor 檔案：app/vendor/node_modules/ts-fsrs/dist/index.mjs");
            const mod = await Promise.resolve((init_dist(), __toCommonJS(dist_exports)));
            this.fsrsMod = mod;
            const w = Array.isArray(this.data.settings.fsrs_w) ? this.data.settings.fsrs_w : mod.default_w;
            this.fsrs = new mod.FSRS({ w });
            this.data.settings.scheduler = "fsrs";
            if (!Array.isArray(this.data.settings.fsrs_w)) this.data.settings.fsrs_w = Array.from(mod.default_w);
            this.schedulerEngine = "fsrs";
            this.schedulerNote = null;
            this.save();
          } catch (e) {
            this.fsrs = null;
            this.data.settings.scheduler = "simplified";
            this.schedulerEngine = "simplified";
            this.schedulerNote = "ts-fsrs 載入失敗，改用內建簡化排程：" + (e && e.message ? e.message : String(e));
            console.error("[store] " + this.schedulerNote);
            this.save();
          }
        }
        schedulerStatus() {
          return {
            engine: this.schedulerEngine,
            vendor: "ts-fsrs@6.0.0",
            license: "MIT",
            w_length: Array.isArray(this.data.settings.fsrs_w) ? this.data.settings.fsrs_w.length : 0,
            note: this.schedulerNote,
            graduated_rule: "外層規則：連續答對 3 次且 lapses ≤ 1 才標 graduated，移出一般複習佇列（模擬考仍可抽到）",
            degrade_is_explicit: true
          };
        }
        // ---------- 持久化 ----------
        load() {
          try {
            if (fs.existsSync(this.recordFile)) {
              const raw = fs.readFileSync(this.recordFile, "utf8");
              const parsed = JSON.parse(raw);
              this.data = Object.assign(defaultRecords(), parsed);
              this.data.plan = Object.assign(defaultRecords().plan, parsed.plan || {});
              this.data.settings = Object.assign(defaultRecords().settings, parsed.settings || {});
              this.data.variant_answers = Object.assign({}, parsed.variant_answers || {});
              this.data.variant_accuracy = Object.assign(defaultRecords().variant_accuracy, parsed.variant_accuracy || {});
            } else {
              this.save();
            }
          } catch (e) {
            console.error("[store] records.json 讀取失敗，改用空白骨架：" + e.message);
            this.data = defaultRecords();
            this.save();
          }
        }
        save() {
          if (!fs.existsSync(this.recordDir)) fs.mkdirSync(this.recordDir, { recursive: true });
          this.data.updated_at = (/* @__PURE__ */ new Date()).toISOString();
          const tmp = path.join(this.recordDir, ".records.tmp");
          fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), "utf8");
          fs.renameSync(tmp, this.recordFile);
        }
        // 匯入進度後重新從磁碟讀取（load 內含預設骨架合併，舊欄位缺漏也安全）
        reload() {
          this.load();
        }
        get() {
          return this.data;
        }
        // ---------- 作答與 SRS ----------
        // meta：{subject, difficulty}；回傳更新後的 srs 狀態
        recordAnswer(questionId, pick, ok, cause, meta = {}) {
          const a = this.data.answers[questionId] || { attempts: [], last_ok: false, streak: 0 };
          a.attempts.push({
            t: (/* @__PURE__ */ new Date()).toISOString(),
            pick,
            ok,
            cause: ok ? null : cause || null
          });
          a.last_ok = ok;
          a.streak = ok ? (a.streak || 0) + 1 : 0;
          this.data.answers[questionId] = a;
          const srs = this.updateSRS(questionId, ok);
          this.save();
          return { answers: a, srs };
        }
        // v0.6：錯因改為答錯後選填補記；只更新既有嘗試紀錄的 cause 欄位，不新增嘗試筆、不重跑排程。
        annotateWrongCause(questionId, cause) {
          const a = this.data.answers[questionId];
          if (!a || !Array.isArray(a.attempts) || a.attempts.length === 0) return null;
          const last = a.attempts[a.attempts.length - 1];
          if (last.ok) return null;
          last.cause = cause || null;
          this.save();
          return last;
        }
        // AI 變體題獨立作答：只寫 variant_answers 與 variant_accuracy，不寫真題 answers/srs，因此不影響真題正確率、能力分與模擬考。
        recordVariantAnswer(questionId, pick, ok, difficulty = 2, meta = {}) {
          const a = this.data.variant_answers[questionId] || { attempts: [], last_ok: false, streak: 0 };
          a.attempts.push({
            t: (/* @__PURE__ */ new Date()).toISOString(),
            pick,
            ok,
            subject: meta.subject || null,
            knowledge_tag: meta.knowledge_tag || null
          });
          a.last_ok = ok;
          a.streak = ok ? (a.streak || 0) + 1 : 0;
          this.data.variant_answers[questionId] = a;
          const acc = this.data.variant_accuracy;
          acc.attempts += 1;
          if (ok) acc.correct += 1;
          const numericDifficulty = Number(difficulty);
          if (Number.isFinite(numericDifficulty) && numericDifficulty > 0) acc.total_difficulty += numericDifficulty;
          acc.avg_difficulty = acc.attempts > 0 ? Math.round(acc.total_difficulty / acc.attempts * 10) / 10 : null;
          acc.accuracy = acc.attempts > 0 ? Math.round(acc.correct / acc.attempts * 1e3) / 10 : null;
          this.save();
          return { answers: a, accuracy: acc };
        }
        updateSRS(questionId, ok) {
          let s = this.data.srs[questionId] || {
            state: "learning",
            due: todayISO(),
            interval: 1,
            ease: 2.5,
            lapses: 0,
            consec_ok: 0,
            fsrs: null
          };
          if (s.state === "graduated" && ok) {
            s.consec_ok = (s.consec_ok || 0) + 1;
            s.due = null;
            this.data.srs[questionId] = s;
            return s;
          }
          if (s.state === "graduated") s.state = "learning";
          if (this.fsrs && this.fsrsMod) {
            try {
              return this.updateSRS_FSRS(questionId, s, ok);
            } catch (e) {
              this.schedulerEngine = "simplified";
              this.schedulerNote = "本次排程例外，暫用簡化排程：" + (e && e.message ? e.message : String(e));
            }
          }
          return this.updateSRS_Simplified(questionId, s, ok);
        }
        // 內層：ts-fsrs 決定 stability/difficulty/下次 due；外層只負責 consec_ok/lapses 與 graduated 判定
        updateSRS_FSRS(questionId, s, ok) {
          const M = this.fsrsMod;
          let card;
          if (s.fsrs && Number.isFinite(s.fsrs.state)) {
            card = {
              state: s.fsrs.state,
              due: s.fsrs.due ? new Date(s.fsrs.due) : /* @__PURE__ */ new Date(),
              last_review: s.fsrs.last_review ? new Date(s.fsrs.last_review) : void 0,
              stability: s.fsrs.stability || 0,
              difficulty: s.fsrs.difficulty || 0,
              scheduled_days: s.fsrs.scheduled_days || 0,
              reps: s.fsrs.reps || 0,
              lapses: s.lapses || 0,
              learning_steps: s.fsrs.learning_steps || 0
            };
          } else {
            card = M.createEmptyCard(/* @__PURE__ */ new Date());
          }
          const grade = ok ? M.Rating.Good : M.Rating.Again;
          const result = this.fsrs.next(card, /* @__PURE__ */ new Date(), grade);
          const nc = result.card;
          s.lapses = nc.lapses || s.lapses || 0;
          if (!ok) s.lapses = Math.max(1, s.lapses);
          s.interval = nc.scheduled_days || 0;
          s.ease = nc.difficulty || s.ease || 2.5;
          s.fsrs = {
            state: nc.state,
            due: nc.due.toISOString(),
            last_review: (nc.last_review || /* @__PURE__ */ new Date()).toISOString(),
            stability: nc.stability || 0,
            difficulty: nc.difficulty || 0,
            scheduled_days: nc.scheduled_days || 0,
            reps: nc.reps || 0,
            learning_steps: nc.learning_steps || 0
          };
          if (!ok) {
            s.consec_ok = 0;
            s.state = nc.state === M.State.Review ? "review" : "learning";
            s.due = dateISO(nc.due);
          } else {
            s.consec_ok = (s.consec_ok || 0) + 1;
            s.state = nc.state === M.State.Review ? "review" : "learning";
            s.due = dateISO(nc.due);
            if (s.consec_ok >= 3 && s.lapses <= 1) {
              s.state = "graduated";
              s.due = null;
            }
          }
          this.data.srs[questionId] = s;
          return s;
        }
        // 備援：FSRS 不可用時的簡化排程（保留舊欄位語意，供相容性與除錯）
        updateSRS_Simplified(questionId, s, ok) {
          const prev = s.state;
          if (!ok) {
            if (prev === "review") {
              s.interval = 1;
              s.ease = Math.max((s.ease || 2.5) - 0.2, 1.3);
              s.lapses = (s.lapses || 0) + 1;
            } else {
              s.state = "learning";
              s.interval = 1;
              s.lapses = (s.lapses || 0) + 1;
            }
            s.consec_ok = 0;
            s.due = addDays(todayISO(), 1);
          } else if (s.state === "learning") {
            s.consec_ok = (s.consec_ok || 0) + 1;
            if (s.consec_ok >= 2 && (s.lapses || 0) <= 1) {
              s.state = "review";
              s.interval = 3;
              s.due = addDays(todayISO(), 3);
            } else s.due = addDays(todayISO(), 1);
          } else {
            s.consec_ok = (s.consec_ok || 0) + 1;
            s.interval = Math.min(Math.round((s.interval || 3) * s.ease), 60);
            s.ease = Math.min((s.ease || 2.5) + 0.1, 3);
            s.due = addDays(todayISO(), s.interval);
            if (s.consec_ok >= 3 && s.lapses <= 1) {
              s.state = "graduated";
              s.due = null;
            }
          }
          this.data.srs[questionId] = s;
          return s;
        }
        // 「當日重考」手動覆蓋：把 due 拉回今天，不刪除歷史紀錄
        redueToday(questionId) {
          const s = this.data.srs[questionId];
          if (!s) return null;
          s.due = todayISO();
          if (s.state === "graduated") s.state = "review";
          if (s.fsrs) s.fsrs.due = (/* @__PURE__ */ new Date()).toISOString();
          this.save();
          return s;
        }
        // 今日待複習：learning/review 且 due <= 今天；graduated 不排入
        dueToday(questionSubject) {
          const today = todayISO();
          const out = [];
          for (const [id, s] of Object.entries(this.data.srs)) {
            if (s.state === "graduated" || !s.due) continue;
            if (s.due <= today) {
              out.push({ questionId: id, state: s.state, due: s.due, lapses: s.lapses, consec_ok: s.consec_ok });
            }
          }
          return out;
        }
        // ---------- 模擬考 ----------
        addMock(entry) {
          entry.id = "mock-" + Date.now();
          entry.at = (/* @__PURE__ */ new Date()).toISOString();
          this.data.mock_exams.push(entry);
          this.save();
          return entry;
        }
        // ---------- 虛擬題庫 ----------
        addCustomQuestion(q) {
          const id = "cq_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
          const state = q.source === "ai_generated" ? "pending_review" : q.state || "pending_review";
          const rec = {
            id,
            source: q.source || "manual",
            state,
            stem: q.stem,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation || "",
            kp: q.kp || [],
            created_at: (/* @__PURE__ */ new Date()).toISOString(),
            reviewed_at: null,
            reviewer: null
          };
          this.data.custom_questions.push(rec);
          this.save();
          return rec;
        }
        setCustomState(id, state) {
          const rec = this.data.custom_questions.find((x) => x.id === id);
          if (!rec) return null;
          rec.state = state;
          rec.reviewed_at = (/* @__PURE__ */ new Date()).toISOString();
          this.save();
          return rec;
        }
        // ---------- 知識點標記 ----------
        markKp(kpId, status) {
          const cur = this.data.kp_mastery[kpId] || { status: "unknown", covered: false };
          cur.status = status;
          this.data.kp_mastery[kpId] = cur;
          this.save();
          return cur;
        }
        // ---------- 使用者設定（含「允許 AI 變體題進模擬考」開關，預設關閉） ----------
        setSetting(key, value) {
          this.data.settings[key] = value;
          this.save();
          return this.data.settings;
        }
        // ---------- 學習計畫 ----------
        setPlanConfig(dailyMinutes) {
          this.data.plan.daily_minutes = Math.max(10, Math.min(480, Number(dailyMinutes) || 90));
          this.save();
          return this.data.plan;
        }
        bumpQueueDone(bucket, n) {
          const today = todayISO();
          let day = this.data.plan.done_days.find((x) => x.date === today);
          if (!day) {
            day = { date: today, counts: { new: 0, review: 0, wrong: 0 } };
            this.data.plan.done_days.push(day);
          }
          day.counts[bucket] = (day.counts[bucket] || 0) + n;
          this.save();
          return day;
        }
        // ---------- 驗證模式紀錄 ----------
        addVerification(v) {
          v.id = "ver-" + Date.now().toString(36);
          v.created_at = (/* @__PURE__ */ new Date()).toISOString();
          this.data.verifications.push(v);
          this.save();
          return v;
        }
        fixVerificationItem(verId, itemIndex) {
          const v = this.data.verifications.find((x) => x.id === verId);
          if (!v || !v.items[itemIndex]) return null;
          v.items[itemIndex].fixed = true;
          this.save();
          return v;
        }
      };
      function buildIndex(content) {
        const idx = {};
        for (const q of content.questions || []) idx[q.id] = q;
        for (const cq of content._customApproved || []) idx[cq.id] = cq;
        return idx;
      }
      function answerRows(records, idx) {
        const rows = [];
        for (const [qid, a] of Object.entries(records.answers || {})) {
          const meta = idx[qid] || {};
          if (meta.state === "needs_human_review") continue;
          for (const att of a.attempts || []) {
            rows.push({ qid, subject: meta.subject, difficulty: meta.difficulty || 2, ok: att.ok, t: att.t, cause: att.cause });
          }
        }
        rows.sort((a, b) => (a.t || "").localeCompare(b.t || ""));
        return rows;
      }
      function gateThreshold(config, key) {
        const raw = config?.gates?.[key];
        if (raw === void 0 || raw === null) {
          return { key, missing: true, value: "MISSING", numeric: null };
        }
        return { key, missing: false, value: raw, numeric: Number(raw) };
      }
      function officialPassCheck(scoring, subjectScores, options = {}) {
        const rule = scoring.official_pass || {};
        const subjectEntries = Object.entries(scoring.subjects || {});
        const inputs = {};
        const missing = [];
        for (const [sid, meta] of subjectEntries) {
          const raw = subjectScores ? subjectScores[sid] : void 0;
          if (raw === void 0 || raw === null || Number.isNaN(Number(raw))) {
            inputs[sid] = null;
            missing.push(meta.name);
          } else {
            inputs[sid] = round1(Number(raw));
          }
        }
        const averageMin = Number(rule.average_min);
        const englishMin = Number(rule.english_min);
        const englishSid = rule.english_subject || "english";
        const ruleMissing = !scoring.official_pass || Number.isNaN(averageMin) || Number.isNaN(englishMin);
        const allPresent = missing.length === 0;
        const sumScore = Object.values(inputs).filter(Number.isFinite).reduce((s, v) => s + v, 0);
        const average = allPresent ? round1(sumScore / subjectEntries.length) : null;
        const englishScore = inputs[englishSid];
        const zeroSubjects = Object.entries(inputs).filter(([, v]) => v === 0).map(([sid]) => (scoring.subjects[sid] || {}).name || sid);
        const reasons = [];
        if (ruleMissing) {
          reasons.push("official_pass 設定缺少 average_min／english_min；官方規則無法判定，顯示 MISSING。");
        } else if (!allPresent) {
          reasons.push(`尚缺完整四科成績：${missing.join("、")}；無法判定官方及格，請先完成四科模擬考。`);
        } else {
          if (Number.isFinite(average) && average < averageMin) {
            reasons.push(`平均 ${average} 未達 ${averageMin}`);
          }
          if (englishScore === null) {
            reasons.push("英語缺考／無成績，不予及格");
          } else if (Number.isFinite(englishScore) && englishScore < englishMin) {
            reasons.push(`英語 ${englishScore} 未達 ${englishMin}`);
          }
          zeroSubjects.forEach((name) => reasons.push(`${name} 0 分（視同缺考），不予及格`));
        }
        const passed = !ruleMissing && allPresent && reasons.length === 0;
        return {
          rule_name: rule.rule_name || "官方考試及格規則",
          status: ruleMissing ? "missing_rule" : !allPresent ? "insufficient_data" : passed ? "pass" : "fail",
          eligible: !ruleMissing && allPresent,
          passed,
          source: options.source || "latest_mock",
          mock_id: options.mock_id || null,
          rule: {
            average_mode: rule.average_mode || "unweighted_mean",
            average_min: averageMin,
            english_subject: englishSid,
            english_min: englishMin,
            zero_failing: !!rule.zero_failing,
            rule_text: rule.rule_text || "四科簡單平均 ≥60 且英語 ≥50；任一科 0 分或缺考不予及格。"
          },
          inputs,
          metrics: {
            average,
            english: englishScore,
            missing_subjects: missing,
            zero_subjects: zeroSubjects
          },
          formula: "average = (領隊執業實務 + 領隊法規 + 觀光資源導覽 + 英語) / 4；及格須 average ≥ 60、英語 ≥ 50，且各科不為 0 分。",
          reasons
        };
      }
      function abilityReport(content, records, scoring) {
        const idx = buildIndex(content);
        const rows = answerRows(records, idx);
        const subjects = scoring.subjects;
        const a = scoring.ability;
        const highKps = (content.knowledge_points || []).filter((k) => k.weight === "high");
        const byKpOk = {};
        for (const q of content.questions || []) {
          if (q.state === "needs_human_review") continue;
          const ans = records.answers[q.id];
          const okOnce = ans && ans.attempts.some((x) => x.ok);
          for (const kp of q.kp || []) byKpOk[kp] = !!(byKpOk[kp] || okOnce);
        }
        const by_subject = {};
        for (const [sid, meta] of Object.entries(subjects)) {
          const subRows = rows.filter((r) => r.subject === sid);
          const recent = subRows.slice(-a.recent_attempts);
          const rN = recent.length;
          const rOk = recent.filter((x) => x.ok).length;
          const R = rN > 0 ? rOk / rN : 0;
          const low_sample = rN < a.low_sample_threshold;
          const kps = highKps.filter((k) => k.subject === sid);
          let cCovered = 0;
          const cDetails = [];
          for (const k of kps) {
            const userUnderstood = records.kp_mastery[k.id] && records.kp_mastery[k.id].status === "understood";
            const covered = userUnderstood || byKpOk[k.id];
            if (covered) cCovered++;
            cDetails.push({ kpId: k.id, title: k.title, covered, reason: userUnderstood ? "標記已理解" : byKpOk[k.id] ? "曾答對" : "未覆蓋" });
          }
          const C = kps.length === 0 ? 1 : cCovered / kps.length;
          let wrongPool = 0, grad = 0;
          for (const [qid, s] of Object.entries(records.srs || {})) {
            if (s.lapses > 0) {
              const m = idx[qid];
              if (!m || m.subject !== sid || m.state === "needs_human_review") continue;
              wrongPool++;
              if (s.state === "graduated") grad++;
            }
          }
          const D = wrongPool === 0 ? 1 : 1 - (wrongPool - grad) / wrongPool;
          const Ability = 100 * (a.r_weight * R + a.c_weight * C + a.d_weight * D);
          by_subject[sid] = {
            name: meta.name,
            R: round3(R),
            C: round3(C),
            D: round3(D),
            Ability: round1(Ability),
            details: {
              R: { label: "近60次作答正確率", value: R, attempts: rN, correct: rOk, low_sample, formula: `R = ${rOk} / ${rN} = ${round3(R)}` },
              C: { label: "高權重知識點覆蓋率", value: C, covered: cCovered, total: kps.length, formula: `C = ${cCovered} / ${kps.length}`, kps: cDetails },
              D: { label: "錯題畢業率（1 − 未畢業/曾入錯題池）", value: D, wrongPool, graduated: grad, formula: `D = 1 − (${wrongPool - grad}/${wrongPool}) = ${round3(D)}` },
              combo: `Ability = 100 × (0.55×${round3(R)} + 0.30×${round3(C)} + 0.15×${round3(D)}) = ${round1(Ability)}`
            }
          };
        }
        let total = 0;
        for (const [sid, meta] of Object.entries(subjects)) {
          total += meta.weight * by_subject[sid].Ability;
        }
        const mocks = records.mock_exams || [];
        const gates = {};
        const pass = (id, label, value, threshold, ok, detail, configKey, missingThreshold = false) => {
          gates[id] = { label, value, threshold, ok, detail, configKey, missingThreshold };
        };
        const avgGate = gateThreshold(a, "mock_avg_last2_min");
        const last2 = mocks.slice(-2);
        const avgLast2 = last2.length ? last2.reduce((s, m) => s + (m.total || 0), 0) / last2.length : null;
        const avgOk = !avgGate.missing && avgLast2 !== null && avgLast2 >= avgGate.numeric;
        pass(
          "mock_avg",
          "四科模擬考平均（最近2次，自訂上場門檻）",
          avgLast2,
          avgGate.value,
          avgOk,
          avgGate.missing ? "缺少設定鍵 mock_avg_last2_min，顯示 MISSING" : avgLast2 === null ? "尚無模擬考成績" : `最近2次平均 ${round1(avgLast2)} / 門檻 ${avgGate.value}`,
          "mock_avg_last2_min",
          avgGate.missing
        );
        const engGate = gateThreshold(a, "english_mock_min");
        const engMock = mocks.filter((m) => m.by_subject && m.by_subject.english != null).slice(-1)[0];
        const engVal = engMock ? engMock.by_subject.english : null;
        const engOk = !engGate.missing && engVal !== null && engVal >= engGate.numeric;
        pass(
          "eng_mock",
          "英語模擬考成績（自訂上場門檻）",
          engVal,
          engGate.value,
          engOk,
          engGate.missing ? "缺少設定鍵 english_mock_min，顯示 MISSING" : engVal === null ? "尚無英語模擬考" : `${round1(engVal)} / 門檻 ${engGate.value}`,
          "english_mock_min",
          engGate.missing
        );
        const anyGate = gateThreshold(a, "any_subject_mock_min");
        const anyIssues = [];
        if (anyGate.missing) {
          anyIssues.push("缺少設定鍵 any_subject_mock_min，顯示 MISSING");
        } else {
          for (const [sid, meta] of Object.entries(subjects)) {
            const list = mocks.filter((m) => m.by_subject && m.by_subject[sid] != null);
            const val = list.length ? list[list.length - 1].by_subject[sid] : null;
            if (val === null) anyIssues.push(`${meta.name}尚無成績`);
            else if (val === 0) anyIssues.push(`${meta.name}為0分（視同缺考）`);
            else if (val < anyGate.numeric) anyIssues.push(`${meta.name} ${round1(val)} < ${anyGate.value}`);
          }
        }
        pass(
          "any_subject",
          "任一科模擬考達自訂門檻且無0分/缺考",
          anyIssues.length ? "未達" : "達成",
          anyGate.value,
          anyIssues.length === 0,
          anyIssues.join("；") || "四科最近成績皆達標",
          "any_subject_mock_min",
          anyGate.missing
        );
        const kpGate = gateThreshold(a, "kp_coverage_min");
        const highTotal = highKps.length;
        let highCovered = 0;
        for (const k of highKps) {
          const u = records.kp_mastery[k.id] && records.kp_mastery[k.id].status === "understood";
          if (u || byKpOk[k.id]) highCovered++;
        }
        const kpCov = highTotal ? highCovered / highTotal : 0;
        pass(
          "kp_cov",
          "高頻知識點覆蓋率",
          kpCov,
          kpGate.value,
          !kpGate.missing && kpCov >= kpGate.numeric,
          kpGate.missing ? "缺少設定鍵 kp_coverage_min，顯示 MISSING" : `${highCovered}/${highTotal} = ${(kpCov * 100).toFixed(1)}% / 門檻 ${kpGate.value * 100}%`,
          "kp_coverage_min",
          kpGate.missing
        );
        const gradGate = gateThreshold(a, "wrong_graduation_min");
        let pool = 0, gradAll = 0;
        for (const [qid, s] of Object.entries(records.srs || {})) {
          const m = idx[qid];
          if (m && m.state === "needs_human_review") continue;
          if (s.lapses > 0) {
            pool++;
            if (s.state === "graduated") gradAll++;
          }
        }
        const gradRate = pool === 0 ? 0 : gradAll / pool;
        pass(
          "grad_rate",
          "錯題畢業率",
          pool === 0 ? 0 : gradRate,
          gradGate.value,
          !gradGate.missing && pool > 0 && gradRate >= gradGate.numeric,
          gradGate.missing ? "缺少設定鍵 wrong_graduation_min，顯示 MISSING" : pool === 0 ? "尚無錯題紀錄" : `${gradAll}/${pool} = ${(gradRate * 100).toFixed(1)}% / 門檻 ${gradGate.value * 100}%`,
          "wrong_graduation_min",
          gradGate.missing
        );
        const totalGate = gateThreshold(a, "total_attempts_min");
        const perSubjectGate = gateThreshold(a, "per_subject_attempts_min");
        const perSub = {};
        for (const qid of Object.keys(records.answers || {})) {
          const m = idx[qid];
          if (!m || m.state === "needs_human_review") continue;
          perSub[m.subject] = (perSub[m.subject] || 0) + 1;
        }
        const totalAttempted = Object.values(perSub).reduce((s, n) => s + n, 0);
        const missingAttemptGates = [totalGate, perSubjectGate].filter((g) => g.missing).map((g) => g.key);
        const lowSubs = Object.entries(subjects).filter(([sid]) => !perSubjectGate.missing && (perSub[sid] || 0) < perSubjectGate.numeric).map(([sid, meta]) => `${meta.name} ${perSub[sid] || 0} 題（需 ≥${perSubjectGate.value}）`);
        const attemptsOk = !totalGate.missing && !perSubjectGate.missing && totalAttempted >= totalGate.numeric && lowSubs.length === 0;
        pass(
          "attempts",
          "有效作答題數（總量與每科量自訂門檻）",
          totalAttempted,
          totalGate.value,
          attemptsOk,
          missingAttemptGates.length ? "缺少設定鍵：" + missingAttemptGates.join("、") + "，顯示 MISSING" : `總計 ${totalAttempted} 題；` + (lowSubs.length ? "不足：" + lowSubs.join("；") : "各科皆達標"),
          "total_attempts_min + per_subject_attempts_min",
          missingAttemptGates.length > 0
        );
        const allPass = Object.values(gates).every((g) => g.ok);
        const latestMock = mocks[mocks.length - 1] || null;
        const official_pass = officialPassCheck(scoring, latestMock ? latestMock.by_subject || {} : {}, {
          source: latestMock ? "latest_mock" : "no_mock",
          mock_id: latestMock ? latestMock.id : null
        });
        const gaps = Object.values(gates).filter((g) => !g.ok).map((g) => ({ gate: g.label, detail: g.detail, advice: gateAdvice(g.id) }));
        return {
          computed_at: (/* @__PURE__ */ new Date()).toISOString(),
          by_subject,
          total: round1(total),
          gates,
          verdict: allPass ? "PASS" : "NOT READY",
          custom_verdict_label: allPass ? "PASS 可上場（自訂建議）" : "NOT READY 待補強（自訂建議）",
          official_pass,
          latest_mock_id: latestMock ? latestMock.id : null,
          gaps
        };
      }
      function gateAdvice(id) {
        return {
          mock_avg: "補做最近兩次完整模擬考，先穩定四科平均 ≥70。",
          eng_mock: "英語優先衝到 60 分：集中練會話句型與聽力式辨義題。",
          any_subject: "對未達 55 分或缺考科目，先刷該科歷年考古題並完成錯題畢業。",
          kp_cov: "逐張高權重知識卡讀過，並在知識點庫標記「已理解」。",
          grad_rate: "把 learning/review 狀態錯題依 SRS 排程複習，連對 3 次畢業。",
          attempts: "提高每日作答量，每科至少累積 100 題有效作答。"
        }[id] || "持續練習並檢視本報告。";
      }
      function masteryReport(content, records, scoring) {
        const idx = buildIndex(content);
        const rows = answerRows(records, idx);
        const diffW = scoring.kp_mastery.difficulty_weight;
        const half = scoring.kp_mastery.recency_half_life_days;
        const out = [];
        const today = /* @__PURE__ */ new Date();
        const qidsByKp = {};
        for (const q of content.questions || []) {
          if (q.state === "needs_human_review") continue;
          for (const kid of q.kp || []) {
            qidsByKp[kid] = qidsByKp[kid] || [];
            qidsByKp[kid].push(q.id);
          }
        }
        for (const kp of content.knowledge_points || []) {
          let sumW = 0, sumWC = 0, attempts = 0, okCount = 0;
          const items = [];
          for (const qid of qidsByKp[kp.id] || kp.question_ids || []) {
            const ans = records.answers[qid];
            if (!ans) continue;
            const meta = idx[qid] || {};
            const dw = diffW[String(meta.difficulty || 2)] || 1.2;
            for (const att of ans.attempts) {
              const days = Math.max(0, Math.round((today - new Date(att.t)) / 864e5));
              const recency = Math.pow(0.5, days / half);
              const w = dw * recency;
              const c = att.ok ? 1 : 0;
              sumW += w;
              sumWC += w * c;
              attempts++;
              if (att.ok) okCount++;
              items.push({ qid, days, difficulty: meta.difficulty, weight: round3(w), correct: c });
            }
          }
          const mastery = sumW > 0 ? sumWC / sumW : null;
          out.push({
            kpId: kp.id,
            subject: kp.subject,
            title: kp.title,
            weight: kp.weight,
            mastery,
            attempts,
            okCount,
            covered: records.kp_mastery[kp.id] && records.kp_mastery[kp.id].status === "understood",
            process: { formula: "mastery = Σ(難度權重 × 近因係數 × 答對) / Σ(難度權重 × 近因係數)", sumW: round3(sumW), sumWC: round3(sumWC), items }
          });
        }
        const weakScore = (x) => x.attempts > 0 ? x.mastery == null ? 1 : x.mastery : x.weight === "high" ? 0.25 : 0.55;
        const top = out.slice().sort((a, b) => weakScore(a) - weakScore(b)).slice(0, scoring.kp_mastery.top_n);
        return { items: out, weak_top: top };
      }
      function dailyQueue(content, records, scoring) {
        const examDate = scoring.exam_date || records.plan.exam_date;
        const today = todayISO();
        const daysLeft = Math.max(0, daysBetween(today, examDate));
        const cram = daysLeft < scoring.daily_queue.cram_before_days;
        const ratio = cram ? scoring.daily_queue.cram : scoring.daily_queue.normal;
        const target = ratio.target_total;
        const attempted = new Set(Object.keys(records.answers || {}));
        const approvedIds = (content.questions || []).map((q) => q.id);
        for (const cq of content._customApproved || []) approvedIds.push(cq.id);
        const reviewIds = [];
        for (const [id, s] of Object.entries(records.srs || {})) {
          if (s.state === "graduated" || !s.due) continue;
          if (s.due <= today) reviewIds.push(id);
        }
        const wrongIds = [];
        for (const [id, s] of Object.entries(records.srs || {})) {
          if (s.lapses > 0 && s.state !== "graduated" && !reviewIds.includes(id)) wrongIds.push(id);
        }
        const newIds = approvedIds.filter((id) => !attempted.has(id) && !reviewIds.includes(id) && !wrongIds.includes(id));
        const plan = {
          new: { ratio: ratio.new, planned: Math.round(target * ratio.new), items: newIds.slice(0, Math.round(target * ratio.new)) },
          review: { ratio: ratio.review, planned: Math.round(target * ratio.review), items: reviewIds.slice(0, Math.round(target * ratio.review)) },
          wrong: { ratio: ratio.wrong, planned: Math.round(target * ratio.wrong), items: wrongIds.slice(0, Math.round(target * ratio.wrong)) }
        };
        const day = (records.plan.done_days || []).find((x) => x.date === today);
        for (const b of ["new", "review", "wrong"]) plan[b].done = day && day.counts && day.counts[b] || 0;
        return { exam_date: examDate, days_left: daysLeft, cram_mode: cram, ratio, target_total: target, buckets: plan };
      }
      function interleaveQuestions(ids, content) {
        const idx = buildIndex(content);
        const buckets = {};
        for (const id of ids) {
          const q = idx[id] || {};
          const key = Array.isArray(q.kp) && q.kp[0] || q.subject || id;
          (buckets[key] = buckets[key] || []).push(id);
        }
        const keys = Object.keys(buckets);
        const out = [];
        let lastKey = null;
        while (keys.some((k) => buckets[k].length > 0)) {
          let candidates = keys.filter((k2) => buckets[k2].length > 0 && k2 !== lastKey);
          if (!candidates.length) candidates = keys.filter((k2) => buckets[k2].length > 0);
          candidates.sort((a, b) => buckets[b].length - buckets[a].length);
          const k = candidates[0];
          out.push(buckets[k].shift());
          lastKey = k;
        }
        return out;
      }
      function priorityOrder(ids, content, records) {
        const answers = records.answers || {};
        const priority = [];
        const deferred = [];
        for (const id of ids) {
          const a = answers[id];
          if (a && a.last_ok === true) deferred.push(id);
          else priority.push(id);
        }
        const pOrdered = interleaveQuestions(priority, content);
        const dOrdered = interleaveQuestions(deferred, content);
        return {
          ids: pOrdered.concat(dOrdered),
          priority_count: priority.length,
          deferred_count: deferred.length
        };
      }
      function round1(n) {
        return Math.round(n * 10) / 10;
      }
      function round3(n) {
        return Math.round(n * 1e3) / 1e3;
      }
      module.exports = {
        Store,
        todayISO,
        addDays,
        daysBetween,
        dateISO,
        abilityReport,
        masteryReport,
        dailyQueue,
        buildIndex,
        answerRows,
        interleaveQuestions,
        priorityOrder,
        officialPassCheck,
        gateThreshold
      };
    }
  });

  // shims/crypto.js
  var require_crypto = __commonJS({
    "shims/crypto.js"(exports, module) {
      "use strict";
      init_inject();
      var { Buffer: Buffer4 } = require_buffer();
      function createHash() {
        const parts = [];
        const h = {
          update(x) {
            parts.push(typeof x === "string" ? x : Buffer4.from(x).toString("latin1"));
            return h;
          },
          digest(enc) {
            const s = parts.join("");
            let out = "";
            for (let r = 0; r < 8; r++) {
              let a = (2166136261 ^ r) >>> 0;
              for (let i = 0; i < s.length; i++) {
                a ^= s.charCodeAt(i);
                a = Math.imul(a, 16777619) >>> 0;
              }
              out += a.toString(16).padStart(8, "0");
            }
            return enc === "hex" || !enc ? out : Buffer4.from(out, "hex").toString(enc);
          }
        };
        return h;
      }
      var rnd = (n) => {
        const u = new Uint8Array(n);
        globalThis.crypto.getRandomValues(u);
        return u;
      };
      function randomInt(a, b) {
        if (b === void 0) {
          b = a;
          a = 0;
        }
        const u = new Uint32Array(1);
        globalThis.crypto.getRandomValues(u);
        return a + u[0] % (b - a);
      }
      module.exports = {
        createHash,
        randomInt,
        randomBytes: (n) => Buffer4.from(rnd(n)),
        randomUUID: () => globalThis.crypto.randomUUID(),
        verify: () => false,
        createPublicKey: () => {
          throw new Error("網頁版不驗授權簽章");
        },
        timingSafeEqual: (a, b) => Buffer4.compare(Buffer4.from(a), Buffer4.from(b)) === 0
      };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/license.js
  var require_license = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/license.js"(exports, module) {
      init_inject();
      var crypto2 = require_crypto();
      var os = require_os();
      var fs = require_fs();
      var path = require_path_browserify();
      var PUB_B64_LIST = [
        "MCowBQYDK2VwAyEAaOBGUlNDjOAbVcE2UhuMOn491TsSfb57JrgnqXhMFhg=",
        "MCowBQYDK2VwAyEAUnQ417TWs9tc5HAV1bcwCQpw/Trm97HIAhRcJVpZObo="
      ];
      var EDITIONS = ["personal", "commercial", "trial"];
      var DAY_MS = 864e5;
      function loadPublicKeys() {
        return PUB_B64_LIST.map((b) => crypto2.createPublicKey({ key: import_buffer.Buffer.from(b, "base64"), format: "der", type: "spki" }));
      }
      function firstUsableMac() {
        const ifs = os.networkInterfaces();
        for (const name of Object.keys(ifs)) {
          for (const ni of ifs[name] || []) {
            if (ni.internal) continue;
            if (!ni.mac || ni.mac === "00:00:00:00:00:00") continue;
            return ni.mac;
          }
        }
        return "";
      }
      function machineId() {
        const raw = os.hostname() + os.homedir() + firstUsableMac();
        return crypto2.createHash("sha256").update(raw, "utf8").digest("hex").slice(0, 16).toUpperCase();
      }
      function b64urlDecode(s) {
        s = s.replace(/-/g, "+").replace(/_/g, "/");
        while (s.length % 4) s += "=";
        return import_buffer.Buffer.from(s, "base64");
      }
      function validatePayload(payload, actualMachine, nowMs) {
        if (!payload || typeof payload !== "object") return { ok: false, reason: "payload 格式錯誤" };
        if (!EDITIONS.includes(payload.edition)) return { ok: false, reason: "edition 欄位無效" };
        if (payload.edition === "trial") {
          if (!payload.expires_at || isNaN(new Date(payload.expires_at).getTime())) return { ok: false, reason: "試用授權缺少到期日" };
          if (!payload.machine || payload.machine === "*") return { ok: false, reason: "試用授權必須綁定機器碼" };
        }
        if (payload.machine && payload.machine !== "*" && payload.machine !== actualMachine) {
          return { ok: false, reason: "machine_mismatch", expected: actualMachine, given: payload.machine };
        }
        if (payload.expires_at) {
          const exp = new Date(payload.expires_at);
          const now4 = new Date(nowMs || Date.now());
          if (!isNaN(exp.getTime()) && exp < now4) return { ok: false, reason: "expired", expires_at: payload.expires_at };
        }
        return { ok: true };
      }
      function verifyKey(keyStr, nowMs) {
        if (typeof keyStr !== "string") return { valid: false, reason: "empty" };
        const parts = keyStr.trim().split(".");
        if (parts.length !== 3 || parts[0] !== "TLE1") return { valid: false, reason: "格式錯誤（應為 TLE1.payload.sig）" };
        const [, payloadB64, sigB64] = parts;
        let payloadBuf, sigBuf;
        try {
          payloadBuf = b64urlDecode(payloadB64);
          sigBuf = b64urlDecode(sigB64);
        } catch (e) {
          return { valid: false, reason: "Base64 解碼失敗" };
        }
        let payload;
        try {
          payload = JSON.parse(payloadBuf.toString("utf8"));
        } catch (e) {
          return { valid: false, reason: "payload JSON 錯誤" };
        }
        let sigOk = false;
        try {
          const data = import_buffer.Buffer.from(payloadB64, "utf8");
          sigOk = loadPublicKeys().some((k) => {
            try {
              return crypto2.verify(null, data, k, sigBuf);
            } catch (e) {
              return false;
            }
          });
        } catch (e) {
          sigOk = false;
        }
        if (!sigOk) return { valid: false, reason: "簽章驗證失敗（偽造或遭竄改）", payload };
        const chk = validatePayload(payload, machineId(), nowMs);
        if (!chk.ok) return { valid: false, reason: chk.reason, payload, detail: chk };
        return { valid: true, payload };
      }
      function licenseDir(rootDir) {
        return import_process.default.env.TLE_RECORD_DIR || path.join(rootDir, "紀錄");
      }
      function getLicensePath(rootDir) {
        return path.join(licenseDir(rootDir), "license.json");
      }
      function readStored(rootDir) {
        let f = getLicensePath(rootDir);
        if (!fs.existsSync(f)) {
          const legacy = path.join(rootDir, "紀錄", "license.json");
          if (legacy === f || !fs.existsSync(legacy)) return null;
          f = legacy;
        }
        try {
          return JSON.parse(fs.readFileSync(f, "utf8"));
        } catch (e) {
          return { corrupt: true };
        }
      }
      function isSaleBuild(rootDir) {
        try {
          const j = JSON.parse(fs.readFileSync(path.join(rootDir, "config", "sale_mode.json"), "utf8"));
          return !!(j && j.sale === true);
        } catch (e) {
          return false;
        }
      }
      var _seenCache = null;
      var _seenWrittenAt = 0;
      function seenPath(rootDir) {
        return path.join(licenseDir(rootDir), "license_seen.json");
      }
      function readSeen(rootDir) {
        const dir = licenseDir(rootDir);
        if (_seenCache && _seenCache.dir === dir) return _seenCache.ms;
        let ms = 0;
        try {
          ms = Number(JSON.parse(fs.readFileSync(seenPath(rootDir), "utf8")).max_seen_ms) || 0;
        } catch (e) {
          ms = 0;
        }
        _seenCache = { dir, ms };
        return ms;
      }
      function touchSeen(rootDir, nowMs) {
        const seen = readSeen(rootDir);
        if (nowMs <= seen) return;
        _seenCache = { dir: licenseDir(rootDir), ms: nowMs };
        if (nowMs - _seenWrittenAt < 36e5 && seen) return;
        try {
          const dir = licenseDir(rootDir);
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(seenPath(rootDir), JSON.stringify({ max_seen_ms: nowMs }), "utf8");
          _seenWrittenAt = nowMs;
        } catch (e) {
        }
      }
      function demoStatus(mid, stored, reason, label) {
        return {
          machineId: mid,
          state: "demo",
          edition: stored && stored.payload ? stored.payload.edition : "unknown",
          unlocked: false,
          demo: true,
          label: label || "唯讀示範模式（授權驗證未通過：" + reason + "）",
          name: stored && stored.payload && stored.payload.name,
          expires_at: stored && stored.payload && stored.payload.expires_at,
          fail_reason: reason
        };
      }
      function getStatus(rootDir) {
        const mid = machineId();
        const stored = readStored(rootDir);
        if (!stored || stored.corrupt) {
          if (isSaleBuild(rootDir)) {
            return {
              machineId: mid,
              state: "unlicensed",
              edition: "none",
              unlocked: false,
              demo: true,
              label: "尚未啟用（唯讀試看：可瀏覽題目，進度不會儲存）",
              name: null,
              expires_at: null,
              content_version: null,
              fail_reason: stored && stored.corrupt ? "授權檔損毀" : "尚未輸入授權碼"
            };
          }
          return {
            machineId: mid,
            state: "personal",
            edition: "personal",
            unlocked: true,
            demo: false,
            label: "自用版（未啟用授權，全功能）",
            name: null,
            expires_at: null,
            content_version: null
          };
        }
        const now4 = Date.now();
        let effNow = now4;
        const hasExpiry = !!(stored.payload && stored.payload.expires_at);
        if (hasExpiry) {
          const seen = readSeen(rootDir);
          if (seen && now4 < seen - DAY_MS) {
            return demoStatus(mid, stored, "clock_rollback", "唯讀示範模式（系統日期比上次使用時還早，請校正電腦時間）");
          }
          effNow = Math.max(now4, seen);
        }
        const v = verifyKey(stored.key, effNow);
        if (!v.valid) {
          const label = v.reason === "expired" ? stored.payload && stored.payload.edition === "trial" ? "試用已到期（唯讀：可看題，進度不會儲存）" : "授權已到期（唯讀：可看題，進度不會儲存）" : null;
          return demoStatus(mid, stored, v.reason, label);
        }
        const p2 = v.payload;
        let daysLeft = null;
        if (p2.expires_at) {
          touchSeen(rootDir, now4);
          daysLeft = Math.max(0, Math.ceil((new Date(p2.expires_at).getTime() - effNow) / DAY_MS));
        }
        const isTrial = p2.edition === "trial";
        return {
          machineId: mid,
          state: isTrial ? "trial" : "activated",
          edition: p2.edition,
          unlocked: true,
          demo: false,
          label: isTrial ? "試用版（剩 " + daysLeft + " 天）" : p2.edition === "commercial" ? "商用版（已啟用）" : "自用版（已啟用授權）",
          name: p2.name,
          expires_at: p2.expires_at || null,
          days_left: daysLeft,
          content_version: p2.content_version,
          issued_at: p2.issued_at
        };
      }
      function activate(rootDir, keyStr) {
        const v = verifyKey(keyStr);
        if (!v.valid) return { ok: false, reason: v.reason, detail: v.detail || null };
        const dir = licenseDir(rootDir);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(getLicensePath(rootDir), JSON.stringify({
          key: keyStr.trim(),
          payload: v.payload,
          activated_at: (/* @__PURE__ */ new Date()).toISOString()
        }, null, 2), "utf8");
        return { ok: true, status: getStatus(rootDir) };
      }
      function deactivate(rootDir) {
        for (const f of [getLicensePath(rootDir), path.join(rootDir, "紀錄", "license.json")]) {
          try {
            if (fs.existsSync(f)) fs.unlinkSync(f);
          } catch (e) {
          }
        }
        return { ok: true, status: getStatus(rootDir) };
      }
      module.exports = { machineId, verifyKey, validatePayload, getStatus, activate, deactivate, firstUsableMac, isSaleBuild };
    }
  });

  // shims/zlib.js
  var require_zlib = __commonJS({
    "shims/zlib.js"(exports, module) {
      "use strict";
      init_inject();
      var { Buffer: Buffer4 } = require_buffer();
      var f = require_browser();
      var u8 = (d) => d instanceof Uint8Array ? d : Buffer4.from(d);
      module.exports = {
        deflateRawSync: (d, o) => Buffer4.from(f.deflateSync(u8(d), { level: o && o.level || 6 })),
        inflateRawSync: (d) => Buffer4.from(f.inflateSync(u8(d))),
        gzipSync: (d, o) => Buffer4.from(f.gzipSync(u8(d), { level: o && o.level || 6 })),
        gunzipSync: (d) => Buffer4.from(f.gunzipSync(u8(d))),
        deflateSync: (d) => Buffer4.from(f.zlibSync(u8(d))),
        inflateSync: (d) => Buffer4.from(f.unzlibSync(u8(d)))
      };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/package.js
  var require_package = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/package.js"(exports, module) {
      init_inject();
      var fs = require_fs();
      var path = require_path_browserify();
      var os = require_os();
      var zlib = require_zlib();
      var crypto2 = require_crypto();
      var { execFile } = require_child_process();
      var CRC_TABLE = (() => {
        const table = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
          let c = n;
          for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
          table[n] = c >>> 0;
        }
        return table;
      })();
      function crc32(buf) {
        let crc = 4294967295;
        for (const b of buf) crc = CRC_TABLE[(crc ^ b) & 255] ^ crc >>> 8;
        return (crc ^ 4294967295) >>> 0;
      }
      function dosDateTime(d = /* @__PURE__ */ new Date()) {
        const time = (d.getHours() & 31) << 11 | (d.getMinutes() & 63) << 5 | Math.floor(d.getSeconds() / 2) & 31;
        const date = (d.getFullYear() - 1980 & 127) << 9 | (d.getMonth() + 1 & 15) << 5 | d.getDate() & 31;
        return { time, date };
      }
      function writeZip(entries, zipPath) {
        const locals = [];
        const centrals = [];
        let offset = 0;
        for (const e of entries) {
          const nameBuf = import_buffer.Buffer.from(e.name, "utf8");
          const crc = crc32(e.data);
          const comp = zlib.deflateRawSync(e.data, { level: 6 });
          const { time, date } = dosDateTime();
          const local = import_buffer.Buffer.alloc(30);
          local.writeUInt32LE(67324752, 0);
          local.writeUInt16LE(20, 4);
          local.writeUInt16LE(2048, 6);
          local.writeUInt16LE(8, 8);
          local.writeUInt16LE(time, 10);
          local.writeUInt16LE(date, 12);
          local.writeUInt32LE(crc, 14);
          local.writeUInt32LE(comp.length, 18);
          local.writeUInt32LE(e.data.length, 22);
          local.writeUInt16LE(nameBuf.length, 26);
          local.writeUInt16LE(0, 28);
          locals.push(local, nameBuf, comp);
          const central = import_buffer.Buffer.alloc(46);
          central.writeUInt32LE(33639248, 0);
          central.writeUInt16LE(20, 4);
          central.writeUInt16LE(20, 6);
          central.writeUInt16LE(2048, 8);
          central.writeUInt16LE(8, 10);
          central.writeUInt16LE(time, 12);
          central.writeUInt16LE(date, 14);
          central.writeUInt32LE(crc, 16);
          central.writeUInt32LE(comp.length, 20);
          central.writeUInt32LE(e.data.length, 24);
          central.writeUInt16LE(nameBuf.length, 28);
          central.writeUInt16LE(0, 30);
          central.writeUInt16LE(0, 32);
          central.writeUInt16LE(0, 34);
          central.writeUInt16LE(0, 36);
          central.writeUInt32LE(0, 38);
          central.writeUInt32LE(offset, 42);
          centrals.push(central, nameBuf);
          offset += local.length + nameBuf.length + comp.length;
        }
        const centralBuf = import_buffer.Buffer.concat(centrals);
        const localBuf = import_buffer.Buffer.concat(locals);
        const eocd = import_buffer.Buffer.alloc(22);
        eocd.writeUInt32LE(101010256, 0);
        eocd.writeUInt16LE(0, 4);
        eocd.writeUInt16LE(0, 6);
        eocd.writeUInt16LE(entries.length, 8);
        eocd.writeUInt16LE(entries.length, 10);
        eocd.writeUInt32LE(centralBuf.length, 12);
        eocd.writeUInt32LE(localBuf.length, 16);
        eocd.writeUInt16LE(0, 20);
        fs.writeFileSync(zipPath, import_buffer.Buffer.concat([localBuf, centralBuf, eocd]));
      }
      async function zipDirectory(srcDir, zipPath) {
        const entries = [];
        for (const abs of walk(srcDir)) {
          const name = path.relative(srcDir, abs).split(path.sep).join("/");
          entries.push({ name, data: fs.readFileSync(abs) });
        }
        writeZip(entries, zipPath);
      }
      async function extractZipBuffer(buffer, options = {}) {
        const allowedList = Array.isArray(options.allowedBasenames) ? options.allowedBasenames : null;
        const allowedBasenames = allowedList ? new Set(allowedList.map((b) => b.toLowerCase())) : null;
        guardZipMembers(listZipMembers(buffer), allowedList, "備份檔");
        const work = path.join(os.tmpdir(), "leader-exam-zip-" + Date.now() + "-" + Math.floor(Math.random() * 1e6));
        ensureDir(work);
        const zipPath = path.join(work, "in.zip");
        fs.writeFileSync(zipPath, buffer);
        await runTar(["-x", "-f", zipPath, "-C", work]);
        const out = [];
        for (const abs of walk(work)) {
          if (abs === zipPath) continue;
          if (fs.lstatSync(abs).isSymbolicLink()) throw new UpdateImportError("備份檔含符號連結條目，已拒絕");
          const rel = normalizeMemberName(path.relative(work, abs));
          if (!rel) throw new UpdateImportError("備份檔含不安全的路徑條目，已拒絕");
          if (allowedBasenames) {
            const base = rel.split("/").pop().toLowerCase();
            if (!allowedBasenames.has(base)) throw new UpdateImportError("備份檔含未授權檔案：" + rel);
          }
          out.push({ name: rel, data: fs.readFileSync(abs) });
        }
        try {
          fs.rmSync(work, { recursive: true, force: true });
        } catch (e) {
        }
        return out;
      }
      function ensureDir(p2) {
        if (!fs.existsSync(p2)) fs.mkdirSync(p2, { recursive: true });
      }
      function walk(dir, out = []) {
        for (const name of fs.readdirSync(dir)) {
          const fp = path.join(dir, name);
          const st = fs.statSync(fp);
          if (st.isDirectory()) walk(fp, out);
          else out.push(fp);
        }
        return out;
      }
      function copyDir(src, dst) {
        ensureDir(dst);
        for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
          if (ent.isSymbolicLink()) continue;
          const s = path.join(src, ent.name);
          const d = path.join(dst, ent.name);
          if (ent.isDirectory()) copyDir(s, d);
          else fs.copyFileSync(s, d);
        }
      }
      function cp(src, dst) {
        if (!fs.existsSync(src)) return false;
        const st = fs.statSync(src);
        if (st.isDirectory()) copyDir(src, dst);
        else fs.copyFileSync(src, dst);
        return true;
      }
      function runTar(args) {
        return new Promise((resolve, reject) => {
          execFile("tar.exe", args, { windowsHide: true, maxBuffer: 64 * 1024 * 1024 }, (err, stdout, stderr) => {
            if (err) return reject(new Error("tar 失敗：" + (stderr || err.message)));
            resolve(stdout);
          });
        });
      }
      var UpdateImportError = class extends Error {
        constructor(message) {
          super(message);
          this.name = "UpdateImportError";
          this.status = 400;
        }
      };
      var UPDATE_ALLOWED_MEMBERS = /* @__PURE__ */ new Set(["data/content.json", "data/content_meta.json"]);
      function normalizeMemberName(name) {
        let n = String(name == null ? "" : name).replace(/\\/g, "/").trim();
        if (n.startsWith("./")) n = n.slice(2);
        if (n.startsWith("/")) return null;
        if (/^[A-Za-z]:/.test(n)) return null;
        const parts = n.split("/").filter(Boolean);
        if (parts.length === 0 || parts.includes("..")) return null;
        return parts.join("/");
      }
      function decodeZipName(buf, flags) {
        if (flags & 2048) return buf.toString("utf8");
        return buf.toString("latin1");
      }
      function listZipMembers(buffer) {
        if (!buffer || buffer.length < 4 || buffer[0] !== 80 || buffer[1] !== 75) {
          throw new UpdateImportError("無法辨識的 ZIP 檔案");
        }
        let eocd = -1;
        const min = Math.max(0, buffer.length - 22 - 65535);
        for (let i = buffer.length - 22; i >= min; i--) {
          if (buffer.readUInt32LE(i) === 101010256) {
            eocd = i;
            break;
          }
        }
        if (eocd < 0) throw new UpdateImportError("ZIP 結構毀損：找不到中央目錄結尾");
        const total = buffer.readUInt16LE(eocd + 10);
        let cdOffset = buffer.readUInt32LE(eocd + 16);
        const names = [];
        for (let n = 0; n < total; n++) {
          if (cdOffset + 46 > buffer.length) throw new UpdateImportError("ZIP 結構毀損：中央目錄條目不足");
          if (buffer.readUInt32LE(cdOffset) !== 33639248) throw new UpdateImportError("ZIP 結構毀損：中央目錄標頭不符");
          const flags = buffer.readUInt16LE(cdOffset + 8);
          const nameLen = buffer.readUInt16LE(cdOffset + 28);
          const extraLen = buffer.readUInt16LE(cdOffset + 30);
          const commentLen = buffer.readUInt16LE(cdOffset + 32);
          const nameBuf = buffer.slice(cdOffset + 46, cdOffset + 46 + nameLen);
          names.push(decodeZipName(nameBuf, flags));
          cdOffset += 46 + nameLen + extraLen + commentLen;
        }
        return names;
      }
      function guardZipMembers(names, allowedBasenames, label) {
        const allowed = allowedBasenames ? new Set(allowedBasenames.map((b) => b.toLowerCase())) : null;
        for (const raw of names) {
          const rel = normalizeMemberName(raw);
          if (!rel) throw new UpdateImportError(label + "含不安全的路徑條目，已拒絕：" + raw);
          if (allowed) {
            const base = rel.split("/").pop().toLowerCase();
            if (!allowed.has(base)) throw new UpdateImportError(label + "含未授權檔案：" + rel);
          }
        }
      }
      function validateUpdateContent(obj) {
        if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw new UpdateImportError("更新包內容包結構不符：頂層應為物件");
        for (const key of ["questions", "knowledge_points", "cards"]) {
          if (obj[key] != null && !Array.isArray(obj[key])) throw new UpdateImportError("更新包內容包結構不符：" + key + " 應為陣列");
        }
        const groups = [["questions", obj.questions], ["knowledge_points", obj.knowledge_points], ["cards", obj.cards]];
        for (const [label, arr] of groups) {
          for (const item of arr || []) {
            if (!item || typeof item.id !== "string" || !item.id.trim()) throw new UpdateImportError(label + " 中有條目缺少有效的字串 id");
          }
        }
      }
      function rawContentSnapshot(rootDir) {
        const src = path.join(rootDir, "data", "content.json");
        if (!fs.existsSync(src)) throw new Error("找不到 data/content.json，無法進行位元組複製打包");
        const buffer = fs.readFileSync(src);
        const sha256 = crypto2.createHash("sha256").update(buffer).digest("hex");
        let contentVersion = buffer.length && JSON.parse(buffer.toString("utf8")).content_version || "unknown";
        return { src, buffer, sha256, bytes: buffer.length, contentVersion };
      }
      function ts() {
        const d = /* @__PURE__ */ new Date();
        const p2 = (n) => String(n).padStart(2, "0");
        return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
      }
      function desktopDir() {
        const d = path.join(os.homedir(), "Desktop");
        ensureDir(d);
        return d;
      }
      var BLANK_RECORDS = {
        schema_version: "1.0",
        profile_id: "local-default",
        answers: {},
        variant_answers: {},
        variant_accuracy: { attempts: 0, correct: 0, accuracy: null, total_difficulty: 0, avg_difficulty: null },
        srs: {},
        sessions: [],
        mock_exams: [],
        custom_questions: [],
        settings: { allow_variants: false, allow_interleave: true, scheduler: "fsrs", fsrs_w: null },
        plan: { exam_date: "2027-03-06", daily_minutes: 90, done_days: [] },
        kp_mastery: {},
        verifications: []
      };
      function disclaimerText(brand, includeProgress = false) {
        return [
          "考必過 離線包說明與免責聲明",
          "=".repeat(36),
          "",
          "一、免責聲明：",
          brand && brand.disclaimer || "本程式為非官方出版品，與交通部觀光署無隸屬關係，僅供輔助學習。",
          "",
          "二、著作權說明：",
          "依《著作權法》第 9 條第 1 項第 5 款，依法令舉行之各類考試試題不得為著作權之標的；",
          "官方歷年試題可自由使用，但須標註年度與來源。本包詳解、知識卡為自行撰寫，未抄錄補習班或出版社教材。",
          "",
          "三、啟動方式：雙擊「啟動.bat」，程式會在本機 127.0.0.1 起服務並自動開啟瀏覽器。",
          includeProgress ? "四、本包勾選附帶個人進度：主紀錄為 紀錄/records.json，另存 records.personal.json 快照；授權檔另存 license.personal.json。" : "四、本包預設不含個人進度；如需帶進度，於主畫面勾選「附帶我的進度」再打包，檔名會標記 personal。",
          "五、離線包不含網路授權驗章主機；內建公鑰僅供驗證授權碼格式與簽章真實性。",
          ""
        ].join("\r\n");
      }
      async function createOfflinePackage({ rootDir, content, brand, includeProgress = false, outputDir, zipName }) {
        const rawContent = rawContentSnapshot(rootDir);
        const cver = rawContent.contentVersion || content && content.content_version || "unknown";
        const stamp = ts();
        const work = path.join(os.tmpdir(), "leader-exam-pkg-" + stamp);
        ensureDir(work);
        const nodeSrc = path.join(rootDir, "node.exe");
        if (fs.existsSync(nodeSrc)) cp(nodeSrc, path.join(work, "node.exe"));
        cp(path.join(rootDir, "server.js"), path.join(work, "server.js"));
        cp(path.join(rootDir, "server"), path.join(work, "server"));
        cp(path.join(rootDir, "app"), path.join(work, "app"));
        cp(path.join(rootDir, "config"), path.join(work, "config"));
        ensureDir(path.join(work, "data"));
        const workContent = path.join(work, "data", "content.json");
        fs.copyFileSync(rawContent.src, workContent);
        const packedContentSha = crypto2.createHash("sha256").update(fs.readFileSync(workContent)).digest("hex");
        if (packedContentSha !== rawContent.sha256) {
          throw new Error("打包後 content.json SHA256 不一致，已中止：不得產生變更過位元組的離線包");
        }
        const auxFiles = [
          { name: "content_variant.json", empty: { available: false, questions: [], note: "尚未載入變體題庫" } },
          { name: "analytics_exam.json", empty: { available: false, data_version: null, note: "尚未載入考點分析資料" } },
          { name: "tips_backtest.json", empty: { available: false, tips: [], weak: [], rejected: [], reverse: [], note: "尚未載入考試技巧回測資料" } },
          // 工單2：題級層級對照（690 真題＋200 變體）；存在則位元組複製，缺檔寫安全空殼（question_map 為 null → 端點 available=false，前端不顯示徽章）
          { name: "question_priority.json", empty: { version: "empty", available: false, note: "尚未載入題級層級對照", tier_meta: null, question_map: null, variant_map: null } },
          // 歷屆真題（108–112 外語領隊考古題，獨立唯讀模式）；存在則位元組複製，缺檔寫安全空殼
          { name: "past_exam_108_112.json", empty: { schema_version: "empty", available: false, papers: [], totals: { total: 0, verified: 0, needs_human: 0 }, note: "尚未載入歷屆真題資料" } }
        ];
        const auxiliaryData = [];
        for (const item of auxFiles) {
          const srcAux = path.join(rootDir, "data", item.name);
          const dstAux = path.join(work, "data", item.name);
          if (fs.existsSync(srcAux)) {
            fs.copyFileSync(srcAux, dstAux);
            auxiliaryData.push({ name: item.name, source: "project", bytes: fs.statSync(dstAux).size });
          } else {
            fs.writeFileSync(dstAux, JSON.stringify(item.empty, null, 2), "utf8");
            auxiliaryData.push({ name: item.name, source: "empty_shell", bytes: fs.statSync(dstAux).size });
          }
        }
        const readingsSrc = path.join(rootDir, "data", "readings_v06.json");
        if (fs.existsSync(readingsSrc)) {
          const readingsDst = path.join(work, "data", "readings_v06.json");
          fs.copyFileSync(readingsSrc, readingsDst);
          auxiliaryData.push({ name: "readings_v06.json", source: "project", bytes: fs.statSync(readingsDst).size });
        }
        const readingsVarSrc = path.join(rootDir, "data", "readings_variant_v06.json");
        if (fs.existsSync(readingsVarSrc)) {
          const readingsVarDst = path.join(work, "data", "readings_variant_v06.json");
          fs.copyFileSync(readingsVarSrc, readingsVarDst);
          auxiliaryData.push({ name: "readings_variant_v06.json", source: "project", bytes: fs.statSync(readingsVarDst).size });
        }
        ensureDir(path.join(work, "紀錄"));
        fs.writeFileSync(path.join(work, "紀錄", "records.json"), JSON.stringify(BLANK_RECORDS, null, 2), "utf8");
        if (includeProgress) {
          const srcRec = path.join(rootDir, "紀錄", "records.json");
          if (fs.existsSync(srcRec)) {
            cp(srcRec, path.join(work, "紀錄", "records.json"));
            cp(srcRec, path.join(work, "紀錄", "records.personal.json"));
          }
          const srcLic = path.join(rootDir, "紀錄", "license.json");
          if (fs.existsSync(srcLic)) {
            cp(srcLic, path.join(work, "紀錄", "license.json"));
            cp(srcLic, path.join(work, "紀錄", "license.personal.json"));
          }
        }
        cp(path.join(rootDir, "啟動.bat"), path.join(work, "啟動.bat"));
        ensureDir(path.join(work, "文件"));
        const docsDir = path.join(rootDir, "文件");
        if (fs.existsSync(docsDir)) {
          const DOC_EXCLUDES = /* @__PURE__ */ new Set(["v0.1變更摘要.md", "v0.2變更摘要.md", "v0.4現狀盤點.md", "v0.5資料盤點.md"]);
          for (const item of fs.readdirSync(docsDir, { withFileTypes: true })) {
            if (item.isFile() && /\.(md|txt)$/i.test(item.name) && !DOC_EXCLUDES.has(item.name)) {
              cp(path.join(docsDir, item.name), path.join(work, "文件", item.name));
            }
          }
        }
        const sampleReport = path.join(docsDir, "學習報告", "學習報告-範例.html");
        if (fs.existsSync(sampleReport)) {
          ensureDir(path.join(work, "文件", "學習報告"));
          fs.copyFileSync(sampleReport, path.join(work, "文件", "學習報告", "學習報告-範例.html"));
        }
        ensureDir(path.join(work, "授權"));
        fs.writeFileSync(path.join(work, "授權", "disclaimer.txt"), disclaimerText(brand, includeProgress), "utf8");
        const suffix = includeProgress ? "-personal" : "";
        const finalZipName = zipName || `考必過-離線包-${cver}-${stamp}${suffix}.zip`;
        const targetDir = outputDir || desktopDir();
        ensureDir(targetDir);
        const zipPath = path.join(targetDir, finalZipName);
        if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
        await zipDirectory(work, zipPath);
        const files = walk(work);
        const leakDev = files.some((f) => f.includes("_dev"));
        const leakPersonal = files.some((f) => /文件[\\/]做題紀錄[\\/].+\.csv$/i.test(f) || /文件[\\/]學習報告[\\/]學習報告-\d{8}.*\.html$/i.test(f));
        const sizeBytes = fs.statSync(zipPath).size;
        try {
          fs.rmSync(work, { recursive: true, force: true });
        } catch (e) {
        }
        return {
          ok: !leakDev && !leakPersonal && packedContentSha === rawContent.sha256,
          leak_dev: leakDev,
          leak_personal: leakPersonal,
          zipPath,
          sizeBytes,
          fileCount: files.length,
          content_version: cver,
          includesProgress: includeProgress,
          content_bytes: rawContent.bytes,
          content_sha256: rawContent.sha256,
          packed_content_sha256: packedContentSha,
          content_sha256_match: packedContentSha === rawContent.sha256,
          auxiliary_data: auxiliaryData
        };
      }
      async function createUpdatePackage({ rootDir, content }) {
        const cver = content.content_version || "unknown";
        const stamp = ts();
        const work = path.join(os.tmpdir(), "leader-exam-upd-" + stamp);
        ensureDir(path.join(work, "data"));
        fs.writeFileSync(path.join(work, "data", "content.json"), JSON.stringify(content, null, 2), "utf8");
        const meta = {
          content_version: cver,
          built_at: (/* @__PURE__ */ new Date()).toISOString(),
          question_count: (content.questions || []).length,
          kp_count: (content.knowledge_points || []).length,
          note: "增量覆蓋題目與知識點，不變動 紀錄\\records.json"
        };
        fs.writeFileSync(path.join(work, "data", "content_meta.json"), JSON.stringify(meta, null, 2), "utf8");
        const zipName = `考必過-更新包-${cver}-${stamp}.zip`;
        const zipPath = path.join(desktopDir(), zipName);
        if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
        await runTar(["-a", "-c", "-f", zipPath, "-C", work, "."]);
        const fileCount = walk(work).length;
        try {
          fs.rmSync(work, { recursive: true, force: true });
        } catch (e) {
        }
        return { ok: true, zipPath, sizeBytes: fs.statSync(zipPath).size, fileCount, content_version: cver };
      }
      async function importUpdateFromZip({ rootDir, buffer }) {
        if (!buffer || !buffer.length) throw new UpdateImportError("沒有收到更新包檔案");
        if (buffer.length < 4 || buffer[0] !== 80 || buffer[1] !== 75) {
          throw new UpdateImportError("無法辨識的更新包，請使用本程式產生的 ZIP");
        }
        const work = path.join(os.tmpdir(), "leader-exam-import-" + Date.now() + "-" + Math.floor(Math.random() * 1e6));
        ensureDir(work);
        const zipPath = path.join(work, "update.zip");
        fs.writeFileSync(zipPath, buffer);
        try {
          try {
            await runTar(["-x", "-f", zipPath, "-C", work]);
          } catch (e) {
            throw new UpdateImportError("更新包解壓失敗，可能檔案毀損或格式不符：" + e.message);
          }
          const members = [];
          for (const abs of walk(work)) {
            if (abs === zipPath) continue;
            if (fs.lstatSync(abs).isSymbolicLink()) throw new UpdateImportError("更新包含符號連結條目，已拒絕");
            const rel = normalizeMemberName(path.relative(work, abs));
            if (!rel) throw new UpdateImportError("更新包含不安全的路徑條目，已拒絕");
            if (!UPDATE_ALLOWED_MEMBERS.has(rel)) throw new UpdateImportError("更新包含未授權檔案：" + rel);
            members.push({ name: rel, abs });
          }
          const contentEntry = members.find((m) => m.name === "data/content.json");
          if (!contentEntry) throw new UpdateImportError("更新包內找不到 data/content.json");
          let incoming;
          try {
            incoming = JSON.parse(fs.readFileSync(contentEntry.abs, "utf8"));
          } catch (e) {
            throw new UpdateImportError("data/content.json 無法讀取（JSON 格式毀損），整包未匯入");
          }
          validateUpdateContent(incoming);
          const targetPath = path.join(rootDir, "data", "content.json");
          let target = null;
          if (fs.existsSync(targetPath)) {
            try {
              target = JSON.parse(fs.readFileSync(targetPath, "utf8"));
            } catch (e) {
              target = null;
            }
          }
          if (!target) target = JSON.parse(JSON.stringify(incoming));
          validateUpdateContent(target);
          let addedQ = 0, updatedQ = 0;
          const qMap = {};
          for (const q of target.questions || []) qMap[q.id] = q;
          for (const q of incoming.questions || []) {
            if (qMap[q.id]) {
              updatedQ++;
              qMap[q.id] = Object.assign(qMap[q.id], q);
            } else {
              addedQ++;
              qMap[q.id] = q;
            }
          }
          target.questions = Object.values(qMap);
          let addedK = 0, updatedK = 0;
          const kMap = {};
          for (const k of target.knowledge_points || []) kMap[k.id] = k;
          for (const k of incoming.knowledge_points || []) {
            if (kMap[k.id]) {
              updatedK++;
              kMap[k.id] = Object.assign(kMap[k.id], k);
            } else {
              addedK++;
              kMap[k.id] = k;
            }
          }
          target.knowledge_points = Object.values(kMap);
          let addedC = 0;
          const cMap = {};
          for (const c of target.cards || []) cMap[c.id] = c;
          for (const c of incoming.cards || []) {
            if (!cMap[c.id]) addedC++;
            cMap[c.id] = Object.assign(cMap[c.id] || {}, c);
          }
          target.cards = Object.values(cMap);
          const stamp2 = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:T]/g, "").slice(0, 12);
          target.content_version = (target.content_version || "new") + ".u." + stamp2;
          target.built_at = (/* @__PURE__ */ new Date()).toISOString();
          target.is_sample = false;
          ensureDir(path.join(rootDir, "data"));
          let backupName = null;
          if (fs.existsSync(targetPath)) {
            const backupPath = targetPath.replace(/\.json$/i, ".backup-" + stamp2 + ".json");
            fs.copyFileSync(targetPath, backupPath);
            backupName = path.basename(backupPath);
          }
          const tmp = targetPath + ".import.tmp";
          fs.writeFileSync(tmp, JSON.stringify(target, null, 2), "utf8");
          fs.renameSync(tmp, targetPath);
          return {
            ok: true,
            content_version: target.content_version,
            questions_added: addedQ,
            questions_updated: updatedQ,
            kp_added: addedK,
            kp_updated: updatedK,
            cards_added: addedC,
            records_touched: false,
            backup: backupName
          };
        } finally {
          try {
            fs.rmSync(work, { recursive: true, force: true });
          } catch (e) {
          }
        }
      }
      module.exports = { createOfflinePackage, createUpdatePackage, importUpdateFromZip, writeZip, extractZipBuffer, UpdateImportError };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/diagnosis.js
  var require_diagnosis = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/diagnosis.js"(exports, module) {
      init_inject();
      var DISPLAY_LAYER = { mustWinMin: 0.7, shouldWinMin: 0.6, colorSampleMin: 3, smallSampleMin: 10 };
      function finiteNumber(n) {
        return Number.isFinite(Number(n)) ? Number(n) : null;
      }
      function ratio(n, d) {
        return d > 0 ? Math.round(n / d * 1e3) / 1e3 : null;
      }
      function pctText(r) {
        return r == null ? null : `${Math.round(r * 1e3) / 10}%`;
      }
      function unique(arr) {
        return Array.from(new Set(arr.filter(Boolean)));
      }
      function subjectOrder(scoring) {
        return Object.entries(scoring.subjects || {}).map(([id, meta]) => ({
          id,
          name: meta.name || id,
          weight: finiteNumber(meta.weight)
        }));
      }
      function officialRows(analysis) {
        return Array.isArray(analysis?.rows) ? analysis.rows : [];
      }
      function subjectAggregates(rows) {
        const out = {};
        for (const r of rows) {
          if (!r.subject) continue;
          if (!out[r.subject]) out[r.subject] = { attempts: 0, correct: 0, accuracy: null };
          out[r.subject].attempts += 1;
          if (r.ok) out[r.subject].correct += 1;
        }
        for (const s of Object.values(out)) s.accuracy = ratio(s.correct, s.attempts);
        return out;
      }
      function kpQuestionMap(content) {
        const map = {};
        const questions = [].concat(content.questions || [], content._customApproved || []);
        for (const q of questions) {
          if (!q || q.state === "needs_human_review") continue;
          for (const kid of q.kp || []) map[kid] = unique([...map[kid] || [], q.id]);
        }
        return map;
      }
      function kpRows(rows) {
        const out = {};
        for (const r of rows) {
          for (const kid of r.kp || []) {
            if (!out[kid]) out[kid] = { attempts: 0, correct: 0, wrong: 0, questionIds: [], wrongQuestionIds: [] };
            out[kid].attempts += 1;
            if (r.ok) out[kid].correct += 1;
            else out[kid].wrong += 1;
            out[kid].questionIds.push(r.qid);
            if (!r.ok) out[kid].wrongQuestionIds.push(r.qid);
          }
        }
        for (const v of Object.values(out)) {
          v.questionIds = unique(v.questionIds);
          v.wrongQuestionIds = unique(v.wrongQuestionIds);
          v.accuracy = ratio(v.correct, v.attempts);
        }
        return out;
      }
      function weaknessMap({ analysis, content, scoring }) {
        const rows = officialRows(analysis);
        const subs = subjectOrder(scoring);
        const subjectAgg = subjectAggregates(rows);
        const bySubject = Object.fromEntries(subs.map((s) => [s.id, { ...s, attempts: 0, correct: 0, accuracy: null, cells: [] }]));
        const summary = { red: 0, yellow: 0, green: 0, neutral: 0, insufficient: 0, noData: 0 };
        for (const kp of content.knowledge_points || []) {
          const agg = (analysis.kpAggregate || {})[kp.id] || { attempts: 0, correct: 0 };
          const attempts = Number(agg.attempts) || 0;
          const correct = Number(agg.correct) || 0;
          const acc = ratio(correct, attempts);
          const tier = (analysis.tierMap || {})[kp.id]?.tier || "unclassified";
          let state = "no_data";
          let threshold = null;
          if (attempts === 0) state = "no_data";
          else if (attempts < DISPLAY_LAYER.colorSampleMin) state = "insufficient";
          else if (tier === "must_win") {
            threshold = DISPLAY_LAYER.mustWinMin;
            state = acc < DISPLAY_LAYER.mustWinMin ? "red" : "green";
          } else if (tier === "should_win") {
            threshold = DISPLAY_LAYER.shouldWinMin;
            state = acc < DISPLAY_LAYER.shouldWinMin ? "yellow" : "green";
          } else state = "neutral";
          summary[state] = (summary[state] || 0) + 1;
          const cell = {
            kpId: kp.id,
            title: kp.title || kp.id,
            subject: kp.subject,
            weight: kp.weight || null,
            tier,
            attempts,
            correct,
            accuracy: acc,
            accuracyText: pctText(acc),
            state,
            threshold,
            smallSample: attempts > 0 && attempts < DISPLAY_LAYER.smallSampleMin,
            sampleEnoughForColor: attempts >= DISPLAY_LAYER.colorSampleMin,
            questionCount: (kpQuestionMap(content)[kp.id] || []).length
          };
          if (bySubject[kp.subject]) bySubject[kp.subject].cells.push(cell);
        }
        for (const sub of Object.values(bySubject)) {
          const agg = subjectAgg[sub.id] || { attempts: 0, correct: 0 };
          sub.attempts = agg.attempts;
          sub.correct = agg.correct;
          sub.accuracy = agg.accuracy;
          sub.accuracyText = pctText(agg.accuracy);
          sub.cells.sort((a, b) => a.accuracy == null ? 1 : b.accuracy == null ? -1 : a.accuracy - b.accuracy);
        }
        return {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          thresholdSource: "既有前端顯示分層：必拿 <70% 紅、應拿 <60% 黃；官方及格線未改動。",
          sampleRule: { colorMin: DISPLAY_LAYER.colorSampleMin, smallSampleMin: DISPLAY_LAYER.smallSampleMin },
          sample: { attempts: rows.length, uniqueQuestions: analysis.official?.uniqueQuestions || 0 },
          subjects: Object.values(bySubject),
          summary
        };
      }
      function causeCross({ analysis, content, scoring }) {
        const rows = officialRows(analysis);
        const wrongRows = rows.filter((r) => r.ok === false);
        const markedRows = rows.filter((r) => Boolean(r.cause));
        const markedByCause = {};
        const markedBySubject = {};
        const markedByKp = {};
        for (const r of markedRows) {
          markedByCause[r.cause] = markedByCause[r.cause] || { count: 0, questionIds: [] };
          markedByCause[r.cause].count += 1;
          markedByCause[r.cause].questionIds.push(r.qid);
          markedBySubject[r.subject] = markedBySubject[r.subject] || {};
          markedBySubject[r.subject][r.cause] = (markedBySubject[r.subject][r.cause] || 0) + 1;
          for (const kid of r.kp || []) {
            markedByKp[kid] = markedByKp[kid] || { count: 0, causes: {}, questionIds: [] };
            markedByKp[kid].count += 1;
            markedByKp[kid].causes[r.cause] = (markedByKp[kid].causes[r.cause] || 0) + 1;
            markedByKp[kid].questionIds.push(r.qid);
          }
        }
        const causes = (scoring.error_causes || []).map((c) => {
          const hit = markedByCause[c.id] || { count: 0, questionIds: [] };
          return { id: c.id, label: c.label, advice: c.advice || "", count: hit.count, questionIds: unique(hit.questionIds) };
        });
        const causeById = Object.fromEntries(causes.map((c) => [c.id, c]));
        const kpList = Object.entries(markedByKp).map(([kid, v]) => {
          const meta = (analysis.tierMap || {})[kid] || {};
          const row = rows.find((r) => (r.kp || []).includes(kid));
          return {
            kpId: kid,
            title: meta.title || kid,
            subject: row?.subject || meta.subject || null,
            count: v.count,
            causes: Object.entries(v.causes).map(([id, count]) => ({ id, label: causeById[id]?.label || id, count })),
            questionIds: unique(v.questionIds)
          };
        }).sort((a, b) => b.count - a.count).slice(0, 12);
        const subjects = subjectOrder(scoring).map((s) => ({
          id: s.id,
          name: s.name,
          matrix: Object.fromEntries(causes.map((c) => [c.id, markedBySubject[s.id]?.[c.id] || 0]))
        }));
        const total = rows.length;
        const marked = markedRows.length;
        return {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          denominator: { officialAttempts: total, wrongAttempts: wrongRows.length, markedAttempts: marked, unmarkedWrongAttempts: wrongRows.filter((r) => !r.cause).length },
          markerRate: ratio(marked, total),
          markerRateText: total === 0 ? null : pctText(ratio(marked, total)),
          markerState: total === 0 ? "none" : marked === 0 ? "none" : marked < DISPLAY_LAYER.smallSampleMin ? "small" : "normal",
          causes,
          subjects,
          kpTop: kpList
        };
      }
      function commonLosses({ analysis, content }) {
        const rows = officialRows(analysis);
        const subjectAgg = subjectAggregates(rows);
        const byKp = kpRows(rows);
        const qMap = kpQuestionMap(content);
        const items = [];
        for (const kp of content.knowledge_points || []) {
          const v = byKp[kp.id];
          if (!v || v.attempts <= 0) continue;
          const subjectAcc = subjectAgg[kp.subject]?.accuracy ?? null;
          const repeated = v.wrong >= 2;
          const belowAverage = subjectAcc != null && v.accuracy != null && v.accuracy < subjectAcc;
          if (!repeated && !belowAverage) continue;
          const reasons = [];
          if (repeated) reasons.push({ code: "repeat_wrong_ge2", label: `重複答錯 ${v.wrong} 次（門檻 ≥2）` });
          if (belowAverage) reasons.push({ code: "below_subject_average", label: `考點正確率 ${pctText(v.accuracy)} 低於該科 ${pctText(subjectAcc)}` });
          items.push({
            kpId: kp.id,
            title: kp.title || kp.id,
            subject: kp.subject,
            attempts: v.attempts,
            correct: v.correct,
            wrong: v.wrong,
            accuracy: v.accuracy,
            accuracyText: pctText(v.accuracy),
            subjectAccuracy: subjectAcc,
            subjectAccuracyText: pctText(subjectAcc),
            reasons,
            repeated,
            belowAverage,
            smallSample: v.attempts < DISPLAY_LAYER.smallSampleMin,
            availableQuestionIds: qMap[kp.id] || [],
            questionIds: v.questionIds,
            wrongQuestionIds: v.wrongQuestionIds
          });
        }
        items.sort((a, b) => Number(b.repeated) - Number(a.repeated) || b.wrong - a.wrong || (a.accuracy ?? 1) - (b.accuracy ?? 1) || b.attempts - a.attempts);
        return {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          rule: { repeatWrongMinimum: 2, belowSubjectAverage: true, sampleSmallMinimum: DISPLAY_LAYER.smallSampleMin },
          subjectAverages: Object.fromEntries(Object.entries(subjectAgg).map(([id, v]) => [id, { ...v, accuracyText: pctText(v.accuracy) }])),
          itemCount: items.length,
          items
        };
      }
      function blindSpots({ analysis, content }) {
        const qMap = kpQuestionMap(content);
        const byKp = kpRows(officialRows(analysis));
        const never = [], allWrong = [];
        for (const kp of content.knowledge_points || []) {
          const v = byKp[kp.id];
          const available = qMap[kp.id] || [];
          if (!v || v.attempts === 0) {
            never.push({ kpId: kp.id, title: kp.title || kp.id, subject: kp.subject, weight: kp.weight || null, questionCount: available.length, questionIds: available });
          } else if (v.correct === 0) {
            allWrong.push({ kpId: kp.id, title: kp.title || kp.id, subject: kp.subject, attempts: v.attempts, wrong: v.wrong, questionIds: v.questionIds, wrongQuestionIds: v.wrongQuestionIds });
          }
        }
        const weightRank = { high: 0, medium: 1, low: 2 };
        never.sort((a, b) => (weightRank[a.weight] ?? 9) - (weightRank[b.weight] ?? 9) || b.questionCount - a.questionCount);
        allWrong.sort((a, b) => b.wrong - a.wrong || b.attempts - a.attempts);
        return {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          never_attempted: { count: never.length, items: never },
          attempted_all_wrong: { count: allWrong.length, items: allWrong },
          note: "變體題獨立統計，不併入真題盲區判斷。"
        };
      }
      function mondayKey(t) {
        const d = new Date(t);
        if (Number.isNaN(d.getTime())) return null;
        d.setDate(d.getDate() - (d.getDay() + 6) % 7);
        return d.toISOString().slice(0, 10);
      }
      function trend({ analysis }) {
        const weekly = {};
        for (const r of officialRows(analysis)) {
          const key = mondayKey(r.t);
          if (!key) continue;
          weekly[key] = weekly[key] || { week_start: key, attempts: 0, correct: 0, accuracy: null, questionIds: [] };
          weekly[key].attempts += 1;
          if (r.ok) weekly[key].correct += 1;
          weekly[key].questionIds.push(r.qid);
        }
        const weeklyBuckets = Object.values(weekly).map((b) => ({
          ...b,
          accuracy: ratio(b.correct, b.attempts),
          accuracyText: pctText(ratio(b.correct, b.attempts)),
          uniqueQuestions: new Set(b.questionIds).size
        })).sort((a, b) => a.week_start.localeCompare(b.week_start));
        const recentWeekly = weeklyBuckets.slice(-3);
        const weeklyTrend = recentWeekly.length < 3 || recentWeekly[0].accuracy == null || recentWeekly.at(-1).accuracy == null ? null : { delta: Math.round((recentWeekly.at(-1).accuracy - recentWeekly[0].accuracy) * 1e3) / 1e3, direction: recentWeekly.at(-1).accuracy > recentWeekly[0].accuracy ? "up" : recentWeekly.at(-1).accuracy === recentWeekly[0].accuracy ? "flat" : "down" };
        const mock = (analysis.mock_exams || []).map((m, i) => {
          const when = new Date(m.at);
          return {
            index: i,
            id: m.id,
            at: m.at || null,
            validDate: !Number.isNaN(when.getTime()),
            score: finiteNumber(m.total),
            subjects: m.by_subject || m.subjects || {},
            item_count: m.item_count || null,
            official_pass: m.official_pass || null
          };
        }).sort((a, b) => {
          if (a.validDate && b.validDate) return new Date(a.at) - new Date(b.at);
          return a.index - b.index;
        });
        const validMock = mock.filter((m) => m.score != null);
        const recentMock = validMock.slice(-3);
        const mockTrend = recentMock.length < 3 || recentMock[0].score == null || recentMock.at(-1).score == null ? null : { delta: Math.round((recentMock.at(-1).score - recentMock[0].score) * 10) / 10, direction: recentMock.at(-1).score > recentMock[0].score ? "up" : recentMock.at(-1).score === recentMock[0].score ? "flat" : "down" };
        return {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          naming: { weekly: "每週真題作答正確率與作答量；不是掌握度快照。", mock: "模擬考實存成績；不重算配卷或分鐘數。" },
          weekly: { buckets: weeklyBuckets, count: weeklyBuckets.length, lineEligible: weeklyBuckets.length >= 3, trend: weeklyTrend, recent: recentWeekly },
          mock: { exams: mock, count: mock.length, validScoreCount: validMock.length, lineEligible: validMock.length >= 3, trend: mockTrend, recent: recentMock }
        };
      }
      function weeklyRecipe({ losses, blind, trend: trend2, queue }) {
        const items = [];
        const used = /* @__PURE__ */ new Set();
        function add3(candidate) {
          if (!candidate || used.has(candidate.actionKey)) return;
          used.add(candidate.actionKey);
          items.push(candidate);
        }
        for (const loss of (losses.items || []).slice(0, 3)) {
          const available = Math.max(0, loss.availableQuestionIds.length);
          add3({
            rank: items.length + 1,
            title: loss.title,
            subject: loss.subject,
            actionKey: `kp:${loss.kpId}`,
            actionType: "kp_review",
            suggestedCount: Math.min(5, Math.max(1, available)),
            availableCount: available,
            reasonText: loss.reasons.map((r) => r.label).join("；"),
            evidence: [
              { label: "作答筆數", value: loss.attempts, source: "既有考點彙總" },
              { label: "對錯", value: `${loss.correct} 對 / ${loss.wrong} 錯`, source: "既有作答明細" },
              { label: "考點正確率", value: loss.accuracyText || "—", source: "答對筆數 ÷ 作答筆數" },
              { label: "可用題數", value: available, source: "既有題庫索引" }
            ],
            action: { goto: "practice", param: `kp:${loss.kpId}`, label: "直達此考點練習" }
          });
        }
        const buckets = queue?.buckets || {};
        const queueBucket = (key, title, reasonLabel, label) => {
          const b = buckets[key];
          if (!b || !(b.items || []).length) return;
          add3({
            rank: items.length + 1,
            title,
            subject: null,
            actionKey: `queue:${key}`,
            actionType: `queue_${key}`,
            suggestedCount: b.items.length,
            availableCount: b.items.length,
            reasonText: `${reasonLabel}：既有每日佇列可用 ${b.items.length} 題；佇列比例未改動。`,
            evidence: [{ label, value: `${b.done || 0}/${b.planned || 0}，可用 ${b.items.length} 題`, source: "既有每日佇列" }],
            action: { goto: "practice", param: `queue:${key}`, label }
          });
        };
        queueBucket("review", "清理到期複習", "既有 SRS 到期卡", "一鍵複習");
        queueBucket("wrong", "重練未解錯題", "錯題佇列未解項目", "一鍵錯題重練");
        for (const b of (blind.attempted_all_wrong?.items || []).slice(0, 2)) {
          add3({
            rank: items.length + 1,
            title: b.title,
            subject: b.subject,
            actionKey: `kp:${b.kpId}`,
            actionType: "all_wrong_review",
            suggestedCount: Math.min(5, Math.max(1, b.questionIds.length)),
            availableCount: b.questionIds.length,
            reasonText: `作答 ${b.attempts} 筆且全部未答對；先釐清答錯題。`,
            evidence: [
              { label: "作答筆數", value: b.attempts, source: "既有考點彙總" },
              { label: "錯題題號", value: b.wrongQuestionIds.slice(0, 8).join("、") || "—", source: "既有作答明細" }
            ],
            action: { goto: "practice", param: `kp:${b.kpId}`, label: "直達此考點練習" }
          });
        }
        queueBucket("new", "補完尚未作答題", "每日新題佇列", "開始新題");
        const weeklyDataEnough = trend2.weekly.count >= 3;
        const mockDataEnough = trend2.mock.validScoreCount >= 3;
        return {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          itemCount: items.length,
          complete: items.length >= 3,
          dataEnough: { weekly: weeklyDataEnough, mock: mockDataEnough, losses: losses.itemCount > 0 },
          items: items.slice(0, 3),
          note: items.length < 3 ? "可直接排序證據不足時僅列出有題可用、有數字依據的動作，不編造第三項紅燈結論。" : "三項動作均引用既有作答、錯因、模考或佇列計數。"
        };
      }
      var SESSION_GAP_MINUTES = 20;
      function parseRowTime(t) {
        const d = new Date(t);
        return Number.isNaN(d.getTime()) ? null : d.getTime();
      }
      function localDateKeyFromMs(ms) {
        const d = new Date(ms);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      }
      function localDateKey(t) {
        const ms = parseRowTime(t);
        return ms == null ? null : localDateKeyFromMs(ms);
      }
      function parseLocalDate(dateKey) {
        const parts = String(dateKey).split("-").map(Number);
        return new Date(parts[0], parts[1] - 1, parts[2]);
      }
      function studyRhythm({ analysis }) {
        const gapMs = SESSION_GAP_MINUTES * 6e4;
        const rows = officialRows(analysis);
        const stamped = rows.map((row) => ({ row, ms: parseRowTime(row.t) }));
        stamped.sort((a, b) => {
          if (a.ms == null && b.ms == null) return 0;
          if (a.ms == null) return 1;
          if (b.ms == null) return -1;
          return a.ms - b.ms;
        });
        const sessions = [];
        let cur = null;
        for (const it of stamped) {
          const breakHere = cur == null || it.ms != null && cur.lastMs != null && it.ms - cur.lastMs > gapMs;
          if (breakHere) {
            cur = { rows: [], startMs: null, endMs: null, startAt: null, endAt: null, lastMs: null };
            sessions.push(cur);
          }
          cur.rows.push(it.row);
          if (it.ms != null) {
            if (cur.startMs == null) {
              cur.startMs = it.ms;
              cur.startAt = it.row.t;
            }
            cur.endMs = it.ms;
            cur.endAt = it.row.t;
          }
          cur.lastMs = it.ms;
        }
        const outSessions = sessions.map((s, index) => {
          const question_count = s.rows.length;
          const correct = s.rows.filter((r) => r.ok).length;
          return {
            index,
            start_at: s.startAt,
            end_at: s.endAt,
            question_count,
            unique_questions: unique(s.rows.map((r) => r.qid)).length,
            correct,
            accuracy: ratio(correct, question_count),
            span_minutes: s.startMs != null && s.endMs != null ? Math.round((s.endMs - s.startMs) / 6e4) : null
          };
        });
        const dayAgg = /* @__PURE__ */ new Map();
        function dayBucket(key) {
          if (!dayAgg.has(key)) dayAgg.set(key, { attempts: 0, correct: 0, session_count: 0 });
          return dayAgg.get(key);
        }
        for (const s of sessions) {
          if (s.startMs == null) continue;
          dayBucket(localDateKeyFromMs(s.startMs)).session_count += 1;
        }
        for (const it of stamped) {
          const key = localDateKey(it.row.t);
          if (!key) continue;
          const b = dayBucket(key);
          b.attempts += 1;
          if (it.row.ok) b.correct += 1;
        }
        const byDay = [...dayAgg.keys()].sort().map((date) => {
          const b = dayAgg.get(date);
          return {
            date,
            attempts: b.attempts,
            correct: b.correct,
            accuracy: ratio(b.correct, b.attempts),
            session_count: b.session_count
          };
        });
        let calendar = [];
        if (byDay.length > 0) {
          const start = parseLocalDate(byDay[0].date);
          const end = parseLocalDate(byDay[byDay.length - 1].date);
          const cursor = new Date(start);
          while (cursor.getTime() <= end.getTime()) {
            const key = localDateKeyFromMs(cursor.getTime());
            const b = dayAgg.get(key);
            calendar.push({
              date: key,
              attempts: b ? b.attempts : 0,
              correct: b ? b.correct : 0,
              accuracy: b ? ratio(b.correct, b.attempts) : null
            });
            cursor.setDate(cursor.getDate() + 1);
          }
        }
        let first_at = null;
        let last_at = null;
        for (const it of stamped) {
          if (it.ms != null) {
            first_at = it.row.t;
            break;
          }
        }
        for (let i = stamped.length - 1; i >= 0; i--) {
          if (stamped[i].ms != null) {
            last_at = stamped[i].row.t;
            break;
          }
        }
        const dayKeys = [...dayAgg.keys()].sort();
        let longest_gap_days = 0;
        for (let i = 1; i < dayKeys.length; i++) {
          const diff = Math.round((parseLocalDate(dayKeys[i]).getTime() - parseLocalDate(dayKeys[i - 1]).getTime()) / 864e5);
          if (diff > longest_gap_days) longest_gap_days = diff;
        }
        let current_streak_days = 0;
        if (dayKeys.length > 0) {
          const studySet = new Set(dayKeys);
          const cursor = parseLocalDate(dayKeys[dayKeys.length - 1]);
          while (studySet.has(localDateKeyFromMs(cursor.getTime()))) {
            current_streak_days += 1;
            cursor.setDate(cursor.getDate() - 1);
          }
        }
        const totalAttempts = outSessions.reduce((sum, s) => sum + s.question_count, 0);
        const rhythm = {
          study_days: dayKeys.length,
          total_sessions: outSessions.length,
          avg_questions_per_session: outSessions.length > 0 ? Math.round(totalAttempts / outSessions.length * 10) / 10 : 0,
          max_questions_session: outSessions.reduce((m, s) => Math.max(m, s.question_count), 0),
          longest_gap_days,
          current_streak_days,
          first_at,
          last_at
        };
        return {
          method: "gap_reconstruction",
          gap_minutes: SESSION_GAP_MINUTES,
          estimated: true,
          note: "以「相鄰作答間隔嚴格超過 20 分鐘」當作粗分場次的依據：離開 app、放下題目超過 20 分鐘就另開一場，因此場次時長會混入中斷離開的時間；本結果只供觀察「每天練幾次、每次大約幾題、連續讀書幾天」的讀書節奏參考，不是單題答題速度，也不是精準的實際作答時長。",
          sessions: outSessions,
          by_day: byDay,
          calendar,
          rhythm
        };
      }
      var PRIOR_ALPHA = 1;
      var PRIOR_BETA = 1;
      var SIMULATIONS = 2e4;
      var PRNG_SEED = 20261109;
      var COUNTERFACTUAL_SHIFT = 0.1;
      var WEAK_SUBJECT_TARGET_MEAN = 0.6;
      var Z_95 = 1.96;
      function round4(n) {
        return Math.round(n * 1e4) / 1e4;
      }
      function round1(n) {
        return Math.round(n * 10) / 10;
      }
      function mulberry322(seed) {
        let a = seed >>> 0;
        return function() {
          a |= 0;
          a = a + 1831565813 | 0;
          let t = Math.imul(a ^ a >>> 15, 1 | a);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
      }
      function normalSample(rng) {
        let u = 0, v = 0;
        while (u === 0) u = rng();
        while (v === 0) v = rng();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      }
      function gammaSample(rng, shape) {
        if (shape < 1) return gammaSample(rng, shape + 1) * Math.pow(rng(), 1 / shape);
        const d = shape - 1 / 3;
        const c = 1 / Math.sqrt(9 * d);
        while (true) {
          let x, v;
          do {
            x = normalSample(rng);
            v = 1 + c * x;
          } while (v <= 0);
          v = v * v * v;
          const u = rng();
          if (u < 1 - 0.0331 * x * x * x * x) return d * v;
          if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
        }
      }
      function betaSample(rng, a, b) {
        const x = gammaSample(rng, a);
        const y = gammaSample(rng, b);
        return x / (x + y);
      }
      function binomialSample(rng, n, p2) {
        let c = 0;
        for (let k = 0; k < n; k++) if (rng() < p2) c++;
        return c;
      }
      function quantileSorted(sorted, q) {
        if (!sorted.length) return null;
        const pos = (sorted.length - 1) * q;
        const base = Math.floor(pos);
        const rest = pos - base;
        if (base + 1 < sorted.length) return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
        return sorted[base];
      }
      function buildSubjectConfigs(rows, scoring) {
        const agg = subjectAggregates(rows);
        return subjectOrder(scoring).map((s) => {
          const a = agg[s.id] || { attempts: 0, correct: 0 };
          const meta = scoring.subjects[s.id] || {};
          const postA = PRIOR_ALPHA + a.correct;
          const postB = PRIOR_BETA + (a.attempts - a.correct);
          return {
            id: s.id,
            name: s.name,
            attempts: a.attempts,
            correct: a.correct,
            postA,
            postB,
            posteriorMean: postA / (postA + postB),
            mockCount: finiteNumber(meta.mock_count) || 0
          };
        });
      }
      function runEngine(configs, passRule, seed, override) {
        const rng = mulberry322(seed);
        let pass = 0, meanFail = 0, engFail = 0, zeroFail = 0;
        const latent = Object.fromEntries(configs.map((c) => [c.id, []]));
        const perSub = Object.fromEntries(configs.map((c) => [c.id, { zero: 0, engBelow: 0 }]));
        for (let n = 0; n < SIMULATIONS; n++) {
          const scores = {};
          let anyZero = false;
          for (const c of configs) {
            const ov = override ? override[c.id] : null;
            let p2 = ov && ov.forceMean != null ? betaSample(rng, ov.a, ov.b) : betaSample(rng, c.postA, c.postB);
            if (ov && ov.shift != null) p2 = Math.min(1, p2 + ov.shift);
            latent[c.id].push(p2);
            const correct = binomialSample(rng, c.mockCount, p2);
            if (correct === 0) {
              anyZero = true;
              perSub[c.id].zero++;
            }
            const score = c.mockCount > 0 ? correct / c.mockCount * 100 : 0;
            scores[c.id] = score;
            if (c.id === passRule.englishSubject && score < passRule.englishMin) perSub[c.id].engBelow++;
          }
          const vals = configs.map((c) => scores[c.id]);
          const mean = vals.reduce((sum, x) => sum + x, 0) / vals.length;
          const meanOK = mean >= passRule.averageMin;
          const engOK = scores[passRule.englishSubject] >= passRule.englishMin;
          const zeroOK = passRule.zeroFailing ? !anyZero : true;
          if (meanOK && engOK && zeroOK) pass++;
          if (!meanOK) meanFail++;
          if (!engOK) engFail++;
          if (passRule.zeroFailing && anyZero) zeroFail++;
        }
        return { pass, meanFail, engFail, zeroFail, latent, perSub, N: SIMULATIONS };
      }
      function latestPerQuestion(rows) {
        const last = /* @__PURE__ */ new Map();
        for (const r of rows) {
          const k = r.qid || r.id;
          if (!k) continue;
          const p2 = last.get(k);
          if (!p2 || String(r.t || "") >= String(p2.t || "")) last.set(k, r);
        }
        return Array.from(last.values());
      }
      function passProbability({ analysis, scoring }) {
        const allRows = officialRows(analysis);
        const rows = latestPerQuestion(allRows);
        const totalAttempts = rows.length;
        if (totalAttempts === 0) {
          return {
            no_data: true,
            method: "beta_binomial_monte_carlo",
            simulations: SIMULATIONS,
            seed: PRNG_SEED,
            note: "目前尚無任何真題作答紀錄，無法估計及格機率；完成作答後再進入即可看到模擬結果，系統不會繪製假數據。"
          };
        }
        const op = scoring.official_pass || {};
        const passRule = {
          averageMode: op.average_mode || "unweighted_mean",
          averageMin: finiteNumber(op.average_min) ?? 0,
          englishSubject: op.english_subject || "english",
          englishMin: finiteNumber(op.english_min) ?? 0,
          zeroFailing: op.zero_failing === true
        };
        const configs = buildSubjectConfigs(rows, scoring);
        const base = runEngine(configs, passRule, PRNG_SEED, null);
        const p2 = base.pass / base.N;
        const se = Math.sqrt(p2 * (1 - p2) / base.N);
        const ciLow = Math.max(0, p2 - Z_95 * se);
        const ciHigh = Math.min(1, p2 + Z_95 * se);
        const subjects = configs.map((c) => {
          const draws = base.latent[c.id].slice().sort((a, b) => a - b);
          const out = {
            id: c.id,
            name: c.name,
            attempts: c.attempts,
            correct: c.correct,
            posterior_mean: round4(c.posteriorMean),
            credible_interval_95: {
              low: round4(quantileSorted(draws, 0.025)),
              high: round4(quantileSorted(draws, 0.975))
            },
            expected_score: round1(c.posteriorMean * 100),
            prob_zero: round4(base.perSub[c.id].zero / base.N)
          };
          if (c.id === passRule.englishSubject) {
            out.prob_english_below_threshold = round4(base.perSub[c.id].engBelow / base.N);
          }
          return out;
        });
        const meanFailRate = base.meanFail / base.N;
        const englishFailRate = base.engFail / base.N;
        const zeroFailRate = base.zeroFail / base.N;
        const marginMap = [
          { id: "mean", rate: meanFailRate },
          { id: "english", rate: englishFailRate },
          { id: "zero", rate: zeroFailRate }
        ].sort((a, b) => b.rate - a.rate);
        const binding = marginMap[0].rate > 0 ? marginMap[0].id : null;
        const counterfactuals = [];
        let cfSeed = PRNG_SEED + 100;
        for (const c of configs) {
          const r = runEngine(configs, passRule, cfSeed++, { [c.id]: { shift: COUNTERFACTUAL_SHIFT } });
          const cp = r.pass / r.N;
          counterfactuals.push({
            label: `${c.name} ＋10 個百分點`,
            scenario: "subject_shift",
            subject: c.id,
            seed: cfSeed - 1,
            pass_probability: round4(cp),
            delta: round4(cp - p2)
          });
        }
        const weakest = configs.slice().sort((a, b) => a.posteriorMean - b.posteriorMean)[0];
        const concentration = weakest.postA + weakest.postB;
        const forceA = WEAK_SUBJECT_TARGET_MEAN * concentration;
        const forceB = (1 - WEAK_SUBJECT_TARGET_MEAN) * concentration;
        const wr = runEngine(configs, passRule, cfSeed++, {
          [weakest.id]: { forceMean: WEAK_SUBJECT_TARGET_MEAN, a: forceA, b: forceB }
        });
        const wp = wr.pass / wr.N;
        counterfactuals.push({
          label: `最弱科（${weakest.name}）後設均值拉至 ${WEAK_SUBJECT_TARGET_MEAN * 100}%`,
          scenario: "weak_subject_target",
          subject: weakest.id,
          seed: cfSeed - 1,
          pass_probability: round4(wp),
          delta: round4(wp - p2)
        });
        return {
          method: "beta_binomial_monte_carlo",
          simulations: base.N,
          seed: PRNG_SEED,
          estimated: true,
          sample: { attempts_total: allRows.length, unique_questions: rows.length, rule: "latest_attempt_per_question" },
          assumptions: [
            "每一題只算最近一次正式作答（重複作答不灌水；先錯後對以現在為準）。",
            "練習正確率假設可代表考試當下程度，未計時間壓力、心態與疲勞帶來的差異。",
            `各科 latent 正確率以 Beta(${PRIOR_ALPHA},${PRIOR_BETA}) 均勻先驗搭配作答證據更新，小樣本會被先驗收縮。`,
            "每次模擬先抽 Beta 後設（參數不確定性），再抽 Binomial 配題（抽樣噪音），雙層不確定性皆納入。",
            "及格規則、模考題數與各門檻全部讀自 config/scoring.json，本模組不寫死任何數值。"
          ],
          pass_probability: round4(p2),
          monte_carlo_standard_error: round4(se),
          confidence_interval_95: { low: round4(ciLow), high: round4(ciHigh) },
          subjects,
          failure_margins: {
            mean_fail_rate: round4(meanFailRate),
            english_fail_rate: round4(englishFailRate),
            zero_fail_rate: round4(zeroFailRate),
            binding_constraint: binding
          },
          counterfactuals
        };
      }
      var PHASE_BOUNDARY_90 = 90;
      var PHASE_BOUNDARY_60 = 60;
      var READINESS_CEILING = 0.85;
      var AT_RISK_FACTOR = 1.25;
      var PROJECTION_WEEK_STEP = 7;
      function isoAddDays(iso, n) {
        const [y, m, d] = String(iso).split("-").map(Number);
        const dt = new Date(y, m - 1, d + n);
        const yy = dt.getFullYear();
        const mm = String(dt.getMonth() + 1).padStart(2, "0");
        const dd = String(dt.getDate()).padStart(2, "0");
        return `${yy}-${mm}-${dd}`;
      }
      function roadmapPhaseDefs(scoring) {
        const cramBefore = finiteNumber(scoring.daily_queue?.cram_before_days) ?? 0;
        return [
          { id: "foundation", name: "基礎打底", lo: PHASE_BOUNDARY_90, hi: null, queue_profile: "normal" },
          { id: "intensive", name: "重點強化", lo: PHASE_BOUNDARY_60, hi: PHASE_BOUNDARY_90, queue_profile: "normal" },
          { id: "mock_heavy", name: "大量模考", lo: cramBefore, hi: PHASE_BOUNDARY_60, queue_profile: "normal" },
          { id: "sprint", name: "考前衝刺", lo: 0, hi: cramBefore, queue_profile: "cram" }
        ];
      }
      function phaseIdForDays(defs, daysLeft) {
        for (const d of defs) {
          const overLo = daysLeft > d.lo;
          const withinHi = d.hi == null || daysLeft <= d.hi;
          if (overLo && withinHi) return d.id;
        }
        return defs[defs.length - 1].id;
      }
      function allocateSubjectQuotas(configs, target) {
        const raw = configs.map((c) => {
          const base = finiteNumber(c.baseWeight) ?? 0;
          const gap = Math.max(0, WEAK_SUBJECT_TARGET_MEAN - c.posteriorMean);
          return { id: c.id, base, emphasis: base * (1 + gap) };
        });
        const emphasisSum = raw.reduce((s, x) => s + x.emphasis, 0);
        const weights = raw.map((x) => emphasisSum > 0 ? x.emphasis / emphasisSum : 0);
        const exact = weights.map((w) => target * w);
        const planned = exact.map(Math.floor);
        let remainder = target - planned.reduce((s, x) => s + x, 0);
        const order = exact.map((v, i) => i).sort((a, b) => exact[b] - Math.floor(exact[b]) - (exact[a] - Math.floor(exact[a])));
        for (let k = 0; k < order.length && remainder > 0; k++) {
          planned[order[k]]++;
          remainder--;
        }
        return planned;
      }
      function examRoadmap({ analysis, content, scoring, queue }) {
        const rows = officialRows(analysis);
        const examDate = scoring.exam_date || queue?.exam_date || null;
        const daysLeft = finiteNumber(queue?.days_left);
        const today = examDate && daysLeft != null ? isoAddDays(examDate, -daysLeft) : null;
        const defs = roadmapPhaseDefs(scoring);
        const currentPhaseId = daysLeft != null ? phaseIdForDays(defs, daysLeft) : null;
        const phases = defs.map((d) => ({
          id: d.id,
          name: d.name,
          days_range: d.hi == null ? `>${d.lo} 天` : `${d.lo}–${d.hi} 天`,
          start_date: d.hi == null ? null : isoAddDays(examDate, -d.hi),
          end_date: isoAddDays(examDate, -d.lo),
          active: d.id === currentPhaseId,
          queue_profile: d.queue_profile
        }));
        const configs = buildSubjectConfigs(latestPerQuestion(rows), scoring).map((c) => ({
          ...c,
          baseWeight: finiteNumber(scoring.subjects?.[c.id]?.weight) ?? 0
        }));
        const hasEvidence = rows.length > 0;
        const personalized = hasEvidence;
        const targetTotal = finiteNumber(queue?.target_total) ?? 0;
        const planned = allocateSubjectQuotas(configs, targetTotal);
        const dailyPlan = {
          target_total: targetTotal,
          personalized,
          queue_mode: queue?.cram_mode === true ? "cram" : "normal",
          subjects: configs.map((c, i) => {
            const gap = Math.max(0, WEAK_SUBJECT_TARGET_MEAN - c.posteriorMean);
            let rationale;
            if (!hasEvidence) rationale = "尚無作答證據，依基礎權重通用配題，不做個人化加減。";
            else if (gap > 0) rationale = `後設均值低於 ${WEAK_SUBJECT_TARGET_MEAN * 100}% 目標，加權提高配題以補強弱科。`;
            else rationale = "後設均值已達目標，依基礎權重維持練習量。";
            return {
              id: c.id,
              name: c.name,
              planned: planned[i],
              posterior_mean: round4(c.posteriorMean),
              evidence: { attempts: c.attempts, correct: c.correct },
              rationale
            };
          })
        };
        const approvedCount = (content.questions || []).length + (content._customApproved || []).length;
        const uniqueAnswered = finiteNumber(analysis.official?.uniqueQuestions) ?? 0;
        const remainingNew = Math.max(0, approvedCount - uniqueAnswered);
        const srsMap = analysis.srs || {};
        let activeSrs = 0, dueReview = 0, totalWrong = 0, graduatedWrong = 0;
        for (const s of Object.values(srsMap)) {
          const graduated = s.state === "graduated";
          if (!graduated) activeSrs++;
          if (!graduated && s.due && today && String(s.due) <= today) dueReview++;
          if (Number(s.lapses) > 0) {
            totalWrong++;
            if (graduated) graduatedWrong++;
          }
        }
        const remainingWork = remainingNew + activeSrs;
        const requiredDaily = daysLeft != null && daysLeft > 0 ? Math.round(remainingWork / daysLeft) : remainingWork;
        let feasibility = "feasible";
        if (requiredDaily > targetTotal * AT_RISK_FACTOR) feasibility = "behind";
        else if (requiredDaily > targetTotal) feasibility = "at_risk";
        const workload = {
          remaining_new: remainingNew,
          active_srs_backlog: activeSrs,
          due_review: dueReview,
          ungraduated_wrong: totalWrong - graduatedWrong,
          remaining_work: remainingWork,
          days_left: daysLeft,
          required_daily: requiredDaily,
          target_total: targetTotal,
          status: feasibility,
          formula: `required_daily = round(remaining_work / days_left)；remaining_work = remaining_new + 非畢業SRS，at_risk 倍數 ${AT_RISK_FACTOR}。`
        };
        const gates = scoring.ability?.gates || {};
        const subjAgg = subjectAggregates(rows);
        const totalKp = (content.knowledge_points || []).length;
        let coveredKp = 0;
        for (const kp of content.knowledge_points || []) {
          const hasAgg = Number(analysis.kpAggregate?.[kp.id]?.attempts) > 0;
          const understood = analysis.kp_mastery?.[kp.id]?.status === "understood";
          if (hasAgg || understood) coveredKp++;
        }
        const kpCoverage = totalKp > 0 ? ratio(coveredKp, totalKp) : null;
        const wrongGradRate = totalWrong > 0 ? ratio(graduatedWrong, totalWrong) : null;
        const mockCount = (analysis.mock_exams || []).length;
        const lastMocks = (analysis.mock_exams || []).slice(-2);
        let mockAvg = null, englishMock = null;
        if (lastMocks.length) {
          const totals = lastMocks.map((m) => finiteNumber(m.total)).filter(Number.isFinite);
          mockAvg = totals.length ? round1(totals.reduce((s, x) => s + x, 0) / totals.length) : null;
          const engVals = lastMocks.map((m) => finiteNumber(m.by_subject?.[scoring.official_pass?.english_subject || "english"])).filter(Number.isFinite);
          englishMock = engVals.length ? round1(engVals.reduce((s, x) => s + x, 0) / engVals.length) : null;
        }
        const noDateNote = "不預測日期：需可靠歷史步調才可推估，本版保留 null。";
        const milestones = [
          {
            id: "total_attempts",
            label: "總作答數",
            target: gates.total_attempts_min,
            current: rows.length,
            achieved: rows.length >= gates.total_attempts_min,
            projected_date: null,
            note: noDateNote
          },
          {
            id: "per_subject_attempts",
            label: "每科作答數",
            target: gates.per_subject_attempts_min,
            current: null,
            achieved: subjectOrder(scoring).every((s) => (subjAgg[s.id]?.attempts || 0) >= gates.per_subject_attempts_min),
            projected_date: null,
            note: noDateNote,
            per_subject: subjectOrder(scoring).map((s) => ({
              id: s.id,
              name: s.name,
              current: subjAgg[s.id]?.attempts || 0,
              achieved: (subjAgg[s.id]?.attempts || 0) >= gates.per_subject_attempts_min
            }))
          },
          {
            id: "kp_coverage",
            label: "知識點覆蓋率",
            target: gates.kp_coverage_min,
            current: kpCoverage,
            achieved: kpCoverage != null && kpCoverage >= gates.kp_coverage_min,
            detail: { covered: coveredKp, total: totalKp },
            projected_date: null,
            note: noDateNote
          },
          {
            id: "wrong_graduation",
            label: "錯題畢業率",
            target: gates.wrong_graduation_min,
            current: wrongGradRate,
            achieved: wrongGradRate != null && wrongGradRate >= gates.wrong_graduation_min,
            detail: { graduated: graduatedWrong, total_wrong: totalWrong },
            projected_date: null,
            note: noDateNote
          },
          {
            id: "first_mock",
            label: "完成首次模擬考",
            target: 1,
            current: mockCount,
            achieved: mockCount >= 1,
            projected_date: null,
            note: noDateNote
          },
          {
            id: "mock_avg",
            label: "模考平均（近兩場）",
            target: gates.mock_avg_last2_min,
            current: mockAvg,
            achieved: mockAvg != null && mockAvg >= gates.mock_avg_last2_min,
            projected_date: null,
            note: mockAvg == null ? "尚無模考，待完成後評估；不預測日期。" : noDateNote
          },
          {
            id: "english_mock",
            label: "英語模考（近兩場）",
            target: gates.english_mock_min,
            current: englishMock,
            achieved: englishMock != null && englishMock >= gates.english_mock_min,
            projected_date: null,
            note: englishMock == null ? "尚無模考，待完成後評估；不預測日期。" : noDateNote
          }
        ];
        let readiness = null;
        if (hasEvidence) {
          const r0 = configs.reduce((s, c) => s + c.baseWeight * c.posteriorMean, 0);
          const points = [];
          if (daysLeft != null) {
            for (let t = 0; t <= daysLeft; t += PROJECTION_WEEK_STEP) {
              const r = r0 + (READINESS_CEILING - r0) * (t / daysLeft);
              points.push({ week: t / PROJECTION_WEEK_STEP, day: t, value: round1(Math.min(READINESS_CEILING, r) * 100) });
            }
            if (points[points.length - 1].day !== daysLeft) {
              points.push({ week: null, day: daysLeft, value: round1(READINESS_CEILING * 100) });
            }
          }
          readiness = {
            estimated: true,
            r0: round4(r0),
            ceiling: READINESS_CEILING,
            pass_threshold: finiteNumber(scoring.official_pass?.average_min) ?? null,
            points,
            note: "此為「依計畫執行」的目標軌道[推估]，非實際分數預測；實際表現仍受當下狀況影響。"
          };
        } else {
          readiness = {
            estimated: false,
            r0: null,
            ceiling: READINESS_CEILING,
            pass_threshold: finiteNumber(scoring.official_pass?.average_min) ?? null,
            points: [],
            note: "尚無作答證據，不給就緒度投影，避免繪製假數據。"
          };
        }
        return {
          method: "adaptive_exam_roadmap",
          deterministic: true,
          countdown: {
            exam_date: examDate,
            days_left: daysLeft,
            today,
            current_phase_id: currentPhaseId
          },
          phases,
          daily_plan: dailyPlan,
          workload_feasibility: workload,
          milestones,
          readiness_projection: readiness,
          personalized,
          assumptions: [
            "本路線圖為計畫性質：分科配額傾向弱科，但不承諾結果，亦不作及格與否的承諾式措辭。",
            `各科後設沿用 Beta(${PRIOR_ALPHA},${PRIOR_BETA}) 先驗加作答證據，小樣本會被先驗收縮。`,
            "里程碑預計日期一律保留 null，僅在能由時間戳測得實際步調時才給，本版不預測日期。",
            "就緒度投影是依計畫執行的目標軌道[推估]，不是實際分數預測。",
            "門檻、題數、權重、考試日全部讀自 config/scoring.json 與 queue，本模組不寫死任何數值。"
          ],
          note: personalized ? null : "目前為通用路線（無作答證據）；完成作答後再進入即轉為個人化配額，系統不繪製假數據。"
        };
      }
      var UNSUPPORTED = [
        { id: "speed", title: "答題速度", available: false, reason: "目前只記錄完成時間，沒有題目顯示時間，也沒有練習回合歸屬；本版不繪製直方圖、不給平均秒數、不做相對快慢推論。" },
        { id: "guess_rate", title: "猜題率", available: false, reason: "沒有單題耗時與信心欄位，無法判斷快答且答對是否屬於猜測。" },
        { id: "mock_timing_drop", title: "時間壓力下正確率掉幅", available: false, reason: "模擬考只持久化整場成績，沒有逐題提交時刻，無法切分前後段勝率。" },
        { id: "recall_curve", title: "遺忘曲線 recall 機率", available: false, reason: "只呈現既有 SRS 的到期、逾期與間隔；不輸出未被系統參數化的 recall 預測。" },
        { id: "kp_stability", title: "考點級穩定度時間序列", available: false, reason: "題級 streak 只適用單題；考點 mastery 為即時計算且不存快照，因此不畫跨日穩定度趨勢。" }
      ];
      module.exports = { weaknessMap, causeCross, commonLosses, blindSpots, trend, weeklyRecipe, studyRhythm, passProbability, examRoadmap, UNSUPPORTED };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/retention.js
  var require_retention = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/retention.js"(exports, module) {
      init_inject();
      var REVIEW_TARGET = 0.8;
      var DEFAULT_EXAM_DATE = "2027-03-06";
      var CURVE_HORIZON_MIN = 120;
      function round8(v) {
        return Math.round(v * 1e8) / 1e8;
      }
      function round4(v) {
        return Math.round(v * 1e4) / 1e4;
      }
      function round3(v) {
        return Math.round(v * 1e3) / 1e3;
      }
      function round2(v) {
        return Math.round(v * 100) / 100;
      }
      function resolveModelParams(weights, scheduler) {
        const valid = Array.isArray(weights) && weights.length === 21 && Number.isFinite(Number(weights[20])) && scheduler === "fsrs";
        if (!valid) {
          return {
            valid: false,
            decay: null,
            factor: null,
            weights_length: Array.isArray(weights) ? weights.length : null,
            reason: "weights_missing_or_scheduler_not_fsrs"
          };
        }
        const decay = -Number(weights[20]);
        const factor = round8(Math.exp(Math.log(0.9) / decay) - 1);
        return { valid: true, decay, factor, weights_length: 21, w20: Number(weights[20]) };
      }
      function retention(elapsedDays, stability, params) {
        if (!params || !params.valid) return null;
        const s = Number(stability);
        if (!Number.isFinite(s) || s <= 0) return null;
        const e = Math.max(0, Number.isFinite(Number(elapsedDays)) ? Number(elapsedDays) : 0);
        return round8(Math.pow(1 + params.factor * e / s, params.decay));
      }
      function daysToRetention(stability, target, params) {
        if (!params || !params.valid) return null;
        const s = Number(stability);
        if (!Number.isFinite(s) || s <= 0 || !Number.isFinite(Number(target)) || target <= 0 || target >= 1) return null;
        return round8(s * (Math.pow(target, 1 / params.decay) - 1) / params.factor);
      }
      function t8Of(stability, params) {
        return daysToRetention(stability, REVIEW_TARGET, params);
      }
      function bandOf(r) {
        if (r == null || !Number.isFinite(Number(r))) return null;
        const v = Number(r);
        if (v >= 0.9) return "solid";
        if (v >= 0.7) return "fair";
        if (v >= 0.5) return "declining";
        return "critical";
      }
      function median(arr) {
        const a = arr.slice().sort((x, y) => x - y);
        const n = a.length;
        if (!n) return null;
        return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
      }
      function stabilityStats(values) {
        const sorted = values.slice().sort((x, y) => x - y);
        if (!sorted.length) return null;
        const med = median(sorted);
        const lo = sorted.filter((v) => v < med);
        const hi = sorted.filter((v) => v > med);
        return {
          min: sorted[0],
          q1: median(lo),
          median: med,
          q3: median(hi),
          max: sorted[sorted.length - 1],
          count: sorted.length
        };
      }
      var EMPIRICAL_BUCKETS = [
        { key: "lt_1d", label: "未滿 1 日", min: 0, max: 1 },
        { key: "d1_3", label: "1–3 日", min: 1, max: 3 },
        { key: "d3_7", label: "3–7 日", min: 3, max: 7 },
        { key: "d7_14", label: "7–14 日", min: 7, max: 14 },
        { key: "gt_14d", label: "14 日以上", min: 14, max: Infinity }
      ];
      function bucketizeAnswers(answers) {
        const tally = {};
        EMPIRICAL_BUCKETS.forEach((b) => {
          tally[b.key] = { n: 0, ok: 0 };
        });
        let totalPairs = 0;
        const map = answers && typeof answers === "object" ? answers : {};
        for (const attempts of Object.values(map)) {
          const list = Array.isArray(attempts && attempts.attempts) ? attempts.attempts : [];
          const sorted = list.slice().sort((a, b) => String(a && a.t || "").localeCompare(String(b && b.t || "")));
          for (let i = 1; i < sorted.length; i++) {
            const prev = sorted[i - 1], cur = sorted[i];
            const gap = (Date.parse(cur && cur.t) - Date.parse(prev && prev.t)) / 864e5;
            if (!Number.isFinite(gap)) continue;
            const bk = EMPIRICAL_BUCKETS.find((b) => gap >= b.min && gap < b.max);
            if (!bk) continue;
            tally[bk.key].n += 1;
            totalPairs += 1;
            if (cur && cur.ok === true) tally[bk.key].ok += 1;
          }
        }
        const buckets = EMPIRICAL_BUCKETS.map((b) => {
          const t = tally[b.key];
          return {
            bucket: b.key,
            label: b.label,
            n: t.n,
            retention: t.n > 0 ? round4(t.ok / t.n) : null,
            later_ok: t.ok,
            has_sample: t.n > 0,
            model_predicted_only: t.n === 0
          };
        });
        return {
          source: "official_answers_adjacent_pairs",
          total_pairs: totalPairs,
          buckets,
          long_term_model_predicted: buckets.slice(2).every((b) => b.n === 0),
          note: "留存定義：同一題相鄰兩筆作答中，後一筆答對（ok=true）的比例；3 日以上各桶目前 n=0，長期遺忘為 FSRS 模型預測，非個人實測。"
        };
      }
      function buildRetentionReport(opts) {
        opts = opts || {};
        const now4 = opts.now instanceof Date && !isNaN(opts.now.getTime()) ? opts.now : /* @__PURE__ */ new Date();
        const nowMs = now4.getTime();
        const srs = opts.srs && typeof opts.srs === "object" ? opts.srs : {};
        const content = opts.content && typeof opts.content === "object" ? opts.content : {};
        const scoring = opts.scoring && typeof opts.scoring === "object" ? opts.scoring : {};
        const answers = opts.answers && typeof opts.answers === "object" ? opts.answers : {};
        const params = resolveModelParams(opts.weights, opts.scheduler);
        const modelAvailable = params.valid;
        const qById = {};
        const officialQ = Array.isArray(content.questions) ? content.questions : [];
        const customQ = Array.isArray(content._customApproved) ? content._customApproved : [];
        for (const q of officialQ.concat(customQ)) {
          if (q && q.id != null) qById[String(q.id)] = q;
        }
        function metaOf(qid) {
          const q = qById[qid] || null;
          const subject = q && q.subject || null;
          const cfgName = scoring.subjects && subject && scoring.subjects[subject] && scoring.subjects[subject].name;
          return {
            subject,
            subject_name: q && q.subject_name || cfgName || subject || "未標科"
          };
        }
        const cards = [];
        for (const [qid, card] of Object.entries(srs)) {
          const c = card || {};
          const fsrs2 = c.fsrs && typeof c.fsrs === "object" ? c.fsrs : {};
          const stability = Number.isFinite(Number(fsrs2.stability)) ? Number(fsrs2.stability) : null;
          const lastReviewMs = Date.parse(fsrs2.last_review || "");
          const hasLast = Number.isFinite(lastReviewMs);
          const rawElapsed = hasLast ? Math.max(0, (nowMs - lastReviewMs) / 864e5) : null;
          const rNow = stability != null && hasLast && modelAvailable ? retention(rawElapsed, stability, params) : null;
          const dueRaw = fsrs2.due || c.due || null;
          const dueMs = dueRaw ? Date.parse(dueRaw) : NaN;
          const overdue = Number.isFinite(dueMs) && dueMs < nowMs;
          const meta = metaOf(qid);
          cards.push({
            qid: String(qid),
            subject: meta.subject,
            subject_name: meta.subject_name,
            stability,
            elapsed_days: rawElapsed == null ? null : round3(rawElapsed),
            r_now: rNow,
            health_band: bandOf(rNow),
            due: dueRaw || null,
            overdue,
            model_unavailable: rNow == null
          });
        }
        const valid = cards.filter((c) => c.r_now != null);
        const bands = { solid: 0, fair: 0, declining: 0, critical: 0 };
        let sumR = 0;
        valid.forEach((c) => {
          bands[c.health_band] = (bands[c.health_band] || 0) + 1;
          sumR += c.r_now;
        });
        const dueCount = cards.filter((c) => !!c.due).length;
        const overdueCount = cards.filter((c) => c.overdue).length;
        const dueNowCount = cards.filter((c) => {
          if (!c.due) return false;
          const ms = Date.parse(c.due);
          return Number.isFinite(ms) && ms <= nowMs;
        }).length;
        const overview = {
          total_cards: cards.length,
          valid_cards: valid.length,
          model_unavailable: cards.length - valid.length,
          avg_r_now: valid.length ? round4(sumR / valid.length) : null,
          bands,
          due_count: dueCount,
          due_now_count: dueNowCount,
          overdue_count: overdueCount
        };
        const stabilities = valid.map((c) => c.stability);
        const st = stabilityStats(stabilities);
        const examDateStr = scoring.exam_date || DEFAULT_EXAM_DATE;
        const examMs = Date.parse(examDateStr);
        const examMsSafe = Number.isFinite(examMs) ? examMs : Date.parse(DEFAULT_EXAM_DATE);
        const daysToExam = round3((examMsSafe - nowMs) / 864e5);
        const horizon = Math.max(CURVE_HORIZON_MIN, Math.ceil(daysToExam) + 1);
        const reps = [];
        if (st && modelAvailable) {
          const defs = [
            { key: "q1", label: "Q1 穩定性", value: st.q1 },
            { key: "median", label: "中位穩定性", value: st.median },
            { key: "q3", label: "Q3 穩定性", value: st.q3 },
            { key: "min_observed", label: "觀測最小 S（參考）", value: st.min },
            { key: "max_observed", label: "觀測最大 S（參考）", value: st.max }
          ];
          for (const def of defs) {
            if (def.value == null || !Number.isFinite(def.value)) continue;
            const points = [];
            for (let t = 0; t <= horizon; t++) points.push({ t, r: retention(t, def.value, params) });
            reps.push({
              key: def.key,
              label: def.label,
              stability: round4(def.value),
              points,
              cross_r09: daysToRetention(def.value, 0.9, params),
              cross_r08: daysToRetention(def.value, REVIEW_TARGET, params)
            });
          }
        }
        const theoretical_curve = {
          model: "fsrs-6",
          model_available: modelAvailable,
          horizon_days: horizon,
          thresholds: { r09: 0.9, r08: REVIEW_TARGET },
          representatives: reps,
          model_predicted: modelAvailable,
          note: modelAvailable ? "理論曲線為 FSRS-6 模型在給定穩定性 S 下的預測；個人實證僅覆蓋未滿 3 日，長期下降段非實測。" : "FSRS 模型權重缺損或引擎非 fsrs，無法繪製理論曲線；下列不提供模型預測值。"
        };
        const noReviewCards = valid.map((c) => {
          const lastReviewMs2 = Date.parse(srs[c.qid] && srs[c.qid].fsrs && srs[c.qid].fsrs.last_review || "");
          const elapsedExam = Number.isFinite(lastReviewMs2) ? Math.max(0, (examMsSafe - lastReviewMs2) / 864e5) : null;
          const rExam = elapsedExam == null ? null : retention(elapsedExam, c.stability, params);
          return {
            qid: c.qid,
            subject: c.subject,
            subject_name: c.subject_name,
            elapsed_exam_days: elapsedExam == null ? null : round3(elapsedExam),
            r_exam: rExam,
            health_band: bandOf(rExam)
          };
        }).filter((c) => c.r_exam != null);
        const examBands = { solid: 0, fair: 0, declining: 0, critical: 0 };
        let sumExam = 0;
        noReviewCards.forEach((c) => {
          examBands[c.health_band] = (examBands[c.health_band] || 0) + 1;
          sumExam += c.r_exam;
        });
        const timely = valid.map((c) => {
          const lastMs2 = Date.parse(srs[c.qid] && srs[c.qid].fsrs && srs[c.qid].fsrs.last_review || "");
          const t8 = t8Of(c.stability, params);
          const suggestedMs = Number.isFinite(lastMs2) && t8 != null ? lastMs2 + t8 * 864e5 : null;
          return {
            qid: c.qid,
            subject_name: c.subject_name,
            t8_days: t8,
            suggested_ms: suggestedMs,
            before_exam: suggestedMs != null && suggestedMs <= examMsSafe
          };
        });
        const beforeCount = timely.filter((x) => x.before_exam).length;
        const timelyReview = {
          threshold: REVIEW_TARGET,
          assumption: "理想情境假設：每張卡在模型 R 降至 0.8 的節點前完成複習，留存視為重置回高位；實際記憶受重複次數、睡眠、壓力與疲勞影響，此為理想情境模型推估，不構成實際表現承諾。",
          valid_cards: valid.length,
          schedulable_before_exam: beforeCount,
          after_exam: valid.length - beforeCount,
          illustrative_coverage: valid.length ? round4(beforeCount / valid.length) : null,
          model_predicted: modelAvailable,
          committal: false
        };
        const exam_projection = {
          exam_date: examDateStr,
          days_to_exam: daysToExam,
          no_review: {
            assumption: "假設自 last_review 起完全不再複習，僅依 FSRS-6 模型外推到考試日；為模型推估，非個人實測、非分數預測。",
            valid_cards: noReviewCards.length,
            avg_r_exam: noReviewCards.length ? round4(sumExam / noReviewCards.length) : null,
            bands: examBands,
            cards: noReviewCards,
            model_predicted: modelAvailable,
            committal: false
          },
          timely_review: timelyReview
        };
        const t8Multiple = modelAvailable ? round4((Math.pow(REVIEW_TARGET, 1 / params.decay) - 1) / params.factor) : null;
        const review_timing = {
          threshold: REVIEW_TARGET,
          formula: modelAvailable ? `FSRS-6：decay=-w[20]=${params.decay}、factor=${params.factor}；t8 = S × (0.8^(1/decay) − 1) / factor ≈ ${t8Multiple} × S；建議日 = last_review + t8` : "FSRS 模型權重缺損或引擎非 fsrs，無法反解 R=0.8 節點；待權重就緒後產生建議複習日。",
          items: valid.map((c) => {
            const lastMs2 = Date.parse(srs[c.qid] && srs[c.qid].fsrs && srs[c.qid].fsrs.last_review || "");
            const t8 = t8Of(c.stability, params);
            const suggestedMs = Number.isFinite(lastMs2) && t8 != null ? lastMs2 + t8 * 864e5 : null;
            const remaining = suggestedMs != null ? round2((suggestedMs - nowMs) / 864e5) : null;
            return {
              qid: c.qid,
              subject: c.subject,
              subject_name: c.subject_name,
              stability: c.stability,
              t8_days: t8,
              suggested_date: suggestedMs != null ? new Date(suggestedMs).toISOString().slice(0, 10) : null,
              remaining_days: remaining,
              urgent: remaining != null && remaining <= 0,
              health_band: c.health_band
            };
          }).sort((a, b) => (a.remaining_days == null ? 1 : 0) - (b.remaining_days == null ? 1 : 0) || (a.remaining_days ?? Infinity) - (b.remaining_days ?? Infinity))
        };
        const empirical = bucketizeAnswers(answers);
        const assumptions = [
          "本頁為純記憶體唯讀分析：不寫入紀錄檔、不送出作答、不更動既有 SRS 排程。",
          `理論遺忘曲線採 FSRS-6 模型 R=(1+factor·t/S)^decay，其中 decay=-w[20]、factor 由 R(S 處單日=0.9) 反推；模型未納入壓力、疲勞、睡眠、情緒與考場干擾等真實變因。`,
          "個人實證只統計官方題 answers 的連續作答成對；變體題不納入；目前 3 日以上各桶 n=0，長期曲線是模型預測，並非已量到的個人長期遺忘率。",
          "留存 R 代表「在該間隔後仍成功回憶的模型機率」，不是考試分數，也不構成通過或上榜的結果承諾。",
          "「及時複習」情境為 R=0.8 前複習即重置留存的理想假設，屬示意推估；實際效果仍以實際複習次數與間隔為準，不構成結果承諾。",
          "健康分帶（solid/fair/declining/critical）依模型即時 R 閾值切分，僅用於排序先後，不代表題目絕對難度。",
          "elapsed 天數以 last_review 至目前的日曆天計算，未對夜間時段、主觀精熟度或重複次數加權。"
        ];
        if (!modelAvailable) {
          assumptions.push("FSRS 模型權重缺損或引擎為 simplified（未取得長度 21 的 fsrs_w 且 scheduler≠fsrs），無法計算模型留存；本報告模型值全部為 null，不作推估。");
        }
        return {
          generated_at: now4.toISOString(),
          model: "fsrs-6",
          model_available: modelAvailable,
          model_params: params,
          thresholds: { band: { solid: 0.9, fair: 0.7, declining: 0.5, critical: 0 }, review_target: REVIEW_TARGET },
          cards,
          overview,
          theoretical_curve,
          exam_projection,
          review_timing,
          empirical,
          assumptions
        };
      }
      module.exports = {
        REVIEW_TARGET,
        resolveModelParams,
        retention,
        t8Of,
        daysToRetention,
        bandOf,
        median,
        stabilityStats,
        bucketizeAnswers,
        buildRetentionReport
      };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/app/englishTokens.js
  var require_englishTokens = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/app/englishTokens.js"(exports, module) {
      init_inject();
      (function(root, factory) {
        const api = factory();
        if (typeof module !== "undefined" && module.exports) module.exports = api;
        else root.TleTokens = api;
      })(typeof window !== "undefined" ? window : globalThis, function() {
        function normalizeApostrophe(s) {
          return String(s).replace(/[‘’]/g, "'");
        }
        function tokenizeEnglish(text) {
          if (text === null || text === void 0) return [];
          let s = normalizeApostrophe(text);
          s = s.replace(/[—–]/g, " ");
          const chunks = s.split(/\s+/).filter(Boolean);
          const out = [];
          for (const raw of chunks) {
            let surface = raw.replace(/^[^A-Za-z'-]+/, "").replace(/[^A-Za-z'-]+$/, "");
            surface = surface.replace(/^'+/, "").replace(/'+$/, "");
            if (!surface) continue;
            if (!/[A-Za-z]/.test(surface)) continue;
            if (!/^[A-Za-z]+(?:['-][A-Za-z]+)*$/.test(surface)) continue;
            out.push({ surface, key: surface.toLowerCase() });
          }
          return out;
        }
        function uniqueByKey(tokens) {
          const seen = /* @__PURE__ */ Object.create(null);
          const out = [];
          (tokens || []).forEach((t) => {
            if (!t || seen[t.key]) return;
            seen[t.key] = true;
            out.push(t);
          });
          return out;
        }
        function tokenizeQuestion(stem, options) {
          const optTokens = {};
          const merged = tokenizeEnglish(stem);
          Object.keys(options || {}).forEach((k) => {
            optTokens[k] = tokenizeEnglish(options[k]);
            optTokens[k].forEach((t) => merged.push(t));
          });
          return { stem: tokenizeEnglish(stem), options: optTokens, all: merged };
        }
        return { tokenizeEnglish, uniqueByKey, tokenizeQuestion, normalizeApostrophe };
      });
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/wordbook.js
  var require_wordbook = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/wordbook.js"(exports, module) {
      init_inject();
      var fs = require_fs();
      var path = require_path_browserify();
      var { tokenizeEnglish } = require_englishTokens();
      function mulberry322(seed) {
        let a = (Number(seed) || 0) >>> 0;
        return function() {
          a |= 0;
          a = a + 1831565813 | 0;
          let t = Math.imul(a ^ a >>> 15, 1 | a);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
      }
      function shuffle(rng, arr) {
        const a = Array.isArray(arr) ? arr.slice() : [];
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      }
      function normalizeKey(word) {
        return String(word == null ? "" : word).trim().toLowerCase();
      }
      function blankSentence(sentence, key) {
        const toks = tokenizeEnglish(sentence);
        let replaced = false;
        const rendered = toks.map((t) => {
          if (!replaced && t.key === key) {
            replaced = true;
            return "______";
          }
          return t.surface;
        }).join(" ");
        return replaced ? rendered : null;
      }
      function parseDefinition(entry) {
        if (!entry || typeof entry !== "object") return null;
        const phonetic = entry.phonetic || Array.isArray(entry.phonetics) && entry.phonetics.map((p2) => p2 && p2.text).filter(Boolean)[0] || null;
        const meanings = (Array.isArray(entry.meanings) ? entry.meanings : []).slice(0, 3).map((m) => ({
          pos: m.partOfSpeech || null,
          definition: Array.isArray(m.definitions) && m.definitions[0] && m.definitions[0].definition || null
        })).filter((x) => !!x.definition);
        if (!phonetic && !meanings.length) return null;
        return { phonetic, meanings, source: "dictionaryapi.dev", retrieved: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) };
      }
      async function defaultFetchDefinition(word) {
        const url = "https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word);
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3500);
        try {
          if (typeof fetch !== "function") return null;
          const res = await fetch(url, { signal: ctrl.signal, headers: { "Accept": "application/json" } });
          if (!res.ok) return null;
          const data = await res.json();
          return parseDefinition(Array.isArray(data) ? data[0] : null);
        } catch (e) {
          return null;
        } finally {
          clearTimeout(timer);
        }
      }
      function defaultData() {
        return { schema_version: "1.0", updated_at: null, words: [] };
      }
      var WordbookStore = class {
        /**
         * @param {string} rootDir 專案根目錄（紀錄/wordbook.json 位於其下）
         * @param {object} [opts]
         * @param {function} [opts.fetchFn] 注入釋義查詢（測試用 stub；預設走 dictionaryapi.dev）
         */
        constructor(rootDir, opts = {}) {
          this.rootDir = rootDir;
          this.recordDir = import_process.default.env.TLE_RECORD_DIR || path.join(rootDir, "紀錄");
          this.file = path.join(this.recordDir, "wordbook.json");
          this.fetchFn = typeof opts.fetchFn === "function" ? opts.fetchFn : defaultFetchDefinition;
          this.zhDict = this.loadZhDict();
          this.data = defaultData();
          this.load();
        }
        // 載入本地英漢字典；檔案缺損／不存在 → null（不影響英文釋義與作答）
        loadZhDict() {
          try {
            const p2 = path.join(this.rootDir, "data", "wordbook_zh.json");
            const j = JSON.parse(fs.readFileSync(p2, "utf8"));
            return j && j.entries && typeof j.entries === "object" ? j : null;
          } catch (e) {
            console.error("[wordbook] 離線英漢字典載入失敗：" + e.message);
            return null;
          }
        }
        /**
         * 離線查中文解釋（不需連網）；查無此字回 null，由前端改顯示英文釋義，絕不捏造。
         * @returns {{glosses:string[],phonetic:?string,source:string,license:?string,possessive_base:?string}|null}
         */
        lookupZh(word) {
          if (!this.zhDict) return null;
          const key = normalizeKey(word);
          const e = this.zhDict.entries[key];
          if (!e || !Array.isArray(e.zh) || !e.zh.length) return null;
          return {
            glosses: e.zh,
            phonetic: e.phonetic || null,
            source: this.zhDict.source || "ECDICT",
            license: this.zhDict.license || null,
            possessive_base: e.possessive_base || null
          };
        }
        load() {
          try {
            if (fs.existsSync(this.file)) {
              const parsed = JSON.parse(fs.readFileSync(this.file, "utf8"));
              this.data = Object.assign(defaultData(), parsed);
              if (!Array.isArray(this.data.words)) this.data.words = [];
            } else {
              this.save();
            }
          } catch (e) {
            console.error("[wordbook] wordbook.json 讀取失敗，改用空白骨架：" + e.message);
            this.data = defaultData();
            this.save();
          }
        }
        // 原子寫入：先寫暫存檔再 rename；與 store.js 同模式，中斷不會留下半筆 JSON
        save() {
          if (!fs.existsSync(this.recordDir)) fs.mkdirSync(this.recordDir, { recursive: true });
          this.data.updated_at = (/* @__PURE__ */ new Date()).toISOString();
          const tmp = path.join(this.recordDir, ".wordbook.tmp");
          fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), "utf8");
          fs.renameSync(tmp, this.file);
        }
        get() {
          return this.data;
        }
        find(key) {
          return this.data.words.find((w) => w.word === key) || null;
        }
        /** 清單摘要（供 GET /api/wordbook）；sort=alpha 依字母，預設新增時間由新到舊 */
        list(sort) {
          const items = this.data.words.map((e) => this.summarize(e));
          if (sort === "alpha") items.sort((a, b) => a.word.localeCompare(b.word));
          else items.sort((a, b) => String(b.added_at || "").localeCompare(String(a.added_at || "")));
          return items;
        }
        summarize(e) {
          const qids = new Set((e.contexts || []).map((c) => c.qid).filter(Boolean));
          const st = e.quiz_stats || { attempts: 0, correct: 0, last_result: null };
          return {
            word: e.word,
            added_at: e.added_at,
            context_count: (e.contexts || []).length,
            qid_count: qids.size,
            contexts: e.contexts || [],
            definition: e.definition,
            zh: this.lookupZh(e.word),
            // 離線中文解釋（讀取時合併，不寫入 wordbook.json）
            mastered: !!e.mastered,
            quiz_stats: st,
            accuracy: st.attempts > 0 ? Math.round(st.correct / st.attempts * 1e3) / 10 : null
          };
        }
        /**
         * 新增單字；重複 key 不重複建檔，只追加不重複的 context
         * @returns {{ok:boolean,added_new:boolean,entry:object}}
         */
        add({ word, qid, sentence }) {
          const key = normalizeKey(word);
          if (!key) return { ok: false, error: "word 不可為空" };
          let e = this.find(key);
          let addedNew = false;
          if (!e) {
            e = {
              word: key,
              added_at: (/* @__PURE__ */ new Date()).toISOString(),
              contexts: [],
              definition: null,
              mastered: false,
              quiz_stats: { attempts: 0, correct: 0, last_result: null }
            };
            this.data.words.push(e);
            addedNew = true;
          }
          const ctx = { qid: qid || null, sentence: String(sentence || ""), t: (/* @__PURE__ */ new Date()).toISOString() };
          const dup = e.contexts.some((c) => c.qid === ctx.qid && c.sentence === ctx.sentence);
          if (!dup) {
            e.contexts.push(ctx);
            if (e.contexts.length > 30) e.contexts = e.contexts.slice(-30);
          }
          this.save();
          if (!e.definition) this.enrichDefinition(key).catch(() => {
          });
          return { ok: true, added_new: addedNew, entry: this.summarize(e) };
        }
        async enrichDefinition(key) {
          const e = this.find(key);
          if (!e || e.definition) return;
          const def = await this.fetchFn(key);
          if (def) {
            e.definition = def;
            this.save();
          }
        }
        /** 移除單字（前端再點已標記詞時呼叫） */
        remove(word) {
          const key = normalizeKey(word);
          const idx = this.data.words.findIndex((w) => w.word === key);
          if (idx < 0) return { ok: false, removed: false, error: "單字不存在" };
          this.data.words.splice(idx, 1);
          this.save();
          return { ok: true, removed: true, word: key };
        }
        /** 已熟開關；已熟移出挖空抽考池，可隨時取消回到池中 */
        setMastered(word, mastered) {
          const key = normalizeKey(word);
          const e = this.find(key);
          if (!e) return { ok: false, error: "單字不存在" };
          e.mastered = !!mastered;
          this.save();
          return { ok: true, entry: this.summarize(e) };
        }
        /** 挖空作答計分：picked 與 key 比對；更新 quiz_stats */
        recordQuiz(word, picked) {
          const key = normalizeKey(word);
          const e = this.find(key);
          if (!e) return { ok: false, error: "單字不存在" };
          const ok = normalizeKey(picked) === key;
          e.quiz_stats.attempts += 1;
          if (ok) e.quiz_stats.correct += 1;
          e.quiz_stats.last_result = ok;
          this.save();
          return { ok: true, word: key, picked: normalizeKey(picked), correct: ok, quiz_stats: e.quiz_stats };
        }
        /**
         * 產生一題挖空四選一：
         *   候選池＝未熟單字；固定種子洗牌；目標詞取第一張；干擾項由其他未熟單字隨機取 3 個。
         *   已熟單字不進池；候選不足 4 個時如實回傳選項數量與 note，不造假選項。
         */
        quiz(seed) {
          const pool = this.data.words.filter((w) => !w.mastered);
          if (!pool.length) {
            return { ok: false, reason: "empty_pool", message: "單詞本尚未加入未熟單字，請先在英語題點詞收藏。" };
          }
          const rng = mulberry322(seed);
          const chosen = shuffle(rng, pool)[0];
          const ctx = (chosen.contexts || [])[0] || { qid: null, sentence: chosen.word };
          const sentence = ctx.sentence || chosen.word;
          const blanked = blankSentence(sentence, chosen.word);
          const hasBlank = !!blanked;
          const displaySentence = blanked || sentence;
          const others = this.data.words.filter((w) => w.word !== chosen.word && !w.mastered);
          const distractors = shuffle(rng, others).slice(0, 3).map((w) => w.word);
          const options = shuffle(rng, [chosen.word, ...distractors]);
          return {
            ok: true,
            seed: seed >>> 0,
            answer: chosen.word,
            qid: ctx.qid || null,
            sentence,
            blanked: displaySentence,
            has_blank: hasBlank,
            options,
            pool_size: pool.length,
            distractors,
            // 干擾項字串清單（不含正解）
            distractor_count: distractors.length,
            quiz_stats: chosen.quiz_stats
          };
        }
      };
      module.exports = {
        WordbookStore,
        mulberry32: mulberry322,
        shuffle,
        normalizeKey,
        blankSentence,
        parseDefinition,
        defaultData
      };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/track.js
  var require_track = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/track.js"(exports, module) {
      init_inject();
      var __dirname = "/kbg/server";
      var fs = require_fs();
      var path = require_path_browserify();
      var rootDir = path.join(__dirname, "..");
      var recordDir = () => import_process.default.env.TLE_RECORD_DIR || path.join(rootDir, "紀錄");
      var TRACKS = { english: { id: "english", lang: "英語", name: "外國語（英語）" }, japanese: { id: "japanese", lang: "日語", name: "外國語（日語）" } };
      var cur = null;
      function readSaved() {
        try {
          const j = JSON.parse(fs.readFileSync(path.join(recordDir(), "track.json"), "utf8"));
          if (j && TRACKS[j.track]) return { track: j.track, chosen: true, at: j.at || null };
        } catch (e) {
        }
        return { track: "english", chosen: false, at: null };
      }
      function state() {
        if (!cur) cur = readSaved();
        return cur;
      }
      function id() {
        return state().track;
      }
      function isJa() {
        return id() === "japanese";
      }
      function info() {
        const s = state();
        const saved = readSaved();
        return Object.assign({}, TRACKS[s.track], { chosen: saved.chosen, saved: saved.track, relaunch_needed: saved.track !== s.track });
      }
      function save(track) {
        if (!TRACKS[track]) throw new Error("不支援的科別");
        fs.mkdirSync(recordDir(), { recursive: true });
        const f = path.join(recordDir(), "track.json");
        const tmp = f + ".tmp";
        fs.writeFileSync(tmp, JSON.stringify({ track, at: (/* @__PURE__ */ new Date()).toISOString() }), "utf8");
        fs.renameSync(tmp, f);
        return info();
      }
      var ja = null;
      function jaData() {
        if (ja) return ja;
        try {
          ja = JSON.parse(fs.readFileSync(path.join(rootDir, "data", "japanese_v1.json"), "utf8"));
        } catch (e) {
          console.error("[日語] 題庫讀取失敗：" + e.message);
          ja = null;
        }
        return ja;
      }
      var jaTeach = null;
      function teachItems() {
        if (!isJa()) return {};
        if (jaTeach) return jaTeach;
        try {
          jaTeach = JSON.parse(fs.readFileSync(path.join(rootDir, "data", "teaching_ja_v1.json"), "utf8")).items || {};
        } catch (e) {
          console.error("[日語] 考點速懂讀取失敗：" + e.message);
          jaTeach = {};
        }
        return jaTeach;
      }
      function applyContent(content) {
        if (!isJa() || !content) return content;
        const d = jaData();
        if (!d || !d.main) return content;
        const clone = (x) => JSON.parse(JSON.stringify(x));
        content.questions = (content.questions || []).filter((q) => q.subject !== "english").concat(clone(d.main.questions));
        content.knowledge_points = (content.knowledge_points || []).filter((k) => k.subject !== "english").concat(clone(d.main.knowledge_points));
        content.cards = (content.cards || []).filter((c) => c.subject !== "english").concat(clone(d.main.cards));
        content.track = "japanese";
        return content;
      }
      function applyPast(raw) {
        if (!isJa() || !raw || !Array.isArray(raw.papers)) return raw;
        const d = jaData();
        if (!d || !d.past) return raw;
        raw.papers = raw.papers.filter((p2) => p2.subject_code !== "0401").concat(JSON.parse(JSON.stringify(d.past.papers)));
        return raw;
      }
      function applyMustRead(data) {
        if (!isJa() || !data || !Array.isArray(data.subjects)) return data;
        const d = jaData();
        if (!d || !d.must_read) return data;
        const i = data.subjects.findIndex((x) => x.id === "english");
        const ja2 = JSON.parse(JSON.stringify(d.must_read));
        if (i >= 0) data.subjects[i] = ja2;
        else data.subjects.push(ja2);
        return data;
      }
      function applyTopics(data) {
        if (!isJa() || !data || !Array.isArray(data.topics)) return data;
        const d = jaData();
        if (!d || !d.topics) return data;
        data.topics = data.topics.filter((t) => t.subject !== "english").concat(JSON.parse(JSON.stringify(d.topics)));
        return data;
      }
      var KEEP = /* @__PURE__ */ new Set([
        "stem",
        "options",
        "passage",
        "paras",
        "text",
        "explanation",
        "point",
        "steps",
        "contrast",
        "memo",
        "summary",
        "body",
        "front",
        "back",
        "sentence",
        "question",
        "sentence_text",
        "answer_text",
        "word",
        "meaning"
      ]);
      var PAIRS = [["外語領隊人員（英語）", "外語領隊人員（日語）"], ["外語領隊人員(英語)", "外語領隊人員(日語)"], ["外國語（英語）", "外國語（日語）"], ["外語領隊（英語）", "外語領隊（日語）"], ["外國語・英語", "外國語・日語"], ["英語", "日語"]];
      function text(s) {
        let t = String(s);
        for (const [a, b] of PAIRS) t = t.split(a).join(b);
        return t;
      }
      function localize(obj, key) {
        if (!isJa()) return obj;
        if (typeof obj === "string") return KEEP.has(key) ? obj : obj.indexOf("英語") >= 0 ? text(obj) : obj;
        if (Array.isArray(obj)) {
          if (KEEP.has(key)) return obj;
          return obj.map((x) => localize(x, key));
        }
        if (obj && typeof obj === "object") {
          if (KEEP.has(key)) return obj;
          const out = {};
          for (const k of Object.keys(obj)) out[k] = localize(obj[k], k);
          return out;
        }
        return obj;
      }
      var HIDE_CSS = '<style id="trackJa">[data-goto="wordbook"],[data-go="wordbook"],[data-rail="wordbook"],[data-view="wordbook"],[data-key="wordbook"],[data-to="wordbook"],.track-en-only{display:none!important}</style>';
      function staticText(rel, src) {
        const r = String(rel).replace(/\\/g, "/");
        if (!/^app\//.test(r) || !/\.(js|html)$/i.test(r)) return null;
        const tag = `<script>window.TLE_TRACK=${JSON.stringify(id())};<\/script>`;
        if (!isJa()) return /index\.html$/i.test(r) ? src.replace("</head>", tag + "</head>") : null;
        let t = text(src);
        if (/index\.html$/i.test(r)) t = t.replace("</head>", tag + HIDE_CSS + "</head>");
        return t;
      }
      function jaWords(items) {
        const out = [];
        const seen = /* @__PURE__ */ new Set();
        for (const [qid, it] of Object.entries(items)) {
          if (!/-japanese-|-0402-/.test(qid) || !it || !it.point || it.cat === "reading") continue;
          const m = String(it.point).match(/^([^＝（(]{1,24}?)\s*＝\s*(.+)$/);
          if (!m || !/[぀-ヿ一-鿿]/.test(m[1])) continue;
          const key = m[1].trim();
          if (seen.has(key)) continue;
          seen.add(key);
          out.push({ text: key, meaning: m[2], qid, single: !/[～~]/.test(key), memo: it.memo || "", cat: it.cat || "" });
        }
        return out;
      }
      module.exports = { id, isJa, info, save, applyContent, applyPast, applyMustRead, applyTopics, teachItems, localize, text, staticText, jaWords, TRACKS };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/enrich.js
  var require_enrich = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/enrich.js"(exports, module) {
      init_inject();
      var __dirname = "/kbg/server";
      var fs = require_fs();
      var fsp = fs.promises;
      var path = require_path_browserify();
      var MARKER = "（依官方原文摘要）";
      var MIN_BODY = 150;
      var MAX_BODY = 300;
      var RECHECK_DAYS = 90;
      var DEFAULT_TIMEOUT_MS = 2e4;
      var DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
      var REQUIRED_FIELDS = [
        "source_url",
        "source_type",
        "publisher",
        "retrieved_at",
        "quote",
        "verified_by",
        "verified_at",
        "status",
        "version_note"
      ];
      var NAV_STOPWORDS = [
        "您的瀏覽器",
        "不支援javascript",
        "不支援JavaScript",
        "不支援script",
        "跳到主要內容",
        "網站導覽",
        "會員登入",
        "小字型",
        "中字型",
        "大字型",
        "整合查詢",
        "最新訊息",
        "中央法規",
        "司法解釋",
        "條約協定",
        "兩岸協議",
        "綜合查詢",
        "跨機關檢索",
        "熱門法規",
        "相關連結",
        "功能列",
        "點此回到",
        "建議瀏覽器",
        "版權所有",
        "服務電話",
        "傳真號碼",
        "電子郵件",
        "主辦單位",
        "執行單位",
        "Cookie",
        "知道了",
        "位置資訊",
        "展開選單",
        "每頁顯示",
        "第一頁",
        "上一頁",
        "下一頁",
        "最末頁",
        "頁次",
        "總筆數",
        "熱門搜尋",
        ":::",
        "加入資料夾",
        "友善列印",
        "所有條文",
        "修正日期：",
        "法規類別：",
        "編章節",
        "條號查詢",
        "條文檢索",
        "授權子法",
        "沿革",
        "立法歷程",
        "請先至你的瀏覽器",
        "系統閒置",
        "建議使用",
        "螢幕解析度",
        "註冊帳號",
        "登入系統",
        "重設密碼",
        "報名操作指引",
        "功能選單",
        "回考選部首頁",
        "Ctrl+P",
        "Adobe Reader",
        "考畢試題說明",
        "按Enter",
        "Alt+左方向鍵",
        "字級",
        "回到上一頁",
        "列印可使用",
        "IE6",
        "FB分享",
        "line分享",
        "Facebook分享",
        "我要申訴",
        "諮詢專線",
        "聯絡地址",
        "聯絡電話",
        "營業時間",
        "傳真："
      ];
      function nowIso() {
        const d = /* @__PURE__ */ new Date();
        const pad = (n) => String(n).padStart(2, "0");
        return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()) + "+08:00";
      }
      function bumpVersion(v) {
        if (typeof v !== "string" || !v.trim()) return "1.0.1";
        const m = v.match(/\.(\d+)$/);
        if (m) return v.slice(0, m.index) + "." + (parseInt(m[1], 10) + 1);
        return v + ".1";
      }
      function hostOf(url) {
        try {
          return new URL(url).host;
        } catch (_) {
          return "";
        }
      }
      function hostMatchesDomain(host, domain) {
        if (!host || !domain) return false;
        const h = host.toLowerCase(), d = domain.toLowerCase();
        return h === d || h.endsWith("." + d);
      }
      function clipTo(s, n) {
        if (!s || s.length <= n) return s || "";
        const cut = s.slice(0, n);
        const last = Math.max(
          cut.lastIndexOf("。"),
          cut.lastIndexOf("；"),
          cut.lastIndexOf("，"),
          cut.lastIndexOf("、"),
          cut.lastIndexOf(" ")
        );
        return last > 60 ? cut.slice(0, last + 1) : cut;
      }
      function decodeEntities(s) {
        return String(s || "").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, "“”");
      }
      function cleanHtml(html) {
        let s = String(html || "");
        s = s.replace(/<script[\s\S]*?<\/script>/gis, " ");
        s = s.replace(/<style[\s\S]*?<\/style>/gis, " ");
        s = s.replace(/<(td|th|p|li|h[1-6]|div|br|tr|article|section|option|dt|dd)[^>]*>/gi, "\n");
        s = s.replace(/<[^>]+>/g, " ");
        s = decodeEntities(s);
        return s.split(/\r?\n/).map((l) => l.replace(/[\t　 ]+/g, " ").trim()).filter(Boolean);
      }
      function isNavLine(line) {
        if (line.length <= 4) return true;
        return NAV_STOPWORDS.some((w) => line.includes(w));
      }
      function splitLawUnits(lines) {
        const text = lines.filter((l) => !isNavLine(l)).join("\n");
        const re = /第\s*([0-9]+|[一二三四五六七八九十百]+)\s*條/g;
        const units = [];
        let m, last = null;
        while ((m = re.exec(text)) !== null) {
          if (last) {
            last.body = text.slice(last.end, m.index).replace(/\s+/g, " ").trim();
            if (last.head.length + last.body.length >= 25) {
              units.push({ head: last.head.replace(/\s+/g, ""), text: (last.head + " " + last.body).trim(), body: last.body });
            }
          }
          last = { head: m[0], start: m.index, end: re.lastIndex, body: "" };
        }
        if (last) {
          last.body = text.slice(last.end).replace(/\s+/g, " ").trim();
          if (last.head.length + last.body.length >= 25) {
            units.push({ head: last.head.replace(/\s+/g, ""), text: (last.head + " " + last.body).trim(), body: last.body });
          }
        }
        return units;
      }
      function splitTextUnits(lines) {
        return lines.filter((l) => !isNavLine(l) && l.length >= 10).map((l) => ({ head: "", text: l.replace(/\s+/g, " ").trim(), body: l.replace(/\s+/g, " ").trim() }));
      }
      function scoreUnit(unit, question, keywords) {
        let score = 0;
        const text = unit.text;
        (keywords || []).forEach((k) => {
          if (k && text.includes(k)) score += 2;
        });
        (question.kp || []).forEach((k) => {
          if (k && text.includes(k)) score += 3;
        });
        const stem = String(question.stem || "");
        stem.split(/[，。、；：？！,.;:?\s（）()「」『』]/).filter((t) => t.length >= 2).forEach((t) => {
          if (text.includes(t)) score += 1;
        });
        return score;
      }
      function parseLawMeta(lines, source) {
        const joined = lines.join(" ");
        const out = { law_title: source.law_meta && source.law_meta.law_title || "", revised_roc: "", revised_iso: "" };
        const tm = joined.match(/法規名稱[：:]\s*([^\s　]+)/);
        if (tm) out.law_title = tm[1];
        const dm = joined.match(/修正日期[：:]\s*民國\s*(\d+)\s*年\s*(\d+)\s*月\s*(\d+)\s*日/);
        if (dm) {
          const rocY = parseInt(dm[1], 10);
          out.revised_roc = "民國" + rocY + "年" + dm[2] + "月" + dm[3] + "日";
          const pad = (n) => String(n).padStart(2, "0");
          out.revised_iso = 1911 + rocY + "-" + pad(parseInt(dm[2], 10)) + "-" + pad(parseInt(dm[3], 10));
        }
        return out;
      }
      function createRuntime(deps) {
        deps = deps || {};
        const rootDir = deps.rootDir || path.join(__dirname, "..");
        const contentPath = deps.contentPath || path.join(rootDir, "data", "content.json");
        const sourcesPath = deps.sourcesPath || path.join(rootDir, "config", "sources.json");
        const rt = {
          candidates: /* @__PURE__ */ new Map(),
          // cardId → pending/rejected 候選卡（執行期快取，未採納不入 content.json）
          jar: /* @__PURE__ */ new Map(),
          // host → Cookie 字串（評量系統需工作階段）
          runFailures: [],
          // 最近一次 candidates 抓取失敗紀錄（audit 用）
          _sourcesCfg: null,
          _contentCache: null,
          sourcesCfg() {
            if (rt._sourcesCfg) return rt._sourcesCfg;
            if (deps.sources && Array.isArray(deps.sources.sources)) {
              rt._sourcesCfg = deps.sources;
              return rt._sourcesCfg;
            }
            rt._sourcesCfg = JSON.parse(fs.readFileSync(sourcesPath, "utf8"));
            return rt._sourcesCfg;
          },
          defaultContent() {
            return {
              schema_version: "1.0",
              content_version: "",
              built_at: nowIso(),
              questions: [],
              knowledge_points: [],
              cards: []
            };
          },
          async loadContent() {
            if (deps.content && Array.isArray(deps.content.cards)) {
              rt._contentCache = JSON.parse(JSON.stringify(deps.content));
              return rt._contentCache;
            }
            if (!fs.existsSync(contentPath)) return rt.defaultContent();
            try {
              const data = JSON.parse(await fsp.readFile(contentPath, "utf8"));
              if (!Array.isArray(data.cards)) data.cards = [];
              if (!Array.isArray(data.questions)) data.questions = [];
              rt._contentCache = data;
              return data;
            } catch (e) {
              try {
                await fsp.copyFile(contentPath, contentPath + ".corrupt-" + Date.now());
              } catch (_) {
              }
              return rt.defaultContent();
            }
          },
          /** 原子寫入：先備份 .bak → 寫 .tmp → rename 覆蓋。 */
          async saveAtomic(data) {
            await fsp.mkdir(path.dirname(contentPath), { recursive: true });
            if (fs.existsSync(contentPath)) await fsp.copyFile(contentPath, contentPath + ".bak");
            const tmp = contentPath + ".tmp";
            await fsp.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
            try {
              await fsp.rename(tmp, contentPath);
            } catch (_) {
              try {
                await fsp.unlink(contentPath);
              } catch (_2) {
              }
              await fsp.rename(tmp, contentPath);
            }
            rt._contentCache = data;
          },
          async findQuestion(qid) {
            if (typeof deps.getQuestion === "function") {
              const q = await deps.getQuestion(qid);
              if (q) return q;
            }
            const content = await rt.loadContent();
            return (content.questions || []).find((q) => q.id === qid) || null;
          },
          /* ---------- 網路 ---------- */
          async defaultFetchText(url, opts) {
            opts = opts || {};
            const headers = { "User-Agent": DEFAULT_UA, "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8" };
            if (opts.referer) headers.Referer = opts.referer;
            const h = hostOf(url);
            if (rt.jar.get(h)) headers.Cookie = rt.jar.get(h);
            const resp = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS) });
            const sc = typeof resp.headers.getSetCookie === "function" ? resp.headers.getSetCookie() : [];
            if (sc.length) {
              const pairs = sc.map((c) => c.split(";")[0]).filter(Boolean);
              if (pairs.length) rt.jar.set(h, pairs.join("; "));
            }
            const text = await resp.text();
            const blocked = /不正確之路徑操作順序/.test(text);
            return {
              ok: resp.ok && !blocked,
              status: resp.status,
              contentType: resp.headers.get("content-type") || "",
              url: resp.url,
              text,
              bytes: import_buffer.Buffer.byteLength(text, "utf8"),
              blocked
            };
          },
          async defaultFetchHead(url, opts) {
            opts = opts || {};
            try {
              const headers = { "User-Agent": DEFAULT_UA };
              if (opts.referer) headers.Referer = opts.referer;
              const h = hostOf(url);
              if (rt.jar.get(h)) headers.Cookie = rt.jar.get(h);
              const resp = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS) });
              const text = resp.status === 200 ? await resp.text() : "";
              const blocked = /不正確之路徑操作順序/.test(text);
              return {
                ok: resp.ok && !blocked,
                status: resp.status,
                bytes: import_buffer.Buffer.byteLength(text, "utf8"),
                contentType: resp.headers.get("content-type") || ""
              };
            } catch (e) {
              return { ok: false, status: 0, error: e && e.message };
            }
          },
          async fetchSource(source) {
            const fetcher = deps.fetchText || rt.defaultFetchText;
            let raw;
            try {
              raw = await fetcher(source.url, { source, referer: source.referer, needsSession: !!source.needs_session });
            } catch (e) {
              return {
                ok: false,
                status: 0,
                bytes: 0,
                reason: "連線失敗：" + (e && e.message ? e.message : String(e))
              };
            }
            let r;
            if (typeof raw === "string") {
              r = {
                ok: true,
                status: 200,
                text: raw,
                url: source.url,
                contentType: "text/html; charset=utf-8",
                bytes: import_buffer.Buffer.byteLength(raw, "utf8")
              };
            } else {
              r = raw || {};
              if (typeof r.text !== "string" && typeof r.body === "string") r.text = r.body;
            }
            if (!r.text) r.text = "";
            if (r.ok === void 0) r.ok = r.status >= 200 && r.status < 400;
            if (!r.ok) {
              return {
                ok: false,
                status: r.status,
                bytes: r.bytes,
                reason: r.blocked ? "未取得工作階段，伺服器回傳導頁錯誤頁" : r.error || "HTTP " + r.status
              };
            }
            const lines = cleanHtml(r.text);
            const units = source.method === "html_law" ? splitLawUnits(lines) : splitTextUnits(lines);
            const lawMeta = source.method === "html_law" ? parseLawMeta(lines, source) : null;
            return {
              ok: true,
              status: r.status || 200,
              contentType: r.contentType || "text/html",
              url: r.url || source.url,
              bytes: r.bytes || import_buffer.Buffer.byteLength(r.text, "utf8"),
              units,
              lawMeta
            };
          },
          /* ---------- 候選卡組裝（第一層：一級來源；第二層：交叉驗證） ---------- */
          buildCard(source, fetched, question) {
            const keywords = (source.keywords || {})[question.subject] || [];
            const budget = MAX_BODY - MARKER.length;
            const scored = fetched.units.map((u) => ({ unit: u, score: scoreUnit(u, question, keywords) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
            const chosen = [];
            const heads = [];
            let total = 0;
            for (const item of scored) {
              let piece = item.unit.text.replace(/\s+/g, " ").trim();
              if (piece.length < 20) continue;
              if (chosen.length === 0 && piece.length > budget) {
                piece = clipTo(piece, budget);
              } else if (total + piece.length > budget) {
                piece = clipTo(piece, budget - total);
                if (piece.length < 30) break;
              }
              chosen.push(piece);
              if (item.unit.head) heads.push(item.unit.head);
              total += piece.length;
              if (total >= MIN_BODY) break;
            }
            if (total < MIN_BODY) return null;
            if (total > budget) chosen[chosen.length - 1] = clipTo(
              chosen[chosen.length - 1],
              budget - (total - chosen[chosen.length - 1].length)
            );
            let summary = chosen.join("；").replace(/；+/g, "；").trim();
            if (!/[。；]$/.test(summary)) summary += "。";
            if (source.method === "html_list") {
              const joined = chosen.join("");
              const kpHit = (question.kp || []).some((k) => k && k.length >= 3 && joined.includes(k));
              const procHit = /(試題|答案|更正答案|統計|報考|及格|評量|筆試|口試|公告)/.test(joined) && (question.kp || []).some((k) => /(試題|答案|統計|評量|考試|報考|及格|題庫|歷年)/.test(k));
              if (!kpHit && !procHit) return null;
            }
            let best = scored[0].unit;
            if (source.method === "html_list") {
              const hit = scored.find((x) => /(pdf|試題|答案|更正|統計|測驗|報考|及格|年)/i.test(x.unit.body || ""));
              if (hit) best = hit.unit;
            }
            const quote = (best.head ? best.head + "：" : "") + (best.body || best.text).slice(0, 120);
            const clue = keywords.find((k) => (question.stem || "").includes(k)) || (question.kp || [])[0] || "官方資料";
            const lawTitle = fetched.lawMeta && fetched.lawMeta.law_title || "";
            const sourceLabel = source.method === "html_law" ? lawTitle || source.name : source.name.replace(/—.*$/, "");
            const title = ((heads[0] ? heads[0] + "｜" : "") + sourceLabel + "｜" + clue).slice(0, 60);
            const now4 = nowIso();
            const lawMeta = fetched.lawMeta;
            const isLaw = source.method === "html_law";
            const version_note = isLaw ? "條號 " + (heads.join("、") || "見原文") + "｜《" + (lawMeta.law_title || source.name) + "》最近修正：" + (lawMeta.revised_roc || "日期待查") : "非法規類，無條號；一級來源：" + source.publisher;
            return {
              id: "ec_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8),
              title,
              body: summary + MARKER,
              source_url: fetched.url,
              source_name: source.name,
              source_type: source.source_type || "official",
              publisher: source.publisher,
              retrieved_at: now4,
              fetched_at: now4,
              quote,
              verified_by: "自動第一層：官方一級來源原文節選（enrich.fetchText）",
              verified_at: now4,
              status: "pending",
              version_note,
              origin: source.origin,
              subject: question.subject,
              question_ids: [question.id],
              cross_sources: [],
              field_diff: [],
              _score: scored.reduce((s, x) => s + x.score, 0),
              _sourceId: source.id,
              _isLaw: isLaw,
              _lawMeta: lawMeta,
              _heads: heads
            };
          },
          /** 第二層：同主題 ≥2 個獨立網域 → 最高分者升為 cross-checked，其餘掛 cross_sources。 */
          applyCrossCheck(cards) {
            const groups = /* @__PURE__ */ new Map();
            cards.forEach((c) => {
              const kw = (c.title.split("｜").pop() || "").slice(0, 12);
              const key = c.subject + "|" + kw;
              if (!groups.has(key)) groups.set(key, []);
              groups.get(key).push(c);
            });
            groups.forEach((list) => {
              const domains = new Set(list.map((c) => hostOf(c.source_url)));
              if (list.length >= 2 && domains.size >= 2) {
                list.sort((a, b) => b._score - a._score);
                const primary = list[0];
                primary.status = "cross-checked";
                primary.verified_by = "自動第二層：" + domains.size + " 個獨立官方網域交叉比對（enrich）";
                const seenDomains = /* @__PURE__ */ new Set([hostOf(primary.source_url)]);
                const independent = [];
                list.slice(1).forEach((c) => {
                  const d = hostOf(c.source_url);
                  if (!seenDomains.has(d)) {
                    seenDomains.add(d);
                    independent.push(c);
                  }
                });
                primary.cross_sources = independent.map((c) => ({
                  source_url: c.source_url,
                  publisher: c.publisher,
                  source_type: c.source_type,
                  quote: c.quote,
                  verified_at: c.verified_at
                }));
                primary.field_diff = [{
                  type: "cross_source_excerpt",
                  note: "交叉來源分別節選自不同官方網域；若發現數值/日期不一致，以最新官方版本為準，舊資料保留標註、不自動刪除。",
                  domains: Array.from(domains),
                  sources: independent.map((c) => ({ source_url: c.source_url, publisher: c.publisher }))
                }];
                list.slice(1).forEach((c) => {
                  c._suppressed = true;
                });
              }
            });
            return cards.filter((c) => !c._suppressed);
          },
          /* ============================ 端點處理 ============================ */
          handleSources() {
            const cfg = rt.sourcesCfg();
            return {
              sources: cfg.sources.map((s) => ({
                id: s.id,
                name: s.name,
                publisher: s.publisher,
                source_type: s.source_type,
                subjects: s.subjects,
                status: s.status,
                reason: s.reason || null,
                url: s.url,
                domain: s.domain,
                probe: s.probe || null
              }))
            };
          },
          async handleCandidates(input) {
            const body = input && input.body || {};
            const questionId = body.questionId;
            if (!questionId) return { candidates: [], error: "缺少 questionId" };
            const question = await rt.findQuestion(questionId);
            if (!question) return { candidates: [], error: "找不到題目：" + questionId };
            if (deps.forceOffline === true || deps.isOnline === false) {
              return { candidates: [], error: "離線模式，無法取得官方來源" };
            }
            const cfg = rt.sourcesCfg();
            const whitelist = new Set(cfg.policy.only_whitelisted_domains);
            const eligible = cfg.sources.filter(
              (s) => s.status === "available" && (s.subjects || []).includes(question.subject) && Array.from(whitelist).some((d) => hostMatchesDomain(hostOf(s.url), d))
            );
            if (eligible.length === 0) {
              return {
                candidates: [],
                error: "查無一級來源",
                sources_status: [{ status: "no_primary", reason: "此科目無 available 白名單來源" }]
              };
            }
            rt.runFailures = [];
            const built = [];
            const statuses = [];
            let anyNetworkOk = false;
            for (const source of eligible) {
              try {
                const fetched = await rt.fetchSource(source);
                if (!fetched.ok) {
                  rt.runFailures.push({ domain: source.domain, reason: fetched.reason || "抓取失敗" });
                  statuses.push({
                    id: source.id,
                    name: source.name,
                    status: "unavailable",
                    http: fetched.status,
                    reason: fetched.reason
                  });
                  continue;
                }
                anyNetworkOk = true;
                const card = rt.buildCard(source, fetched, question);
                if (card) {
                  built.push(card);
                  statuses.push({
                    id: source.id,
                    name: source.name,
                    status: "ready",
                    http: fetched.status,
                    bytes: fetched.bytes,
                    url: fetched.url
                  });
                } else {
                  statuses.push({
                    id: source.id,
                    name: source.name,
                    status: "no_match",
                    http: fetched.status,
                    reason: "已抓取但未擷取到相符原文段落（不足 150 字）"
                  });
                }
              } catch (e) {
                const reason = "連線失敗：" + (e && e.message ? e.message : String(e));
                rt.runFailures.push({ domain: source.domain, reason });
                statuses.push({ id: source.id, name: source.name, status: "unavailable", reason });
              }
            }
            if (!anyNetworkOk) {
              return { candidates: [], error: "離線模式，無法取得官方來源", sources_status: statuses };
            }
            let cards = rt.applyCrossCheck(built);
            cards.sort((a, b) => b._score - a._score);
            const maxCards = cfg.http && cfg.http.max_cards || 3;
            const picked = cards.slice(0, maxCards).map((c) => {
              const clean = { ...c };
              delete clean._score;
              delete clean._sourceId;
              delete clean._isLaw;
              delete clean._lawMeta;
              delete clean._heads;
              delete clean._suppressed;
              rt.candidates.set(clean.id, clean);
              return clean;
            });
            return { candidates: picked, sources_status: statuses };
          },
          /** 採納前強制欄位＋可開啟校驗；通過才寫入 content.json。 */
          async handleAccept(input) {
            const body = input && input.body || {};
            const cardId = body.cardId;
            if (!cardId) return { ok: false, error: "缺少 cardId" };
            let card = rt.candidates.get(cardId);
            const content = await rt.loadContent();
            const persisted = (content.cards || []).find((c) => c.id === cardId);
            if (!card && persisted) card = persisted;
            if (!card) return { ok: false, error: "找不到候選卡：" + cardId };
            const missing = REQUIRED_FIELDS.filter((f) => !card[f] || typeof card[f] === "string" && !card[f].trim());
            if (missing.length) {
              return { ok: false, error: "缺少強制欄位，拒收：" + missing.join("、") };
            }
            if (card.origin === "official_fetch" && card.version_note.includes("條號") && /日期待查/.test(card.version_note)) {
              return { ok: false, error: "法規卡缺少最近修正日期，拒收" };
            }
            if (!/^https?:\/\//i.test(card.source_url)) {
              return { ok: false, error: "source_url 非有效網址，拒收" };
            }
            const source = rt.sourcesCfg().sources.find((s) => s.id === card._sourceId) || rt.sourcesCfg().sources.find((s) => s.url === card.source_url);
            const head = deps.fetchHead ? await deps.fetchHead(card.source_url, { referer: source && source.referer }) : await rt.defaultFetchHead(card.source_url, { referer: source && source.referer });
            if (!head.ok) {
              return { ok: false, error: "此來源目前無法取得（HTTP " + head.status + "），未寫入正式內容包" };
            }
            card.status = card.status === "cross-checked" ? "cross-checked" : "official";
            card.legacy_status = "accepted";
            card.source_name = card.source_name || card.publisher;
            card.fetched_at = card.fetched_at || card.retrieved_at;
            card.accepted_at = nowIso();
            delete card._score;
            delete card._sourceId;
            delete card._isLaw;
            delete card._lawMeta;
            delete card._heads;
            delete card._suppressed;
            const idx = (content.cards || []).findIndex((c) => c.id === cardId);
            if (idx >= 0) content.cards[idx] = Object.assign({}, content.cards[idx], card);
            else content.cards.push(card);
            content.content_version = bumpVersion(content.content_version);
            content.built_at = nowIso();
            await rt.saveAtomic(content);
            rt.candidates.delete(cardId);
            return {
              ok: true,
              content_version: content.content_version,
              card: { id: card.id, status: card.status, source_url: card.source_url }
            };
          },
          async handleReject(input) {
            const body = input && input.body || {};
            const cardId = body.cardId;
            if (!cardId) return { ok: false, error: "缺少 cardId" };
            let card = rt.candidates.get(cardId);
            if (!card) {
              const content = await rt.loadContent();
              card = (content.cards || []).find((c) => c.id === cardId);
            }
            if (!card) return { ok: false, error: "找不到候選卡：" + cardId };
            card.status = "rejected";
            rt.candidates.set(cardId, card);
            return { ok: true, cardId, status: "rejected" };
          },
          async handleCards(input) {
            const query = input && input.query || {};
            const questionId = query.questionId;
            const content = await rt.loadContent();
            const merged = /* @__PURE__ */ new Map();
            (content.cards || []).forEach((c) => merged.set(c.id, c));
            rt.candidates.forEach((c, id) => {
              if (!merged.has(id)) merged.set(id, c);
            });
            let list = Array.from(merged.values());
            if (questionId) list = list.filter((c) => (c.question_ids || []).includes(questionId));
            return { cards: list };
          },
          /** GET /api/enrich/check-validity：90 天複查；法條修正狀態查不到回 unknown，不刪卡。 */
          async handleCheckValidity() {
            const content = await rt.loadContent();
            const today = /* @__PURE__ */ new Date();
            const out = [];
            for (const c of content.cards || []) {
              if (!["official", "cross-checked"].includes(c.status)) continue;
              let ageDays = null;
              if (c.retrieved_at) {
                ageDays = Math.floor((today - new Date(c.retrieved_at)) / 864e5);
              }
              let law_status = "unknown";
              let latest_revised = null;
              if (hostOf(c.source_url) === "law.moj.gov.tw") {
                try {
                  const r = await rt.defaultFetchText(c.source_url, {});
                  if (r.ok) {
                    const meta = parseLawMeta(cleanHtml(r.text), { law_meta: {} });
                    latest_revised = meta.revised_iso || null;
                    const stored = (c.version_note || "").match(/民國(\d+)年(\d+)月(\d+)日/);
                    if (stored) {
                      const pad = (n) => String(n).padStart(2, "0");
                      const storedIso = 1911 + parseInt(stored[1], 10) + "-" + pad(parseInt(stored[2], 10)) + "-" + pad(parseInt(stored[3], 10));
                      law_status = latest_revised && latest_revised !== storedIso ? "updated" : "unchanged";
                    } else {
                      law_status = "unknown";
                    }
                  } else {
                    law_status = "unknown";
                  }
                } catch (_) {
                  law_status = "unknown";
                }
              }
              out.push({
                id: c.id,
                title: c.title,
                status: c.status,
                source_url: c.source_url,
                retrieved_at: c.retrieved_at,
                age_days: ageDays,
                needs_recheck: ageDays !== null && ageDays > RECHECK_DAYS,
                law_status,
                latest_revised,
                note: law_status === "updated" ? "法條已有新版本，請更新卡片" : law_status === "unknown" ? "無法線上確認最新修正，保留卡片待人工複查" : "與本次抓取版本一致"
              });
            }
            return { generated_at: nowIso(), recheck_days: RECHECK_DAYS, cards: out };
          },
          /** GET /api/enrich/audit：來源稽核。 */
          handleAudit() {
            const content = rt._contentCache || { cards: [] };
            const all = /* @__PURE__ */ new Map();
            (content.cards || []).forEach((c) => all.set(c.id, c));
            rt.candidates.forEach((c, id) => {
              if (!all.has(id)) all.set(id, c);
            });
            const list = Array.from(all.values());
            const by_status = { official: 0, "cross-checked": 0, pending: 0, rejected: 0 };
            const by_source_type = { official: 0, academic: 0, media: 0, other: 0 };
            const missing_fields = [];
            list.forEach((c) => {
              if (by_status[c.status] != null) by_status[c.status]++;
              if (by_source_type[c.source_type] != null) by_source_type[c.source_type]++;
              const miss = REQUIRED_FIELDS.filter((f) => !c[f] || typeof c[f] === "string" && !c[f].trim());
              if (miss.length) missing_fields.push({ cardId: c.id, missing: miss });
            });
            const cfg = rt.sourcesCfg();
            const unreachable_sources = cfg.sources.filter((s) => s.status !== "available").map((s) => ({ domain: s.domain, id: s.id, status: s.status, reason: s.reason || "未實測成功" }));
            rt.runFailures.forEach((f) => unreachable_sources.push({ domain: f.domain, status: "runtime_failure", reason: f.reason }));
            return {
              generated_at: nowIso(),
              totals: { cards: list.length },
              by_status,
              by_source_type,
              missing_fields,
              unreachable_sources,
              gap: cfg.sources.filter((s) => s.status !== "available").map((s) => ({
                id: s.id,
                name: s.name,
                status: s.status,
                reason: s.reason
              }))
            };
          }
        };
        return rt;
      }
      function register(router, deps) {
        const rt = createRuntime(deps);
        const routes = [
          ["GET", "/api/enrich/sources", rt.handleSources.bind(rt)],
          ["POST", "/api/enrich/candidates", rt.handleCandidates.bind(rt)],
          ["POST", "/api/enrich/accept", rt.handleAccept.bind(rt)],
          ["POST", "/api/enrich/reject", rt.handleReject.bind(rt)],
          ["GET", "/api/enrich/cards", rt.handleCards.bind(rt)],
          ["GET", "/api/enrich/check-validity", rt.handleCheckValidity.bind(rt)],
          ["GET", "/api/enrich/audit", rt.handleAudit.bind(rt)]
        ];
        async function readReqBody(req) {
          if (!req || typeof req.on !== "function") return import_buffer.Buffer.alloc(0);
          return await new Promise((resolve, reject) => {
            const chunks = [];
            let size = 0;
            req.on("data", (c) => {
              size += c.length;
              if (size > 8 * 1024 * 1024) {
                req.destroy();
                reject(new Error("body 過大"));
              }
              chunks.push(c);
            });
            req.on("end", () => resolve(import_buffer.Buffer.concat(chunks)));
            req.on("error", reject);
          });
        }
        const sendPlain = (res, code, obj) => {
          const payload = JSON.stringify(obj);
          if (res && typeof res.writeHead === "function") {
            res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
            res.end(payload);
          }
        };
        if (router && Array.isArray(router)) {
          routes.forEach(([method, p2, handler2]) => {
            router.push({
              method,
              pattern: new RegExp("^" + p2 + "$"),
              handler: async (req, res, url) => {
                try {
                  let body = {};
                  if (method === "POST") {
                    const buf = await readReqBody(req);
                    if (buf && buf.length) body = JSON.parse(buf.toString("utf8"));
                  }
                  const query = url && url.searchParams ? Object.fromEntries(url.searchParams.entries()) : {};
                  const out = await handler2({ body, query });
                  sendPlain(res, 200, out);
                  return out;
                } catch (e) {
                  const err = {
                    ok: false,
                    error: "知識補強模組發生錯誤：" + (e && e.message ? e.message : String(e))
                  };
                  sendPlain(res, 500, err);
                  return err;
                }
              }
            });
          });
        } else if (router && typeof router.get === "function" && typeof router.post === "function") {
          routes.forEach(([method, p2, handler2]) => {
            const wrap = async (req, res) => {
              try {
                const input = { body: req && req.body || {}, query: req && req.query || {} };
                const out = await handler2(input);
                if (res && typeof res.json === "function") res.json(out);
                return out;
              } catch (e) {
                const err = {
                  ok: false,
                  error: "知識補強模組發生錯誤：" + (e && e.message ? e.message : String(e))
                };
                if (res && typeof res.status === "function" && typeof res.json === "function") {
                  res.status(500).json(err);
                }
                return err;
              }
            };
            if (method === "GET") router.get(p2, wrap);
            else router.post(p2, wrap);
          });
        }
        return rt;
      }
      module.exports = {
        register,
        createRuntime,
        _internal: {
          cleanHtml,
          splitLawUnits,
          splitTextUnits,
          scoreUnit,
          parseLawMeta,
          bumpVersion,
          nowIso,
          MARKER,
          MIN_BODY,
          MAX_BODY,
          REQUIRED_FIELDS,
          hostOf
        }
      };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/path.js
  var require_path = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/path.js"(exports, module) {
      init_inject();
      var __dirname = "/kbg/server";
      var fs = require_fs();
      var path = require_path_browserify();
      var TIER_ORDER = { must_win: 0, should_win: 1, can_skip: 2 };
      var TIER_LABEL = { must_win: "高頻重點", should_win: "常考", can_skip: "冷考" };
      function todayISO() {
        const d = /* @__PURE__ */ new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      }
      function dayOf(iso) {
        const d = new Date(iso);
        if (isNaN(d)) return null;
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      }
      function addDays(iso, n) {
        const d = /* @__PURE__ */ new Date(iso + "T12:00:00");
        d.setDate(d.getDate() + n);
        return dayOf(d) || iso;
      }
      var examInfoCache;
      function examInfo() {
        if (examInfoCache !== void 0) return examInfoCache;
        try {
          examInfoCache = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "config", "exam_info.json"), "utf8"));
        } catch (e) {
          examInfoCache = null;
        }
        return examInfoCache;
      }
      function examNotice(today) {
        const info = examInfo();
        const r = info && info.registration;
        if (!r || !r.start || !r.end) return null;
        const dd = (a, b) => Math.round((/* @__PURE__ */ new Date(b + "T12:00:00") - /* @__PURE__ */ new Date(a + "T12:00:00")) / 864e5);
        const toStart = dd(today, r.start), toEnd = dd(today, r.end);
        const fmt = (iso) => {
          const [y, m, d] = iso.split("-").map(Number);
          return `${m}/${d}`;
        };
        const src = info.source || null;
        if (toStart > 14 || toEnd < -3) {
          const a = info.admission_ticket;
          if (!a || !a.start || !a.end) return null;
          const toA = dd(today, a.start), toAEnd = dd(today, a.end);
          if (toA <= 0 && toAEnd >= 0) return { kind: "admission", level: "warn", title: "入場通知書開放下載", text: `${fmt(a.start)}–${fmt(a.end)} 可下載入場通知書，請先印好或存在手機。`, source: src, days: toAEnd };
          return null;
        }
        if (toStart > 0) return { kind: "registration", level: "info", title: `報名 ${fmt(r.start)} 開始`, text: `${info.exam_name || "考試"}預計 ${fmt(r.start)}–${fmt(r.end)} 受理報名，還有 ${toStart} 天開放。`, source: src, days: toStart };
        if (toEnd >= 0) return { kind: "registration", level: toEnd <= 2 ? "urgent" : "warn", title: toEnd === 0 ? "今天是報名最後一天" : `報名還有 ${toEnd} 天截止`, text: `${info.exam_name || "考試"}報名期間 ${fmt(r.start)}–${fmt(r.end)}，請確認已經完成報名與繳費。`, source: src, days: toEnd };
        return { kind: "registration", level: "info", title: "報名已於 " + fmt(r.end) + " 截止", text: "如果已經報名，記得留意考選部寄發的入場證與試區公告。", source: src, days: toEnd };
      }
      function register(ctx) {
        const {
          get,
          post,
          readBody,
          sendJson,
          writable,
          store,
          scoring,
          getContent,
          findQuestion,
          gradeChoice,
          readTeaching,
          readPastTeaching,
          readReadings,
          getPriority,
          getAnalytics,
          dailyQueue,
          contentForReport,
          passProbability
        } = ctx;
        const pastList = () => ctx.pastQuestions ? ctx.pastQuestions() : [];
        const peStore = (create) => ctx.getPeStore ? ctx.getPeStore(create) : null;
        const isPast = (id) => /^\d{3}-\d{4}-\d{3}$/.test(String(id || ""));
        function getQ(id) {
          const m = (getContent().questions || []).find((x) => x.id === id);
          if (m) return ctx.displayQ ? ctx.displayQ(m) : m;
          return isPast(id) && ctx.peAsMain ? ctx.peAsMain(id) : null;
        }
        function ansOf(id) {
          if (isPast(id)) {
            const ps = peStore(false);
            return ps ? (ps.get().answers || {})[id] : null;
          }
          return (store.get().answers || {})[id];
        }
        let variantMap = null;
        function variantOf(baseId) {
          if (!variantMap) {
            variantMap = {};
            for (const v of ctx.getVariants ? ctx.getVariants() : []) if (v.base_question && !variantMap[v.base_question]) variantMap[v.base_question] = v;
          }
          return variantMap[baseId] || null;
        }
        const PAST_KP = {
          practice: { id: "past-practice", title: "111–112 年歷屆真題・領隊執業實務" },
          law: { id: "past-law", title: "111–112 年歷屆真題・領隊執業法規" },
          resources: { id: "past-resources", title: "111–112 年歷屆真題・觀光資源概要" },
          english: { id: "past-english", title: "111–112 年歷屆真題・外國語（英語）" }
        };
        const PAST_SUMMARY = "111–112 年官方試題（已核對標準答案），依題目內容相近程度分組；考點速懂與主題庫同一套寫法。";
        function pastKps() {
          const by = {};
          for (const q of pastList()) (by[q.subject] = by[q.subject] || []).push(q.id);
          return Object.keys(PAST_KP).filter((k) => (by[k] || []).length).map((k) => ({ id: PAST_KP[k].id, title: PAST_KP[k].title, summary: PAST_SUMMARY, subject: k, past: true, ids: by[k] }));
        }
        function kpInfo(kpId) {
          const k = (getContent().knowledge_points || []).find((x) => x.id === kpId);
          if (k) return k;
          return pastKps().find((x) => x.id === kpId) || null;
        }
        function pathState() {
          const d = store.get();
          if (!d.path || typeof d.path !== "object") d.path = {};
          const p2 = d.path;
          p2.chapters = p2.chapters || {};
          p2.days = p2.days || {};
          p2.user_memos = p2.user_memos || {};
          p2.settings = p2.settings || {};
          if (!Array.isArray(d.remedial_attempts)) d.remedial_attempts = [];
          return p2;
        }
        function teachingFor(qid) {
          return (readTeaching().items || {})[qid] || (readPastTeaching().items || {})[qid] || null;
        }
        function readingFor(qid) {
          const r = (readReadings().readings || {})[qid];
          return r && r.valid !== false ? r : null;
        }
        function kpTier(kpId) {
          if (String(kpId).startsWith("past-")) return "should_win";
          const pr = getPriority();
          const t = pr && pr.kp_tier ? pr.kp_tier[kpId] : null;
          return t || "should_win";
        }
        function orderedChapters() {
          const content = getContent();
          const kps = (content.knowledge_points || []).slice();
          const counts = {};
          for (const q of content.questions || []) for (const k of q.kp || []) counts[k] = (counts[k] || 0) + 1;
          for (const pk of pastKps()) {
            kps.push(pk);
            counts[pk.id] = pk.ids.length;
          }
          kps.sort((a, b) => TIER_ORDER[kpTier(a.id)] - TIER_ORDER[kpTier(b.id)] || (counts[b.id] || 0) - (counts[a.id] || 0) || a.id.localeCompare(b.id));
          const out = [];
          const byTier = {};
          kps.forEach((k) => {
            const t = kpTier(k.id);
            (byTier[t] = byTier[t] || []).push(k);
          });
          let lastSubj = null;
          for (const t of Object.keys(TIER_ORDER)) {
            const pool = (byTier[t] || []).slice();
            while (pool.length) {
              let i = pool.findIndex((k2) => k2.subject !== lastSubj);
              if (i < 0) i = 0;
              const k = pool.splice(i, 1)[0];
              out.push(Object.assign({}, k, { tier: kpTier(k.id), question_count: counts[k.id] || 0, tier_label: k.past ? "歷屆真題" : TIER_LABEL[kpTier(k.id)] }));
              lastSubj = k.subject;
            }
          }
          return out;
        }
        function chapterStatus(kpId) {
          const c = pathState().chapters[kpId];
          if (!c) return "todo";
          return c.done_at ? "done" : "doing";
        }
        function nextChapter() {
          const list = orderedChapters();
          const doing = list.find((k) => chapterStatus(k.id) === "doing");
          if (doing) return doing;
          return list.find((k) => chapterStatus(k.id) === "todo") || null;
        }
        let sectionCache = null;
        function grams(s) {
          s = String(s || "").replace(/\s+/g, "");
          const g = /* @__PURE__ */ new Set();
          for (let i = 0; i < s.length - 1; i++) g.add(s.slice(i, i + 2));
          return g;
        }
        function sim(a, b) {
          if (!a.size || !b.size) return 0;
          let n = 0;
          a.forEach((x) => {
            if (b.has(x)) n++;
          });
          return n / (a.size + b.size - n);
        }
        function allSections() {
          if (sectionCache) return sectionCache;
          const content = getContent();
          const chapters = orderedChapters();
          const perKp = {};
          for (const k of chapters) {
            const ids = k.past ? k.ids.slice() : (content.questions || []).filter((q) => (q.kp || []).includes(k.id)).sort((a, b) => a.year - b.year || a.no - b.no).map((q) => q.id);
            const n = Math.max(1, Math.round(ids.length / 5));
            const size = Math.ceil(ids.length / n);
            const G = {};
            ids.forEach((id) => {
              const t = teachingFor(id) || {};
              const r = readingFor(id) || {};
              G[id] = grams((t.point || "") + (t.contrast || "") + (r.title || "") + (k.past ? (getQ(id) || {}).stem || "" : ""));
            });
            const left = ids.slice();
            const groups = [];
            if (k.past) {
              const byP = {};
              for (const id of ids) {
                const pq = getQ(id);
                if (pq && pq.passage && pq.passage.id) (byP[pq.passage.id] = byP[pq.passage.id] || []).push(id);
              }
              for (const pid of Object.keys(byP)) {
                groups.push(byP[pid]);
                byP[pid].forEach((id) => left.splice(left.indexOf(id), 1));
              }
            }
            const pGroups = groups.splice(0);
            while (left.length) {
              const seed = left.shift();
              const g = [seed];
              while (left.length && g.length < size) {
                let best = 0, bs = -1;
                left.forEach((id, i) => {
                  const v = g.reduce((a, x) => a + sim(G[x], G[id]), 0);
                  if (v > bs) {
                    bs = v;
                    best = i;
                  }
                });
                g.push(left.splice(best, 1)[0]);
              }
              groups.push(g);
            }
            groups.push(...pGroups);
            perKp[k.id] = groups.map((qids, i) => ({ id: k.id + "#" + (i + 1), kp: k.id, no: i + 1, of: groups.length, qids, tier: k.tier, tier_label: k.tier_label, past: !!k.past, subject: k.subject, title: k.title, name: moduleName(qids, k.title) }));
          }
          const out = [];
          for (const t of Object.keys(TIER_ORDER)) {
            const queues = chapters.filter((k) => k.tier === t).map((k) => perKp[k.id].slice());
            while (queues.some((q) => q.length)) for (const q of queues) if (q.length) out.push(q.shift());
          }
          out.forEach((s, i) => {
            s.index = i + 1;
          });
          sectionCache = { list: out, byId: Object.fromEntries(out.map((s) => [s.id, s])), perKp };
          return sectionCache;
        }
        function moduleName(qids, fallback) {
          const p0 = (getQ(qids[0]) || {}).passage;
          if (p0 && p0.title && qids.every((id) => ((getQ(id) || {}).passage || {}).id === p0.id)) return p0.title;
          const topics = [];
          for (const id of qids) {
            const r = readingFor(id) || {};
            const t = teachingFor(id) || {};
            let x = String(r.title || "").split(/[：:]/)[0].trim();
            if (!x || /正解|答案|選項|(^|[^A-Za-z])[A-D]([^A-Za-z]|$)/.test(x)) x = String(t.point || "").split(/[：:＝=]/)[0].trim();
            x = x.replace(/[。．.]$/, "").replace(/^(出題當時|依當時規定)[，,、]?/, "").replace(/^(下列)?(何者)?(不是|不屬於|錯誤的是|正確的是|最不適當的是|最適當的是)/, "").trim();
            if (x.length > 22 && /^[\x20-\x7E’…?!]+$/.test(x)) {
              const sp = x.slice(0, 23).lastIndexOf(" ");
              x = (sp >= 6 ? x.slice(0, sp) : x.slice(0, 22)) + "…";
            } else if (x.length > 18 && !/^[\x20-\x7E’…?!]+$/.test(x)) {
              const cut = x.slice(0, 18).search(/[，,（(]/);
              if (cut >= 6) x = x.slice(0, cut);
              else {
                x = x.slice(0, 16);
                const q = x.lastIndexOf("「");
                if (q >= 0 && x.indexOf("」", q) < 0) x = q >= 6 ? x.slice(0, q) : x;
                x += "…";
              }
            }
            if (x && x.length >= 2 && !topics.includes(x)) topics.push(x);
          }
          if (!topics.length) return fallback;
          let name = topics[0];
          let used = 1;
          if (topics[1] && (name + "、" + topics[1]).length <= 28) {
            name += "、" + topics[1];
            used = 2;
          }
          return name + (topics.length > used ? "等" : "");
        }
        function sectionStatus(id) {
          const c = pathState().chapters[id];
          return !c ? "todo" : c.done_at ? "done" : "doing";
        }
        function nextSection() {
          const L = allSections().list;
          return L.find((s) => sectionStatus(s.id) === "doing") || L.find((s) => sectionStatus(s.id) === "todo") || null;
        }
        function resolveSection(id) {
          const S = allSections();
          if (S.byId[id]) return S.byId[id];
          const list = S.perKp[id];
          if (!list) return null;
          return list.find((s) => sectionStatus(s.id) !== "done") || list[0];
        }
        const DAY_MIN = 3, DAY_MAX = 15, OPEN_DAYS = 30;
        function dayPlan(daysLeft) {
          const remaining = allSections().list.filter((s) => sectionStatus(s.id) !== "done").length;
          const dl = Math.max(1, Number(daysLeft) || 1);
          const unlimited = dl <= OPEN_DAYS;
          const studyDays = unlimited ? Math.max(1, dl - 7) : Math.max(1, dl - OPEN_DAYS);
          let rec = Math.ceil(remaining / studyDays);
          rec = Math.max(DAY_MIN, rec);
          if (!unlimited) rec = Math.min(DAY_MAX, rec);
          if (!remaining) rec = 0;
          const finishIn = rec ? Math.ceil(remaining / rec) : 0;
          const dm = Number(pathState().settings.daily_minutes) || 0;
          const byTime = dm ? Math.max(1, Math.floor(dm / MIN_PER_SECTION)) : null;
          return {
            recommended: rec,
            min: DAY_MIN,
            max: unlimited ? null : DAY_MAX,
            unlimited,
            remaining,
            finish_in_days: finishIn,
            minutes_per_section: MIN_PER_SECTION,
            questions_per_section: 5,
            daily_minutes: dm || null,
            by_time: byTime,
            short_of_time: !!(byTime && rec && byTime < rec)
          };
        }
        const MIN_PER_SECTION = 20;
        function sectionsPerDay(daysLeft) {
          const pl = dayPlan(daysLeft);
          return pl.by_time && pl.recommended ? Math.min(pl.recommended, pl.by_time) : pl.recommended;
        }
        function cleanPoint(s) {
          let t = String(s || "").replace(/（[^）]*(官方|答案)[^）]*）/g, "").replace(/(^|[^A-Za-z])[A-D](?=「)/g, "$1").replace(/[，,]\s*官方(標準)?答案(為|是)\s*/g, "：").replace(/官方(標準)?答案(為|是)\s*/g, "").trim();
          t = t.replace(/[：:]\s*[①-⑩、,，\s]+$/, "").replace(/[：:，,]$/, "").trim();
          if (!t || /官方一律給分|官方接受|依本題官方答案/.test(t)) return "";
          return t;
        }
        function safeText(s) {
          return s && !/(^|[^A-Za-z])[A-D]([^A-Za-z]|$)/.test(s) && !/正解|答案|選項/.test(s) ? s : "";
        }
        function lastMockDay() {
          const m = store.get().mock_exams || [];
          return m.length ? dayOf(m[m.length - 1].at) : null;
        }
        const ALL_SUBJ = ["practice", "law", "resources", "english"];
        function mockModeOf() {
          const m = pathState().settings.mock_mode;
          return m === "once" ? "once" : "split";
        }
        function mondayOf(iso) {
          const d = /* @__PURE__ */ new Date(iso + "T12:00:00");
          const k = (d.getDay() + 6) % 7;
          d.setDate(d.getDate() - k);
          return dayOf(d);
        }
        function weekMock(today) {
          const mon = mondayOf(today);
          const covered = /* @__PURE__ */ new Set();
          const onDay = /* @__PURE__ */ new Set();
          for (const m of store.get().mock_exams || []) {
            const d = dayOf(m.at);
            if (!d || d < mon) continue;
            const subs = Array.isArray(m.subjects) && m.subjects.length ? m.subjects : Object.keys(m.by_subject || {});
            subs.forEach((x) => {
              if (ALL_SUBJ.includes(x)) {
                covered.add(x);
                if (d === today) onDay.add(x);
              }
            });
          }
          return { monday: mon, covered: ALL_SUBJ.filter((x) => covered.has(x)), missing: ALL_SUBJ.filter((x) => !covered.has(x)), done: ALL_SUBJ.every((x) => covered.has(x)), today: ALL_SUBJ.filter((x) => onDay.has(x)) };
        }
        const MOCK_RECENT = 8;
        function prng(seed) {
          let a = seed >>> 0;
          return () => {
            a |= 0;
            a = a + 1831565813 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
          };
        }
        function gauss(r) {
          let u = 0, v = 0;
          while (u === 0) u = r();
          while (v === 0) v = r();
          return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        }
        function gammaS(k, r) {
          if (k < 1) return gammaS(k + 1, r) * Math.pow(r(), 1 / k);
          const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
          for (; ; ) {
            let x, v;
            do {
              x = gauss(r);
              v = 1 + c * x;
            } while (v <= 0);
            v = v * v * v;
            const u = r();
            if (u < 1 - 0.0331 * x * x * x * x || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
          }
        }
        function betaS(a, b, r) {
          const x = gammaS(a, r), y = gammaS(b, r);
          return x / (x + y);
        }
        let mockCache = { sig: null, val: null };
        function mockPart() {
          const all = store.get().mock_exams || [];
          const sig = all.length + "|" + (all.length ? all[all.length - 1].at : "");
          if (mockCache.sig === sig) return mockCache.val;
          mockCache = { sig, val: mockPartCompute() };
          return mockCache.val;
        }
        function mockPartCompute() {
          const mocks = (store.get().mock_exams || []).slice().sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
          const subj = {};
          for (const sid of ALL_SUBJ) {
            const n = Number(scoring.subjects && scoring.subjects[sid] && scoring.subjects[sid].mock_count) || 50;
            const used = mocks.filter((m) => m.by_subject && Number.isFinite(Number(m.by_subject[sid]))).slice(0, MOCK_RECENT);
            if (!used.length) continue;
            let ws = 0, acc = 0;
            used.forEach((m, i) => {
              const w = used.length - i;
              ws += w;
              acc += w * Number(m.by_subject[sid]);
            });
            const score = acc / ws;
            subj[sid] = {
              score: Math.round(score * 10) / 10,
              n,
              count: used.length,
              last_at: used[0].at,
              history: used.map((m, i) => ({ at: m.at, score: Number(m.by_subject[sid]), weight: Math.round((used.length - i) / ws * 100) }))
            };
          }
          const have = Object.keys(subj);
          if (have.length < ALL_SUBJ.length) return { subjects: subj, complete: false, missing: ALL_SUBJ.filter((x) => !subj[x]) };
          const op = scoring.official_pass || {};
          const avgMin = Number(op.average_min) || 60, enMin = Number(op.english_min) || 50;
          const r = prng(20261124);
          const N = 4e3;
          let pass = 0;
          for (let k = 0; k < N; k++) {
            let sum = 0, zero = false, en = 0;
            for (const sid of ALL_SUBJ) {
              const x = subj[sid];
              const nEff = x.n * x.count;
              const ok = x.score / 100 * nEff;
              const p2 = betaS(ok + 1, nEff - ok + 1, r);
              const sc = Math.max(0, Math.min(100, 100 * (p2 + gauss(r) * Math.sqrt(p2 * (1 - p2) / x.n))));
              sum += sc;
              if (sc <= 0) zero = true;
              if (sid === "english") en = sc;
            }
            if (sum / ALL_SUBJ.length >= avgMin && en >= enMin && !(op.zero_failing && zero)) pass++;
          }
          return { subjects: subj, complete: true, pass_probability: Math.round(pass / N * 1e4) / 1e4 };
        }
        function combinedEstimate() {
          const mk = mockPart();
          const have = Object.keys(mk.subjects || {});
          if (!have.length) return null;
          const names = Object.fromEntries(ALL_SUBJ.map((id) => [id, scoring.subjects && scoring.subjects[id] && scoring.subjects[id].name || id]));
          const subjects = ALL_SUBJ.map((id) => {
            const x = mk.subjects[id];
            return { id, name: names[id], score: x ? Math.round(x.score) : null, mock: x ? Math.round(x.score) : null, practice: null, count: x ? x.count : 0, history: x ? x.history : [] };
          });
          const valid = subjects.filter((x) => x.score !== null);
          const mean = mk.complete ? Math.round(valid.reduce((a, x) => a + x.score, 0) / valid.length * 10) / 10 : null;
          const en = subjects.find((x) => x.id === "english");
          const basis = "只看模擬考：每科取最近幾次，越近的比重越大（考 1 次就是那次；2 次是 1:2；3 次是 1:2:3）" + (mk.complete ? "" : `；還差 ${mk.missing.length} 科沒考過，四科都考過才算四科平均與通過機率`);
          return {
            mean,
            english: en ? en.score : null,
            subjects,
            pass_probability: mk.complete ? Math.round(mk.pass_probability * 1e4) / 1e4 : null,
            complete: !!mk.complete,
            missing: mk.missing || [],
            basis,
            parts: { practice: null, mock: mk.complete ? { pass_probability: mk.pass_probability, weight: 1, recent: MOCK_RECENT } : null }
          };
        }
        let btCache = { sig: "", val: null };
        function backtest() {
          const mocks = (store.get().mock_exams || []).filter((m) => m && m.at && m.by_subject).slice().sort((a, b) => String(a.at).localeCompare(String(b.at)));
          const sig = mocks.map((m) => m.id).join(",");
          if (btCache.sig === sig) return btCache.val;
          const pairs = [];
          mocks.forEach((m, k) => {
            for (const [sid, actual] of Object.entries(m.by_subject)) {
              const prev = mocks.slice(0, k).filter((x) => Number.isFinite(Number(x.by_subject[sid]))).slice(-MOCK_RECENT);
              if (!prev.length) continue;
              let ws = 0, acc = 0;
              prev.forEach((x, i) => {
                const w = i + 1;
                ws += w;
                acc += w * Number(x.by_subject[sid]);
              });
              const predicted = Math.round(acc / ws * 10) / 10;
              pairs.push({ mock: m.id, at: m.at, subject: sid, predicted, actual: Number(actual), diff: Math.round((predicted - Number(actual)) * 10) / 10, based_on: prev.length });
            }
          });
          const n = pairs.length;
          const abs = pairs.map((p2) => Math.abs(p2.diff)).sort((a, b) => a - b);
          const val = {
            n,
            need: Math.max(0, 3 - n),
            pairs: pairs.slice(-12),
            mae: n ? Math.round(abs.reduce((a, x) => a + x, 0) / n * 10) / 10 : null,
            bias: n ? Math.round(pairs.reduce((a, p2) => a + p2.diff, 0) / n * 10) / 10 : null,
            range90: n >= 3 ? Math.round(abs[Math.min(n - 1, Math.ceil(n * 0.9) - 1)] * 10) / 10 : null,
            note: "每一次模擬考都用「它之前的模擬考」照同樣比重算出當時的預估，再和這一次的實際分數比較（同一科至少考過 2 次才有對照）。"
          };
          btCache = { sig, val };
          return val;
        }
        get("/api/path/backtest", async (req, res) => sendJson(res, 200, backtest()));
        function allAnswerRecs() {
          const ps = peStore(false);
          return Object.values(store.get().answers || {}).concat(ps ? Object.values(ps.get().answers || {}) : []);
        }
        function streakDays() {
          const days = /* @__PURE__ */ new Set();
          for (const a of allAnswerRecs()) for (const t of a.attempts || []) {
            const d = dayOf(t.t);
            if (d) days.add(d);
          }
          let n = 0;
          let cur = todayISO();
          if (!days.has(cur)) cur = addDays(cur, -1);
          while (days.has(cur)) {
            n++;
            cur = addDays(cur, -1);
          }
          return n;
        }
        function last7() {
          const map = {};
          for (const a of allAnswerRecs()) for (const t of a.attempts || []) {
            const d = dayOf(t.t);
            if (!d) continue;
            const m = map[d] = map[d] || { n: 0, ok: 0 };
            m.n++;
            if (t.ok) m.ok++;
          }
          const out = [];
          for (let i = 6; i >= 0; i--) {
            const d = addDays(todayISO(), -i);
            out.push({ date: d, n: (map[d] || {}).n || 0, ok: (map[d] || {}).ok || 0 });
          }
          return out;
        }
        function formalAfter(id, t) {
          const a = ansOf(id);
          return !!(a && (a.attempts || []).some((x) => String(x.t || "") > String(t || "")));
        }
        function pendingRecall(c) {
          return c && c.recall && c.done_at ? (c.recall.ids || []).filter((id) => !formalAfter(id, c.done_at)) : [];
        }
        const RECALL_CAP = 24;
        function recallDue(today) {
          const p2 = pathState();
          const secs = Object.keys(p2.chapters).filter((k) => k.indexOf("#") > 0 && p2.chapters[k].done_at);
          const S = allSections();
          const out = { ids: [], secs: [], names: [], waiting: [] };
          secs.sort((a, b) => p2.chapters[a].done_at.localeCompare(p2.chapters[b].done_at)).forEach((k) => {
            const c = p2.chapters[k];
            const ids = pendingRecall(c);
            if (!ids.length) return;
            const ready2 = dayOf(c.done_at) < today;
            if (!ready2) {
              out.waiting.push({ sec: k, count: ids.length });
              return;
            }
            if (out.ids.length && out.ids.length + ids.length > RECALL_CAP) return;
            out.ids.push(...ids);
            out.secs.push(k);
            out.names.push(S.byId[k] && S.byId[k].name || k);
          });
          return out;
        }
        function retention() {
          const weeks = {};
          const add3 = (rec) => Object.values(rec || {}).forEach((a) => {
            const at = (a && a.attempts || []).slice().sort((x, y) => String(x.t || "").localeCompare(String(y.t || "")));
            for (let i = 1; i < at.length; i++) {
              const gap = (new Date(at[i].t) - new Date(at[i - 1].t)) / 36e5;
              if (!(gap >= 20)) continue;
              const wk = mondayOf(dayOf(at[i].t));
              const w = weeks[wk] = weeks[wk] || { monday: wk, n: 0, ok: 0 };
              w.n++;
              if (at[i].ok) w.ok++;
            }
          });
          add3(store.get().answers);
          const ps = peStore(false);
          if (ps) add3(ps.get().answers);
          const list = Object.values(weeks).sort((a, b) => a.monday.localeCompare(b.monday)).slice(-6).map((w) => Object.assign(w, { rate: w.n ? Math.round(w.ok / w.n * 100) : null }));
          const gl = pathState().guess_log || [];
          const mon = mondayOf(todayISO());
          const gw = gl.filter((g) => dayOf(g.t) >= mon);
          return { weeks: list, note: "同一題隔 20 小時以上再正式作答時的答對率；補救重答、改寫題、試答不算。", guesses: { total: gl.length, ok: gl.filter((g) => g.ok).length, week: gw.length, week_ok: gw.filter((g) => g.ok).length } };
        }
        function buildToday() {
          const data = store.get();
          const p2 = pathState();
          const today = todayISO();
          const day = p2.days[today] || { steps: {} };
          const q = dailyQueue(contentForReport(), data, scoring);
          const b = q.buckets;
          const answeredToday = (id) => {
            const a = ansOf(id);
            const last = a && a.attempts && a.attempts[a.attempts.length - 1];
            return !!(last && dayOf(last.t) === today);
          };
          const ps = peStore(false);
          const peData = ps ? ps.get() : { answers: {}, srs: {} };
          const rc = recallDue(today);
          const rcSet = new Set(rc.ids);
          const peDue = ps ? ps.dueToday().map((x) => x.questionId).filter((id) => !answeredToday(id) && !rcSet.has(id)) : [];
          const mainDue = (b.review.items || []).filter((id) => !answeredToday(id) && !rcSet.has(id));
          const reviewIds = [];
          for (let i = 0; reviewIds.length < b.review.planned && (i < mainDue.length || i < peDue.length); i++) {
            if (i < mainDue.length) reviewIds.push(mainDue[i]);
            if (i < peDue.length && reviewIds.length < b.review.planned) reviewIds.push(peDue[i]);
          }
          const lastT = (id) => {
            const a = ansOf(id);
            const at = a && a.attempts;
            return at && at.length ? String(at[at.length - 1].t || "") : "";
          };
          const stillWrong = (id) => {
            const a = ansOf(id);
            return !!(a && a.last_ok === false);
          };
          const reviewSet = new Set(reviewIds);
          const inPool = (s) => s && s.lapses > 0 && s.state !== "graduated";
          const wrongPool = Object.entries(data.srs || {}).filter(([id, s]) => inPool(s)).map(([id]) => id).concat(Object.entries(peData.srs || {}).filter(([id, s]) => inPool(s)).map(([id]) => id));
          const va = data.variant_answers || {};
          const variantPassed = (v, baseId) => {
            const r = va[v.id];
            const base = lastT(baseId);
            return !!(r && (r.attempts || []).some((x) => x.ok && String(x.t || "") > base));
          };
          const variantToday = (v) => {
            const r = va[v.id];
            const last = r && r.attempts && r.attempts[r.attempts.length - 1];
            return !!(last && dayOf(last.t) === today);
          };
          const mockIds = mockWrong(today).filter((w) => dayOf(w.at) < today && !answeredToday(w.id) && !reviewSet.has(w.id) && !rcSet.has(w.id)).map((w) => w.id).slice(0, 10);
          const LP = loopFresh();
          const loopDone = (id) => !!(LP.items[id] && LP.items[id].status === "cleared");
          const wrongIds0 = wrongPool.filter((id) => stillWrong(id) && !answeredToday(id) && !reviewSet.has(id) && !rcSet.has(id) && !loopDone(id)).filter((id) => {
            const v = variantOf(id);
            return !v || !variantPassed(v, id) && !variantToday(v);
          }).sort((x, y) => lastT(x).localeCompare(lastT(y))).slice(0, b.wrong.planned).map((id) => {
            const v = variantOf(id);
            return v ? v.id : id;
          });
          const wrongIds = mockIds.concat(wrongIds0.filter((id) => !mockIds.includes(id))).slice(0, Math.max(b.wrong.planned, mockIds.length));
          const wrongVariantN = wrongIds.filter((id) => /^v-/.test(id)).length;
          const section = nextSection();
          const perDay = sectionsPerDay(q.days_left);
          const doneTodayIds = Object.keys(p2.chapters).filter((k) => k.indexOf("#") > 0 && p2.chapters[k].done_at && dayOf(p2.chapters[k].done_at) === today);
          const doneKps = new Set(Object.keys(p2.chapters).filter((k) => p2.chapters[k].done_at).map((k) => k.split("#")[0]));
          const attempted = new Set(Object.keys(data.answers || {}));
          const newIds = [];
          if (false) {
            for (const qq of getContent().questions || []) {
              if (newIds.length >= b.new.planned) break;
              if (attempted.has(qq.id)) continue;
              if ((qq.kp || []).some((k) => doneKps.has(k))) newIds.push(qq.id);
            }
          }
          const chaptersDone = allSections().list.filter((x) => sectionStatus(x.id) === "done").length;
          const lm = lastMockDay();
          const wm = weekMock(today);
          const isMonday = (/* @__PURE__ */ new Date(today + "T12:00:00")).getDay() === 1;
          const steps = [];
          const mark = (id) => !!(day.steps && day.steps[id]);
          if (reviewIds.length || mark("review")) steps.push({ id: "review", kind: "run", title: "到期複習", desc: "先遮住選項自己回想，再作答", count: reviewIds.length, ids: reviewIds, loop: 4, done: mark("review") });
          if (wrongIds.length || mark("wrong")) steps.push({ id: "wrong", kind: "run", title: "錯題補救", desc: wrongVariantN ? `其中 ${wrongVariantN} 題換成改寫題（同一個重點、換句子考你）；答錯會先給提示` : "答錯會先給提示，讓你自己找出錯在哪", count: wrongIds.length, ids: wrongIds, loop: 3, done: mark("wrong") });
          if (rc.ids.length || mark("recall")) {
            steps.push({
              id: "recall",
              kind: "run",
              title: rc.secs.length === 1 ? "隔天再考：" + rc.names[0] : rc.secs.length ? `隔天再考（${rc.secs.length} 節）` : "隔天再考",
              desc: "昨天用改寫題考過的原題，隔一天再考才是真的記住：先遮住選項自己回想，沒把握就標「猜的」",
              count: rc.ids.length,
              ids: rc.ids,
              secs: rc.secs,
              loop: 2,
              done: !rc.ids.length
            });
          }
          const plan = dayPlan(q.days_left);
          const cap = plan.unlimited ? Infinity : plan.max;
          if (section && doneTodayIds.length < perDay) {
            steps.push({ id: "chapter", kind: "chapter", title: "新的一節：" + section.name, desc: `今天第 ${doneTodayIds.length + 1}/${perDay} 節・${section.title}・先試答 → 讀講義 → 記憶小卡；這 ${section.qids.length} 題讀完下一節再考`, kp: section.id, tier: section.tier, tier_label: section.tier_label || TIER_LABEL[section.tier], loop: 1, done: false });
          } else if (section && doneTodayIds.length < cap) {
            if (doneTodayIds.length) steps.push({ id: "chapter-done", kind: "info", title: `今天的建議 ${perDay} 節已讀完`, desc: "做得很好；想多讀可以繼續", loop: 1, done: true });
            steps.push({ id: "chapter", kind: "chapter", title: "想多讀？再學一節：" + section.name, desc: plan.unlimited ? `考前衝刺不設上限・今天已讀 ${doneTodayIds.length} 節` : `今天已讀 ${doneTodayIds.length} 節・上限 ${plan.max} 節`, kp: section.id, tier: section.tier, tier_label: section.tier_label || TIER_LABEL[section.tier], loop: 1, done: false, optional: true });
          } else if (doneTodayIds.length) {
            steps.push({ id: "chapter", kind: "chapter", title: `今天已讀 ${doneTodayIds.length} 節`, desc: section ? `已達今天上限 ${plan.max} 節，明天繼續；休息也是記憶的一部分` : "全部小節都讀完了，接下來以複習與模擬為主", kp: doneTodayIds[doneTodayIds.length - 1], loop: 1, done: true });
          }
          const rv = Object.entries(p2.chapters).find(([k, c]) => c.feynman && ["stuck", "partial"].includes(c.feynman.rating) && dayOf(c.feynman.at) < today && !c.revisited_at);
          const rvToday = Object.entries(p2.chapters).find(([k, c]) => c.revisited_at && dayOf(c.revisited_at) === today);
          if (rv || rvToday) {
            const key = (rv || rvToday)[0];
            const kpId = key.split("#")[0];
            const sec = allSections().byId[key];
            const kpObj = kpInfo(kpId);
            const qsK = (sec ? sec.qids.map(getQ).filter(Boolean) : (getContent().questions || []).filter((q2) => (q2.kp || []).includes(kpId))).filter((q2) => !answeredToday(q2.id));
            const rank = (id) => {
              const a = ansOf(id);
              return a && a.last_ok === false ? 0 : a ? 1 : 2;
            };
            qsK.sort((a, b2) => rank(a.id) - rank(b2.id));
            const ids = rvToday ? [] : qsK.slice(0, 3).map((q2) => q2.id);
            steps.push({ id: "revisit", kind: "run", title: "回訪：" + (kpObj ? kpObj.title : ""), desc: "上次講解還不夠順，先回想再作答 3 題", count: ids.length, ids, kp: key, loop: 5, done: !!rvToday });
          }
          if (newIds.length || mark("new")) steps.push({ id: "new", kind: "run", title: "新題練習", desc: "已讀過章節的新題", count: newIds.length, ids: newIds, loop: 3, done: mark("new") });
          const mockMode = mockModeOf();
          const MOCK_NAME = { practice: "實務", law: "法規", resources: "觀光資源", english: "英語" };
          const MOCK_SHORT = { practice: "實務", law: "法規", resources: "資源", english: "英語" };
          const mockPlan = {};
          if (mockMode === "split") {
            const nextMon = addDays(wm.monday, 7);
            const from = (wm.today || []).length ? 1 : 0;
            wm.missing.forEach((sub, j) => {
              const d = addDays(today, from + j);
              if (d < nextMon) mockPlan[d] = sub;
            });
            (wm.today || []).forEach((sub) => {
              if (!mockPlan[today]) mockPlan[today] = sub;
            });
            for (let i = 0; i < 7; i++) {
              const d = addDays(today, i);
              const wd = (/* @__PURE__ */ new Date(d + "T12:00:00")).getDay();
              if (d >= nextMon && wd >= 1 && wd <= 4) mockPlan[d] = ALL_SUBJ[wd - 1];
            }
          }
          if (isMonday || wm.covered.length || !wm.done) {
            const NM = { practice: "實務", law: "法規", resources: "觀光資源", english: "英語" };
            const sj = (k) => (scoring.subjects || {})[k] || {};
            if (mockMode === "split") {
              const todaySubs = wm.today || [];
              const sub = wm.missing[0] || null;
              const doneToday = !wm.done && todaySubs.length > 0;
              const desc = wm.done ? "本週四科都考完了，預估分數已更新（預估只看模擬考，越近的比重越大）" : doneToday ? `今天考完${todaySubs.map((x) => NM[x]).join("、")}；明天考${NM[sub]}` : `分四天考：今天考${NM[sub]}（${sj(sub).mock_count || "—"} 題・${sj(sub).minutes || "—"} 分鐘）${wm.covered.length ? `；本週已考 ${wm.covered.map((x) => NM[x]).join("、")}` : ""}；預估分數只看模擬考成績`;
              steps.push({ id: "mock", kind: "mock", title: wm.done || doneToday ? "每週模擬考" : "每週模擬考：" + NM[sub], desc, loop: 6, done: wm.done || doneToday, covered: wm.covered, missing: wm.missing, subject: wm.done || doneToday ? null : sub, mode: mockMode });
            } else {
              const desc = wm.done ? "本週四科都考完了，預估分數已更新（預估只看模擬考，越近的比重越大）" : wm.covered.length ? `本週已考 ${wm.covered.map((x) => NM[x]).join("、")}，還差 ${wm.missing.map((x) => NM[x]).join("、")}；這週內考完都算` : isMonday ? "今天週一：照正式題數與時間一次考四科（共約 4 小時 20 分）；預估分數只看模擬考成績" : "本週還沒考；週日前考完四科都算，預估分數只看模擬考成績";
              steps.push({ id: "mock", kind: "mock", title: "每週模擬考", desc, loop: 6, done: wm.done, covered: wm.covered, missing: wm.missing, subject: null, mode: mockMode });
            }
          }
          const required = steps.filter((s) => !s.optional);
          const doneN = required.filter((s) => s.done).length;
          const minutes = Math.max(5, Math.round((reviewIds.length + wrongIds.length + newIds.length + rc.ids.length) * 0.75 + (steps.some((s) => s.id === "chapter" && !s.done) ? 15 * Math.max(1, perDay - doneTodayIds.length) : 0)));
          let estimate = null;
          try {
            estimate = combinedEstimate();
          } catch (e) {
            estimate = null;
          }
          return {
            date: today,
            exam_date: q.exam_date,
            days_left: q.days_left,
            notice: examNotice(today),
            cram_mode: q.cram_mode,
            minutes,
            steps,
            progress: { done: doneN, total: required.length },
            next: steps.find((s) => !s.done && !s.optional) || steps.find((s) => !s.done) || null,
            stats: {
              attempted: Object.keys(data.answers || {}).length + Object.keys(peData.answers || {}).filter((id) => isPast(id)).length,
              question_total: (getContent().questions || []).length + pastList().length,
              due_review: reviewIds.length,
              wrong_pool: wrongPool.length,
              streak: streakDays(),
              last7: last7(),
              chapters_done: chaptersDone,
              chapters_total: allSections().list.length,
              sections_per_day: perDay,
              estimate,
              last_mock: lm
            },
            official_rule: scoring.official_pass && scoring.official_pass.rule_text || "",
            settings: { mock_mode: mockMode, daily_minutes: Number(p2.settings.daily_minutes) || null, onboarded: !!p2.settings.onboarded },
            recall_waiting: rc.waiting.reduce((n, x) => n + x.count, 0),
            plan: Object.assign(dayPlan(q.days_left), { done_today: doneTodayIds.length }),
            week: (() => {
              const doneBy = {};
              Object.keys(p2.chapters).forEach((k) => {
                const c = p2.chapters[k];
                if (k.indexOf("#") > 0 && c.done_at) {
                  const d = dayOf(c.done_at);
                  doneBy[d] = (doneBy[d] || 0) + 1;
                }
              });
              const out = [];
              const base = /* @__PURE__ */ new Date(today + "T12:00:00");
              for (let i = 0; i < 7; i++) {
                const d = addDays(today, i);
                const sub = mockPlan[d] || null;
                const isMock = mockMode === "split" ? !!sub : d === today ? !wm.done && isMonday : (/* @__PURE__ */ new Date(d + "T12:00:00")).getDay() === 1;
                out.push({ date: d, today: i === 0, sections: i === 0 ? Math.max(sectionsPerDay(q.days_left), doneTodayIds.length) : dayPlan(q.days_left - i).recommended, done: doneBy[d] || 0, mock: isMock, mock_label: isMock ? sub ? "模擬・" + MOCK_NAME[sub] : "模擬" : "", mock_sub: isMock && sub ? MOCK_SHORT[sub] : "" });
              }
              return out;
            })()
          };
        }
        function hintOf(title, q) {
          const parts = String(title || "").split(/[：:]/);
          let h = parts[0].trim();
          const alt = q && q.subject === "english" && parts.length > 1 ? parts.slice(1).join("：").trim() : "";
          const letters = String(q && q.answer || "").toUpperCase().match(/[A-D]/g) || [];
          const words = [];
          letters.forEach((k) => {
            const t = String((q && q.options || {})[k] || "").trim();
            if (!t) return;
            words.push(t);
            t.split(/[^A-Za-z0-9\u4e00-\u9fff]+/).forEach((w) => {
              if (w.length >= (/[A-Za-z]/.test(w) ? 3 : 2)) words.push(w);
            });
          });
          const mask = (x) => {
            words.slice().sort((a2, b) => b.length - a2.length).forEach((w) => {
              const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig");
              x = x.replace(re, "＿＿");
            });
            return x.replace(/(＿＿\s*)+/g, "＿＿").trim();
          };
          const ok = (x) => x.replace(/[＿\s]/g, "").length >= 2;
          h = mask(h);
          if (ok(h)) return h;
          const a = alt ? mask(alt).replace(/[。．.]$/, "") : "";
          return ok(a) ? a : "";
        }
        function buildChapter(id) {
          const sec = resolveSection(id);
          if (!sec) return null;
          const content = getContent();
          const kp = kpInfo(sec.kp);
          const english = sec.subject === "english";
          const lesson = [];
          const memos = [];
          const pointCards = [];
          for (const qid of sec.qids) {
            const q = getQ(qid) || {};
            const v = english ? variantOf(qid) : null;
            const t = teachingFor(qid) || {};
            const r = readingFor(qid) || {};
            const rule = cleanPoint(t.point);
            let title = safeText(r.title) || rule;
            let ruleOut = rule;
            if (!safeText(r.title)) {
              const m = rule.match(/^(.{2,30}?)[：:](.+)$/);
              if (m) title = m[1].trim();
              else ruleOut = "";
            }
            const sources = [];
            (t.basis || []).forEach((b) => {
              if (b && b.url) sources.push({ title: b.label || b.url, url: b.url });
            });
            (r.sources || []).forEach((x) => {
              if (x && x.url && !sources.some((y) => y.url === x.url)) sources.push({ title: x.title || x.publisher || x.url, url: x.url });
            });
            lesson.push({
              qid,
              title,
              rule: ruleOut,
              hint: hintOf(title, q),
              background: safeText(r.background),
              contrast: safeText(t.contrast),
              memo: t.memo || "",
              // 英語：先讀懂例句（不含選項）。有改寫題就用改寫句，練習時才第一次看到原題；閱讀測驗的題目改在上方放整篇文章
              sentence: english && !q.passage ? v && v.stem || q.stem || "" : "",
              question: english && q.passage ? q.stem : "",
              sentence_variant: !!(english && v && v.stem),
              sources: sources.slice(0, 3)
            });
            if (t.memo && !memos.some((m) => m.text === t.memo)) memos.push({ text: t.memo, rule });
            const m2 = rule.match(/^(.{2,30}?)[：:](.+)$/);
            if (m2 && !pointCards.some((c) => c.text === m2[1])) pointCards.push({ text: m2[1].trim() + "？", rule });
          }
          if (!memos.length) pointCards.slice(0, 5).forEach((c) => memos.push(c));
          const st = pathState().chapters[sec.id] || null;
          const S = allSections();
          const passages = [];
          for (const qid of sec.qids) {
            const q = getQ(qid);
            if (q && q.passage && !passages.some((p2) => p2.id === q.passage.id)) passages.push(q.passage);
          }
          return {
            passages,
            kp: { id: sec.kp, title: kp ? kp.title : sec.title, summary: kp ? kp.summary : "", subject: sec.subject, tier: sec.tier, tier_label: sec.tier_label || TIER_LABEL[sec.tier], past: !!sec.past, question_count: (S.perKp[sec.kp] || []).reduce((n, x) => n + x.qids.length, 0) },
            section: { id: sec.id, no: sec.no, of: sec.of, count: sec.qids.length, name: sec.name },
            index: sec.index,
            total: allSections().list.length,
            lesson,
            memos,
            english,
            user_memo: pathState().user_memos[sec.id] || "",
            practice: sec.qids.slice(),
            // 先試答：還沒正式作答過的題取前 3 題，讀講義前先猜（不計分、不進錯題）
            pretest: sec.qids.filter((id2) => !ansOf(id2)).slice(0, 3),
            // 11-26 最後測驗：有改寫題就用改寫題（換句子考同一個重點），沒有就用原題；原題沒正式答過的這次算正式作答
            final_test: sec.qids.map((id2) => {
              const v = variantOf(id2);
              return { qid: id2, id: v ? v.id : id2, variant: !!v, formal: !v && !ansOf(id2) };
            }),
            // 集章冊：這個考點的每一節（拼圖片）目前狀態
            kp_sections: (S.perKp[sec.kp] || []).map((x) => ({ id: x.id, no: x.no, name: x.name, status: sectionStatus(x.id), done_at: (pathState().chapters[x.id] || {}).done_at || null })),
            feynman: true,
            feynman_required: sec.tier === "must_win",
            state: st
          };
        }
        function guard(res) {
          if (!writable()) {
            sendJson(res, 409, { demo: true, message: "唯讀示範模式：可瀏覽，但不儲存進度。" });
            return false;
          }
          return true;
        }
        get("/api/path/today", async (req, res) => sendJson(res, 200, buildToday()));
        get("/api/path/estimate", async (req, res) => sendJson(res, 200, { estimate: combinedEstimate(), week_mock: weekMock(todayISO()) }));
        get("/api/path/chapters", async (req, res) => {
          const S = allSections();
          const list = orderedChapters().map((k) => {
            const secs = S.perKp[k.id] || [];
            const done = secs.filter((x) => sectionStatus(x.id) === "done").length;
            const doing = secs.some((x) => sectionStatus(x.id) === "doing");
            return {
              id: k.id,
              title: k.title,
              summary: k.summary,
              subject: k.subject,
              tier: k.tier,
              tier_label: k.tier_label || TIER_LABEL[k.tier],
              past: !!k.past,
              question_count: k.question_count,
              sections: secs.length,
              sections_done: done,
              status: done === secs.length && secs.length ? "done" : done || doing ? "doing" : "todo",
              modules: secs.map((x) => ({ id: x.id, no: x.no, name: x.name, count: x.qids.length, status: sectionStatus(x.id), done_at: (pathState().chapters[x.id] || {}).done_at || null })),
              completed_at: done === secs.length && secs.length ? secs.map((x) => (pathState().chapters[x.id] || {}).done_at || "").sort().pop() : null
            };
          });
          sendJson(res, 200, { items: list, sections_total: S.list.length, sections_done: S.list.filter((x) => sectionStatus(x.id) === "done").length });
        });
        get("/api/path/chapter/([^/]+)", async (req, res, url) => {
          const id = decodeURIComponent(url.pathname.match(/\/api\/path\/chapter\/([^/]+)/)[1]);
          const c = buildChapter(id);
          if (!c) return sendJson(res, 404, { error: "找不到這一章" });
          sendJson(res, 200, c);
        });
        post("/api/path/chapter/([^/]+)/stage", async (req, res, url) => {
          if (!guard(res)) return;
          const id = decodeURIComponent(url.pathname.match(/\/api\/path\/chapter\/([^/]+)\/stage/)[1]);
          const body = JSON.parse(await readBody(req) || "{}");
          const p2 = pathState();
          const c = p2.chapters[id] = p2.chapters[id] || { started_at: (/* @__PURE__ */ new Date()).toISOString(), stage: "understand" };
          if (typeof body.stage === "string") c.stage = body.stage;
          if (Array.isArray(body.practice) && !c.practice) c.practice = body.practice.slice(0, 10).map(String);
          if (body.stage === "done" && !c.done_at) {
            c.done_at = (/* @__PURE__ */ new Date()).toISOString();
            const sec = resolveSection(id);
            const ids = sec ? sec.qids.filter((q) => !formalAfter(q, c.started_at)) : [];
            if (ids.length) c.recall = { ids };
            const day = p2.days[todayISO()] = p2.days[todayISO()] || { steps: {} };
            day.steps.chapter = true;
          }
          store.save();
          sendJson(res, 200, { ok: true, chapter: c });
        });
        get("/api/dict/([^/]+)", async (req, res, url) => {
          const raw = decodeURIComponent(url.pathname.match(/\/api\/dict\/([^/]+)/)[1]).toLowerCase().replace(/[’]/g, "'");
          const tries = [raw];
          if (/'s$/.test(raw)) tries.push(raw.slice(0, -2));
          if (/ies$/.test(raw)) tries.push(raw.slice(0, -3) + "y");
          if (/es$/.test(raw)) tries.push(raw.slice(0, -2));
          if (/s$/.test(raw)) tries.push(raw.slice(0, -1));
          if (/ied$/.test(raw)) tries.push(raw.slice(0, -3) + "y");
          if (/ed$/.test(raw)) {
            tries.push(raw.slice(0, -2));
            tries.push(raw.slice(0, -1));
          }
          if (/ing$/.test(raw)) {
            tries.push(raw.slice(0, -3));
            tries.push(raw.slice(0, -3) + "e");
          }
          if (/ly$/.test(raw)) tries.push(raw.slice(0, -2));
          for (const w of tries) {
            const z = ctx.lookupZh ? ctx.lookupZh(w) : null;
            if (z && z.glosses && z.glosses.length) {
              return sendJson(res, 200, { found: true, word: raw, base: w !== raw ? w : null, phonetic: z.phonetic || null, glosses: z.glosses.map((g) => String(g).replace(/\\r|\r/g, "").trim()).filter(Boolean).slice(0, 4), source: z.source || "ECDICT" });
            }
          }
          sendJson(res, 200, { found: false, word: raw });
        });
        post("/api/path/step", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          if (!["review", "wrong", "chapter", "new", "mock", "revisit", "recall"].includes(body.step)) return sendJson(res, 400, { error: "未知步驟" });
          const p2 = pathState();
          const day = p2.days[todayISO()] = p2.days[todayISO()] || { steps: {} };
          day.steps[body.step] = true;
          if (body.step === "revisit" && body.kp && p2.chapters[body.kp]) p2.chapters[body.kp].revisited_at = (/* @__PURE__ */ new Date()).toISOString();
          store.save();
          sendJson(res, 200, { ok: true });
        });
        post("/api/path/remedial", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          let q = findQuestion(body.questionId);
          let g = null;
          let variant = false;
          if (q) g = gradeChoice(q, body.pick);
          else if (ctx.findVariantQuestion && (q = ctx.findVariantQuestion(body.questionId))) {
            const vg = ctx.variantGrade(q, body.pick);
            g = { ok: vg.ok, accepted: vg.accepted };
            variant = true;
          }
          if (!q) return sendJson(res, 404, { error: "題目不存在" });
          pathState();
          const rec = { t: (/* @__PURE__ */ new Date()).toISOString(), questionId: q.id, pick: body.pick, ok: !!g.ok, tag: "補救重答", via: body.via === "ai" ? "ai" : body.via === "recall" ? "recall" : "hint", kp: (q.kp || [])[0] || null };
          if (variant) {
            rec.variant = true;
            rec.base_question = q.base_question || null;
          }
          store.get().remedial_attempts.push(rec);
          store.save();
          sendJson(res, 200, { ok: !!g.ok, correct_answers: g.accepted, record: rec });
        });
        get("/api/path/remedial", async (req, res) => {
          pathState();
          const items = store.get().remedial_attempts;
          const byQ = {};
          items.forEach((r) => {
            const m = byQ[r.questionId] = byQ[r.questionId] || { n: 0, passed: false };
            m.n++;
            if (r.ok) m.passed = true;
          });
          sendJson(res, 200, { total: items.length, by_question: byQ, note: "補救重答只供檢視，不計入分數、排程與通過機率。" });
        });
        post("/api/path/memo", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          const kp = String(body.kp || "");
          if (!kp) return sendJson(res, 400, { error: "缺少章節" });
          const text = String(body.text || "").slice(0, 400);
          const p2 = pathState();
          if (text) p2.user_memos[kp] = { text, at: (/* @__PURE__ */ new Date()).toISOString(), ai: !!body.ai };
          else delete p2.user_memos[kp];
          store.save();
          sendJson(res, 200, { ok: true, memo: p2.user_memos[kp] || null });
        });
        post("/api/path/feynman", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          const kp = String(body.kp || "");
          const rating = ["clear", "partial", "stuck"].includes(body.rating) ? body.rating : null;
          if (!kp || !rating) return sendJson(res, 400, { error: "缺少章節或自評" });
          const p2 = pathState();
          const c = p2.chapters[kp] = p2.chapters[kp] || { started_at: (/* @__PURE__ */ new Date()).toISOString(), stage: "feynman" };
          c.feynman = { rating, at: (/* @__PURE__ */ new Date()).toISOString(), text: String(body.text || "").slice(0, 2e3) };
          if (["clear", "partial", "stuck"].includes(body.auto)) c.feynman.auto = body.auto;
          if (Number.isFinite(Number(body.coverage))) c.feynman.coverage = Math.max(0, Math.min(100, Number(body.coverage)));
          store.save();
          sendJson(res, 200, { ok: true });
        });
        post("/api/path/pretest", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          const sec = resolveSection(String(body.sec || ""));
          if (!sec || !sec.qids.includes(body.questionId)) return sendJson(res, 400, { error: "這一節沒有這題" });
          const q = findQuestion(body.questionId);
          if (!q) return sendJson(res, 404, { error: "題目不存在" });
          const g = gradeChoice(q, body.pick);
          const p2 = pathState();
          const c = p2.chapters[sec.id] = p2.chapters[sec.id] || { started_at: (/* @__PURE__ */ new Date()).toISOString(), stage: "pretest" };
          c.pretest = c.pretest || {};
          c.pretest[q.id] = { pick: String(body.pick || ""), ok: !!g.ok, t: (/* @__PURE__ */ new Date()).toISOString() };
          store.save();
          sendJson(res, 200, { ok: !!g.ok, pretest: true });
        });
        post("/api/path/tutor", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          const sec = resolveSection(String(body.sec || ""));
          if (!sec) return sendJson(res, 404, { error: "找不到這一節" });
          const p2 = pathState();
          const c = p2.chapters[sec.id] = p2.chapters[sec.id] || { started_at: (/* @__PURE__ */ new Date()).toISOString(), stage: "tutor" };
          const pts = Array.isArray(body.points) ? body.points.slice(0, 40).map((x) => ["said", "part", "missed"].includes(x) ? x : "missed") : [];
          c.tutor = { points: pts, score: Math.max(0, Math.min(100, Number(body.score) || 0)), via: body.via === "ai" ? "ai" : "self", at: (/* @__PURE__ */ new Date()).toISOString() };
          if (body.final && typeof body.final === "object") {
            c.final = c.final || { tries: 0 };
            c.final.tries = (c.final.tries || 0) + 1;
            c.final.last = { ok: Number(body.final.ok) || 0, n: Number(body.final.n) || 0, at: (/* @__PURE__ */ new Date()).toISOString() };
            if (c.final.last.n && c.final.last.ok === c.final.last.n) c.final.passed_at = c.final.last.at;
          }
          store.save();
          sendJson(res, 200, { ok: true, tutor: c.tutor, final: c.final || null });
        });
        post("/api/path/guess", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          if (!findQuestion(body.questionId)) return sendJson(res, 404, { error: "題目不存在" });
          const p2 = pathState();
          p2.guess_log = Array.isArray(p2.guess_log) ? p2.guess_log : [];
          p2.guess_log.push({ t: (/* @__PURE__ */ new Date()).toISOString(), id: String(body.questionId), ok: !!body.ok });
          if (p2.guess_log.length > 3e3) p2.guess_log = p2.guess_log.slice(-3e3);
          store.save();
          sendJson(res, 200, { ok: true });
        });
        get("/api/path/retention", async (req, res) => sendJson(res, 200, retention()));
        post("/api/path/settings", async (req, res) => {
          if (!guard(res)) return;
          const body = JSON.parse(await readBody(req) || "{}");
          const p2 = pathState();
          if (body.mock_mode !== void 0) {
            if (!["split", "once"].includes(body.mock_mode)) return sendJson(res, 400, { error: "模擬考方式只能是 split 或 once" });
            p2.settings.mock_mode = body.mock_mode;
          }
          if (body.daily_minutes !== void 0) {
            const m = Number(body.daily_minutes);
            if (!(m >= 15 && m <= 600)) return sendJson(res, 400, { error: "每天可讀時間要在 15 到 600 分鐘之間" });
            p2.settings.daily_minutes = Math.round(m);
          }
          if (body.onboarded === true) p2.settings.onboarded = (/* @__PURE__ */ new Date()).toISOString();
          store.save();
          sendJson(res, 200, { ok: true, settings: { mock_mode: mockModeOf(), daily_minutes: p2.settings.daily_minutes || null, onboarded: !!p2.settings.onboarded } });
        });
        const MASTER_STREAK = 3;
        const LOOP_TAG = "錯題循環";
        function srsOf(id) {
          if (isPast(id)) {
            const ps = peStore(false);
            return ps ? (ps.get().srs || {})[id] : null;
          }
          return (store.get().srs || {})[id];
        }
        function legacyMastered(id) {
          const p2 = pathState();
          const m = (p2.mastered || {})[id];
          const a = ansOf(id);
          const at = a && a.attempts || [];
          const streak = Number((srsOf(id) || {}).consec_ok) || 0;
          if (m && !at.some((x) => !x.ok && String(x.t || "") > String(m.at || ""))) return !!m.on;
          const last = at.length ? String(at[at.length - 1].t || "") : "";
          const guessedLast = !!last && (p2.guess_log || []).some((g) => g.id === id && g.t >= last && new Date(g.t) - new Date(last) < 10 * 6e4);
          return streak >= MASTER_STREAK && !guessedLast;
        }
        function mockWrong(today, days) {
          const out = [];
          const seen = /* @__PURE__ */ new Set();
          const since = addDays(today, -(days || 21));
          (store.get().mock_exams || []).slice().reverse().forEach((m) => {
            if (!m || !m.at || dayOf(m.at) < since) return;
            (m.wrong || []).forEach((w) => {
              const id = w && w.questionId;
              if (!id || seen.has(id)) return;
              seen.add(id);
              if (formalAfter(id, m.at)) return;
              out.push({ id, at: m.at, subject: w.subject, kp: (w.kp || [])[0] || null });
            });
          });
          return out;
        }
        function legacyMistakeIds() {
          const out = /* @__PURE__ */ new Map();
          const ps = peStore(false);
          const srcs = [store.get().srs || {}].concat(ps ? [ps.get().srs || {}] : []);
          for (const srs of srcs) for (const [id, s] of Object.entries(srs)) {
            if (!(s && s.lapses > 0) || !getQ(id)) continue;
            const lastWrong = ((ansOf(id) || {}).attempts || []).filter((x) => !x.ok).pop();
            out.set(id, lastWrong ? String(lastWrong.t || "") : "");
          }
          mockWrong(todayISO()).forEach((w) => {
            if (!out.has(w.id) && getQ(w.id)) out.set(w.id, String(w.at || ""));
          });
          return out;
        }
        function lastWrongTimes() {
          const out = /* @__PURE__ */ new Map();
          const put = (id, t) => {
            t = String(t || "");
            if (!t) return;
            if (!out.has(id) || out.get(id) < t) out.set(id, t);
          };
          const ps = peStore(false);
          for (const ans of [store.get().answers || {}].concat(ps ? [ps.get().answers || {}] : [])) {
            for (const [id, a] of Object.entries(ans)) {
              const w = (a && a.attempts || []).filter((x) => !x.ok).pop();
              if (w) put(id, w.t);
            }
          }
          (store.get().mock_exams || []).forEach((m) => {
            if (m && m.at) (m.wrong || []).forEach((w) => {
              if (w && w.questionId) put(w.questionId, m.at);
            });
          });
          return out;
        }
        function loopState() {
          const p2 = pathState();
          if (p2.mistake_loop && typeof p2.mistake_loop === "object" && p2.mistake_loop.items) return p2.mistake_loop;
          const now4 = (/* @__PURE__ */ new Date()).toISOString();
          const L = { v: 1, migrated_at: now4, round_no: 0, cur: null, items: {}, history: [] };
          for (const [id, at] of legacyMistakeIds()) {
            L.items[id] = legacyMastered(id) ? { level: 1, status: "cleared", joined_at: at || now4, cleared_at: now4, cleared_by: "migrated" } : { level: 1, status: "active", joined_at: at || now4 };
          }
          p2.mistake_loop = L;
          store.save();
          return L;
        }
        function syncLoop(L) {
          let changed = false;
          for (const [id, t] of lastWrongTimes()) {
            const it = L.items[id];
            if (!it) {
              if (t <= L.migrated_at || !getQ(id)) continue;
              L.items[id] = { level: 1, status: "active", joined_at: t };
              changed = true;
            } else if (it.status === "cleared" && t > String(it.cleared_at || "")) {
              L.items[id] = { level: 1, status: "active", joined_at: t, rejoined: (it.rejoined || 0) + 1 };
              changed = true;
            }
          }
          return changed;
        }
        function loopFresh() {
          const L = loopState();
          if (syncLoop(L)) store.save();
          return L;
        }
        const activeIds = (L) => Object.keys(L.items).filter((id) => L.items[id].status === "active");
        function levelCounts(L) {
          const c = {};
          activeIds(L).forEach((id) => {
            const lv = L.items[id].level || 1;
            c[lv] = (c[lv] || 0) + 1;
          });
          return c;
        }
        function ensureRound(L) {
          if (L.cur && !L.cur.finished_at) return false;
          const ids = activeIds(L).filter((id) => getQ(id));
          if (!ids.length) return false;
          ids.sort((a, b) => (L.items[b].level || 1) - (L.items[a].level || 1) || String(L.items[a].joined_at || "").localeCompare(String(L.items[b].joined_at || "")));
          L.round_no = (L.round_no || 0) + 1;
          L.cur = { no: L.round_no, ids, started_at: (/* @__PURE__ */ new Date()).toISOString(), read_at: null, answers: {}, finished_at: null };
          return true;
        }
        const localDay = (d) => {
          const x = d ? new Date(d) : /* @__PURE__ */ new Date();
          return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
        };
        const nextDay = (d) => {
          const x = new Date(d);
          x.setDate(x.getDate() + 1);
          return localDay(x);
        };
        const mockReady = (c) => !!(c && c.read_at && (c.mock_forced || localDay() > localDay(c.read_at)));
        function seeded(str) {
          let h = 2166136261;
          for (const ch of String(str)) {
            h ^= ch.charCodeAt(0);
            h = Math.imul(h, 16777619) >>> 0;
          }
          return () => {
            h = Math.imul(h, 1664525) + 1013904223 >>> 0;
            return h / 4294967296;
          };
        }
        function shuffled(arr, seed) {
          const r = seeded(seed);
          const a = arr.slice();
          for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(r() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
          }
          return a;
        }
        function optionOrder(q, seed) {
          const keys = ["A", "B", "C", "D", "E"].filter((k) => q.options && q.options[k] !== void 0);
          const txt = keys.map((k) => String(q.options[k]));
          const keep = txt.some((t) => /以上|皆|全部|都不|都是/.test(t)) || txt.every((t) => /^[甲乙丙丁戊己庚、，,\s]+$/.test(t)) || txt.every((t) => /^[\d.,，．\s%元年月日天次人~～-]+$/.test(t));
          return keep ? keys : shuffled(keys, seed);
        }
        function roundView(L) {
          const c = L.cur;
          if (!c) return null;
          const ans = c.answers || {};
          const answered = c.ids.filter((id) => ans[id]).length;
          const phase = c.finished_at ? "done" : !c.read_at ? "handout" : mockReady(c) ? "mock" : "wait";
          return {
            no: c.no,
            total: c.ids.length,
            answered,
            ok: c.ids.filter((id) => ans[id] && ans[id].ok).length,
            phase,
            started_at: c.started_at,
            read_at: c.read_at,
            finished_at: c.finished_at,
            mock_ready_on: c.read_at && !c.finished_at ? nextDay(c.read_at) : null,
            mock_forced: !!c.mock_forced
          };
        }
        function loopItemRow(L, id) {
          const it = L.items[id];
          const q = getQ(id);
          if (!q) return null;
          const s = srsOf(id) || {};
          return {
            id,
            subject: q.subject,
            stem: q.stem,
            year: q.year,
            no: q.no,
            past: !!q.past_exam,
            level: it.level || 1,
            status: it.status,
            joined_at: it.joined_at || null,
            cleared_at: it.cleared_at || null,
            cleared_by: it.cleared_by || null,
            rejoined: it.rejoined || 0,
            in_round: !!(L.cur && !L.cur.finished_at && L.cur.ids.includes(id)),
            lapses: s.lapses || 0,
            has_variant: !!variantOf(id)
          };
        }
        function loopSummary(L) {
          const act = activeIds(L);
          const cleared = Object.keys(L.items).length - act.length;
          const r = roundView(L);
          const waiting = r && r.phase !== "done" ? act.filter((id) => !L.cur.ids.includes(id)).length : 0;
          return {
            round: r,
            active: act.length,
            cleared,
            levels: levelCounts(L),
            waiting_next: waiting,
            empty: act.length === 0,
            last: (L.history || []).length ? L.history[L.history.length - 1] : null
          };
        }
        function handoutItem(L, id) {
          const q = getQ(id);
          const raw = findQuestion(id);
          if (!q || !raw) return null;
          const g = gradeChoice(raw, "");
          return {
            id,
            subject: q.subject,
            subject_name: q.subject_name || null,
            year: q.year,
            no: q.no,
            past: !!q.past_exam,
            level: (L.items[id] || {}).level || 1,
            stem: q.stem,
            options: q.options || {},
            passage: q.passage || null,
            answer: g.accepted,
            rule_message: g.rule !== "standard" ? g.message : null,
            original_answer: q.original_answer || null,
            display_answer: q.answer || null,
            teaching: teachingFor(id)
          };
        }
        get("/api/v2/mistakes", async (req, res) => {
          const L = loopFresh();
          if (ensureRound(L)) store.save();
          const items = Object.keys(L.items).map((id) => loopItemRow(L, id)).filter(Boolean);
          items.sort((x, y) => (x.status === "cleared") - (y.status === "cleared") || y.level - x.level || String(y.joined_at || "").localeCompare(String(x.joined_at || "")));
          sendJson(res, 200, Object.assign(loopSummary(L), {
            total: items.length,
            items,
            note: "錯題要在「錯題循環」的模擬考答對才會消除；答錯就升一級、下一輪再考。循環的作答不計分、不影響複習排程與預估分數。"
          }));
        });
        post("/api/v2/mistakes/master", async (req, res) => {
          sendJson(res, 410, { error: "錯題本已改成錯題循環：要在循環的模擬考答對才會消除，不能手動打勾。" });
        });
        get("/api/v2/mistakes/train", async (req, res, url) => {
          const n = Math.max(1, Math.min(30, Number(url.searchParams.get("n")) || 10));
          const subj = url.searchParams.get("subject");
          const L = loopFresh();
          const lastT = (id) => {
            const a = ansOf(id);
            const at = a && a.attempts || [];
            return at.length ? String(at[at.length - 1].t || "") : "";
          };
          const ids = activeIds(L).filter((id) => {
            const q = getQ(id);
            return q && (!subj || q.subject === subj);
          }).sort((x, y) => (L.items[y].level || 1) - (L.items[x].level || 1) || lastT(x).localeCompare(lastT(y))).slice(0, n);
          sendJson(res, 200, { ids });
        });
        get("/api/v2/mistakes/loop", async (req, res) => {
          const L = loopFresh();
          if (ensureRound(L)) store.save();
          sendJson(res, 200, loopSummary(L));
        });
        get("/api/v2/mistakes/loop/handout", async (req, res) => {
          const L = loopFresh();
          if (ensureRound(L)) store.save();
          if (!L.cur || L.cur.finished_at) return sendJson(res, 200, Object.assign(loopSummary(L), { items: [] }));
          sendJson(res, 200, Object.assign(loopSummary(L), { items: L.cur.ids.map((id) => handoutItem(L, id)).filter(Boolean) }));
        });
        post("/api/v2/mistakes/loop/read", async (req, res) => {
          if (!guard(res)) return;
          const b = JSON.parse(await readBody(req) || "{}");
          const L = loopFresh();
          if (!L.cur || L.cur.finished_at || Number(b.round) !== L.cur.no) return sendJson(res, 409, { error: "這一輪已經結束或還沒開始，請重新整理" });
          if (!L.cur.read_at) {
            L.cur.read_at = (/* @__PURE__ */ new Date()).toISOString();
            L.cur.mock_order = shuffled(L.cur.ids, "round-" + L.cur.no + "-" + L.cur.read_at);
          }
          store.save();
          sendJson(res, 200, loopSummary(L));
        });
        post("/api/v2/mistakes/loop/mock/open", async (req, res) => {
          if (!guard(res)) return;
          const b = JSON.parse(await readBody(req) || "{}");
          const L = loopFresh();
          const c = L.cur;
          if (!c || c.finished_at || Number(b.round) !== c.no) return sendJson(res, 409, { error: "這一輪已經結束或還沒開始，請重新整理" });
          if (!c.read_at) return sendJson(res, 409, { error: "先讀完這一輪的講義再考" });
          if (!mockReady(c)) {
            if (b.force) {
              c.mock_forced = true;
              c.mock_forced_at = (/* @__PURE__ */ new Date()).toISOString();
              store.save();
            } else return sendJson(res, 409, Object.assign(loopSummary(L), { error: `模擬考 ${nextDay(c.read_at)} 才開` }));
          }
          sendJson(res, 200, loopSummary(L));
        });
        get("/api/v2/mistakes/loop/mock", async (req, res) => {
          const L = loopFresh();
          const c = L.cur;
          if (!c || c.finished_at || !c.read_at) return sendJson(res, 409, Object.assign(loopSummary(L), { error: "先讀完這一輪的講義再考" }));
          if (!mockReady(c)) return sendJson(res, 409, Object.assign(loopSummary(L), { error: `模擬考 ${nextDay(c.read_at)} 才開（不是靠剛讀完的短期記憶）` }));
          const order = c.mock_order && c.mock_order.length === c.ids.length ? c.mock_order : c.ids;
          const items = order.map((id) => {
            const q = getQ(id);
            if (!q) return null;
            return {
              id,
              subject: q.subject,
              subject_name: q.subject_name || null,
              year: q.year,
              no: q.no,
              past: !!q.past_exam,
              stem: q.stem,
              options: q.options || {},
              passage: q.passage || null,
              order: optionOrder(q, "opt-" + c.no + "-" + id),
              answered: !!(c.answers || {})[id]
            };
          }).filter(Boolean);
          sendJson(res, 200, Object.assign(loopSummary(L), { items }));
        });
        post("/api/v2/mistakes/loop/answer", async (req, res) => {
          if (!guard(res)) return;
          const b = JSON.parse(await readBody(req) || "{}");
          const L = loopFresh();
          const c = L.cur;
          if (!c || c.finished_at || Number(b.round) !== c.no) return sendJson(res, 409, { error: "這一輪已經結束或還沒開始，請重新整理" });
          if (!c.read_at) return sendJson(res, 409, { error: "先讀完這一輪的講義再考" });
          if (!mockReady(c)) return sendJson(res, 409, { error: `模擬考 ${nextDay(c.read_at)} 才開` });
          const id = String(b.questionId || "");
          if (!c.ids.includes(id)) return sendJson(res, 400, { error: "這一輪沒有這一題" });
          if (c.answers[id]) return sendJson(res, 409, { error: "這一題這一輪已經作答過" });
          const q = findQuestion(id);
          if (!q) return sendJson(res, 404, { error: "題目不存在" });
          const pick = String(b.pick || "");
          const g = gradeChoice(q, pick);
          const it = L.items[id];
          const before = it.level || 1;
          const t = (/* @__PURE__ */ new Date()).toISOString();
          if (g.ok) {
            it.status = "cleared";
            it.cleared_at = t;
            it.cleared_by = "loop";
            it.cleared_round = c.no;
          } else it.level = before + 1;
          c.answers[id] = { pick, ok: !!g.ok, t, level_before: before, level_after: it.level };
          pathState();
          store.get().remedial_attempts.push({ t, questionId: id, pick, ok: !!g.ok, tag: LOOP_TAG, via: "loop", round: c.no, level: before, kp: (q.kp || [])[0] || null });
          let result = null;
          if (c.ids.every((x) => c.answers[x])) {
            c.finished_at = t;
            result = {
              no: c.no,
              n: c.ids.length,
              ok: c.ids.filter((x) => c.answers[x].ok).length,
              finished_at: t,
              items: c.ids.map((x) => ({ id: x, pick: c.answers[x].pick, ok: c.answers[x].ok, level_after: c.answers[x].level_after }))
            };
            L.history = (L.history || []).concat([result]).slice(-200);
          }
          store.save();
          sendJson(res, 200, { ok: !!g.ok, correct_answers: g.accepted, level: it.level, cleared: it.status === "cleared", round_done: !!result, result, summary: loopSummary(L) });
        });
        get("/api/v2/mistakes/loop/result", async (req, res, url) => {
          const L = loopFresh();
          const no = Number(url.searchParams.get("round")) || (L.history.length ? L.history[L.history.length - 1].no : 0);
          const h = (L.history || []).find((x) => x.no === no);
          if (!h) return sendJson(res, 404, { error: "找不到這一輪的結果" });
          const items = h.items.map((x) => {
            const q = getQ(x.id);
            const raw = findQuestion(x.id);
            if (!q || !raw) return null;
            return Object.assign({}, x, { subject: q.subject, stem: q.stem, year: q.year, no: q.no, past: !!q.past_exam, answer: gradeChoice(raw, "").accepted, options: q.options || {} });
          }).filter(Boolean);
          sendJson(res, 200, Object.assign(loopSummary(L), { result: Object.assign({}, h, { items }) }));
        });
        const wb = ctx.wordbook;
        function zhOf(w) {
          const z = wb && wb.lookupZh(w);
          return z && z.glosses && z.glosses.length ? String(z.glosses[0]).replace(/\\r|\r/g, "").trim() : "";
        }
        function wbStreak() {
          const p2 = pathState();
          p2.wb_streak = p2.wb_streak || {};
          return p2.wb_streak;
        }
        function wbList() {
          if (!wb) return [];
          const st = wbStreak();
          const items = wb.list("added").map((w) => Object.assign({}, w, { streak: st[w.word] || 0, need: MASTER_STREAK }));
          items.sort((x, y) => x.mastered - y.mastered);
          return items;
        }
        function shuffleArr(a) {
          for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
          }
          return a;
        }
        function escRe(x) {
          return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        }
        get("/api/v2/wordbook", async (req, res) => {
          const items = wbList();
          sendJson(res, 200, { total: items.length, learning: items.filter((x) => !x.mastered).length, mastered: items.filter((x) => x.mastered).length, need: MASTER_STREAK, items });
        });
        post("/api/v2/wordbook/master", async (req, res) => {
          if (!guard(res)) return;
          const b = JSON.parse(await readBody(req) || "{}");
          if (!wb) return sendJson(res, 500, { error: "單詞本無法使用" });
          const r = wb.setMastered(b.word, b.on !== false);
          if (!r.ok) return sendJson(res, 404, r);
          if (b.on === false) {
            wbStreak()[r.entry.word] = 0;
            store.save();
          }
          sendJson(res, 200, { ok: true, entry: r.entry });
        });
        get("/api/v2/wordbook/train", async (req, res, url) => {
          if (!wb) return sendJson(res, 200, { items: [] });
          const n = Math.max(1, Math.min(30, Number(url.searchParams.get("n")) || 10));
          const all = wbList();
          const pool = all.filter((w) => !w.mastered);
          pool.sort((x, y) => (x.accuracy == null ? -1 : x.accuracy) - (y.accuracy == null ? -1 : y.accuracy) || x.quiz_stats.attempts - y.quiz_stats.attempts);
          const dictKeys = wb.zhDict && wb.zhDict.entries ? Object.keys(wb.zhDict.entries) : [];
          const items = [];
          for (const w of pool.slice(0, n)) {
            const zh = zhOf(w.word);
            const ctxs = (w.contexts || []).filter((c) => c.sentence && new RegExp("\\b" + escRe(w.word) + "\\b", "i").test(c.sentence));
            const others = all.filter((x) => x.word !== w.word).map((x) => x.word);
            const canCloze = ctxs.length && others.length >= 3;
            const mode = canCloze && (!zh || items.length % 2 === 1) ? "cloze" : zh ? "meaning" : null;
            if (!mode) continue;
            if (mode === "cloze") {
              const c = ctxs[Math.floor(Math.random() * ctxs.length)];
              const blanked = c.sentence.replace(new RegExp("\\b" + escRe(w.word) + "\\b", "ig"), "______");
              items.push({ word: w.word, mode, prompt: blanked, qid: c.qid || null, options: shuffleArr([w.word].concat(shuffleArr(others.slice()).slice(0, 3))) });
            } else {
              const ds = [];
              const seen = /* @__PURE__ */ new Set([zh]);
              const cand = shuffleArr(all.filter((x) => x.word !== w.word).map((x) => x.word).concat(shuffleArr(dictKeys.slice()).slice(0, 40)));
              for (const k of cand) {
                const g = zhOf(k);
                if (g && !seen.has(g)) {
                  seen.add(g);
                  ds.push(g);
                }
                if (ds.length >= 3) break;
              }
              if (ds.length < 3) continue;
              items.push({ word: w.word, mode, prompt: w.word, phonetic: (wb.lookupZh(w.word) || {}).phonetic || null, options: shuffleArr([zh].concat(ds)) });
            }
          }
          sendJson(res, 200, { items, need: MASTER_STREAK });
        });
        post("/api/v2/wordbook/answer", async (req, res) => {
          if (!guard(res)) return;
          const b = JSON.parse(await readBody(req) || "{}");
          if (!wb) return sendJson(res, 500, { error: "單詞本無法使用" });
          const e = wb.find(String(b.word || "").toLowerCase().trim());
          if (!e) return sendJson(res, 404, { error: "單字不存在" });
          const answer = b.mode === "cloze" ? e.word : zhOf(e.word);
          const ok = String(b.picked || "") === answer;
          wb.recordQuiz(e.word, ok ? e.word : "__wrong__");
          const st = wbStreak();
          st[e.word] = ok ? (st[e.word] || 0) + 1 : 0;
          let auto = false;
          if (ok && st[e.word] >= MASTER_STREAK && !e.mastered) {
            wb.setMastered(e.word, true);
            auto = true;
          }
          store.save();
          sendJson(res, 200, { ok, answer, streak: st[e.word], need: MASTER_STREAK, auto_mastered: auto, zh: wb.lookupZh(e.word) });
        });
        const FY_STOP = /* @__PURE__ */ new Set(["官方", "題目", "下列", "何者", "錯誤", "正確", "敘述", "選項", "出題當時", "依規定", "應該", "可以", "一定", "主要", "最不", "不是"]);
        function fyNorm(t) {
          return String(t || "").toLowerCase().replace(/[\s　]+/g, "");
        }
        function fyChunks(point) {
          const raw = String(point || "").replace(/（[^）]*）|\([^)]*\)/g, " ");
          const parts = raw.split(new RegExp("[：:＝=、，,；;。．.！!？?「」『』（）()\\/／→＋+]|\\s(?=[一-鿿])|(?<=[一-鿿])\\s"));
          const out = [];
          for (let x of parts) {
            x = x.trim();
            if (!x) continue;
            if (/[A-Za-z]/.test(x) && !/[一-鿿]/.test(x)) {
              if (x.length >= 2) out.push(x.toLowerCase());
              continue;
            }
            const sub = x.length > 6 ? x.split(/[的是與和及或為在到於]/) : [x];
            for (let y of sub) {
              y = y.trim();
              if (y.length >= 2 && !FY_STOP.has(y)) out.push(y);
            }
          }
          return Array.from(new Set(out)).slice(0, 8);
        }
        function fyChunkScore(chunk, said) {
          const c = fyNorm(chunk);
          if (!c) return 0;
          if (said.includes(c)) return 1;
          if (/^[a-z][a-z' -]*$/.test(chunk)) {
            const ws = chunk.split(/\s+/).filter(Boolean);
            const hit = ws.filter((w) => said.includes(w)).length;
            return ws.length ? hit / ws.length : 0;
          }
          if (c.length < 3) return 0;
          let n = 0, tot = 0;
          for (let i = 0; i < c.length - 1; i++) {
            tot++;
            if (said.includes(c.slice(i, i + 2))) n++;
          }
          return tot ? n / tot : 0;
        }
        function feynmanCheck(secId, text) {
          const c = buildChapter(secId);
          if (!c) return null;
          const said = fyNorm(text);
          const points = (c.lesson || []).map((b) => {
            const label = b.rule || b.title;
            const chunks = fyChunks((b.title && b.rule && !b.rule.startsWith(b.title) ? b.title + "：" : "") + label);
            const scores = chunks.map((k) => fyChunkScore(k, said));
            const score = scores.length ? scores.reduce((a, x) => a + x, 0) / scores.length : 0;
            return { qid: b.qid, point: label, keywords: chunks, hit: chunks.filter((k, i) => scores[i] >= 0.5), score: Math.round(score * 100) / 100, status: score >= 0.5 ? "said" : score >= 0.25 ? "part" : "missed" };
          });
          const cover = points.length ? points.reduce((a, p2) => a + Math.min(1, p2.score), 0) / points.length : 0;
          const tooShort = said.length < 8;
          const rating = tooShort ? "stuck" : cover >= 0.65 ? "clear" : cover >= 0.3 ? "partial" : "stuck";
          return {
            points,
            coverage: Math.round(cover * 100),
            rating,
            too_short: tooShort,
            note: "依關鍵詞自動比對，只是參考；講法不同但意思對，可以自己改評分。"
          };
        }
        post("/api/path/feynman/check", async (req, res) => {
          const b = JSON.parse(await readBody(req) || "{}");
          const r = feynmanCheck(String(b.sec || ""), String(b.text || "").slice(0, 6e3));
          if (!r) return sendJson(res, 404, { error: "找不到這一節" });
          sendJson(res, 200, r);
        });
        function warm() {
          allSections();
          mockPart();
        }
        return { buildToday, buildChapter, orderedChapters, warm };
      }
      module.exports = { register };
    }
  });

  // node_modules/events/events.js
  var require_events = __commonJS({
    "node_modules/events/events.js"(exports, module) {
      "use strict";
      init_inject();
      var R = typeof Reflect === "object" ? Reflect : null;
      var ReflectApply = R && typeof R.apply === "function" ? R.apply : function ReflectApply2(target, receiver, args) {
        return Function.prototype.apply.call(target, receiver, args);
      };
      var ReflectOwnKeys;
      if (R && typeof R.ownKeys === "function") {
        ReflectOwnKeys = R.ownKeys;
      } else if (Object.getOwnPropertySymbols) {
        ReflectOwnKeys = function ReflectOwnKeys2(target) {
          return Object.getOwnPropertyNames(target).concat(Object.getOwnPropertySymbols(target));
        };
      } else {
        ReflectOwnKeys = function ReflectOwnKeys2(target) {
          return Object.getOwnPropertyNames(target);
        };
      }
      function ProcessEmitWarning(warning) {
        if (console && console.warn) console.warn(warning);
      }
      var NumberIsNaN = Number.isNaN || function NumberIsNaN2(value) {
        return value !== value;
      };
      function EventEmitter() {
        EventEmitter.init.call(this);
      }
      module.exports = EventEmitter;
      module.exports.once = once;
      EventEmitter.EventEmitter = EventEmitter;
      EventEmitter.prototype._events = void 0;
      EventEmitter.prototype._eventsCount = 0;
      EventEmitter.prototype._maxListeners = void 0;
      var defaultMaxListeners = 10;
      function checkListener(listener) {
        if (typeof listener !== "function") {
          throw new TypeError('The "listener" argument must be of type Function. Received type ' + typeof listener);
        }
      }
      Object.defineProperty(EventEmitter, "defaultMaxListeners", {
        enumerable: true,
        get: function() {
          return defaultMaxListeners;
        },
        set: function(arg) {
          if (typeof arg !== "number" || arg < 0 || NumberIsNaN(arg)) {
            throw new RangeError('The value of "defaultMaxListeners" is out of range. It must be a non-negative number. Received ' + arg + ".");
          }
          defaultMaxListeners = arg;
        }
      });
      EventEmitter.init = function() {
        if (this._events === void 0 || this._events === Object.getPrototypeOf(this)._events) {
          this._events = /* @__PURE__ */ Object.create(null);
          this._eventsCount = 0;
        }
        this._maxListeners = this._maxListeners || void 0;
      };
      EventEmitter.prototype.setMaxListeners = function setMaxListeners(n) {
        if (typeof n !== "number" || n < 0 || NumberIsNaN(n)) {
          throw new RangeError('The value of "n" is out of range. It must be a non-negative number. Received ' + n + ".");
        }
        this._maxListeners = n;
        return this;
      };
      function _getMaxListeners(that) {
        if (that._maxListeners === void 0)
          return EventEmitter.defaultMaxListeners;
        return that._maxListeners;
      }
      EventEmitter.prototype.getMaxListeners = function getMaxListeners() {
        return _getMaxListeners(this);
      };
      EventEmitter.prototype.emit = function emit(type) {
        var args = [];
        for (var i = 1; i < arguments.length; i++) args.push(arguments[i]);
        var doError = type === "error";
        var events = this._events;
        if (events !== void 0)
          doError = doError && events.error === void 0;
        else if (!doError)
          return false;
        if (doError) {
          var er;
          if (args.length > 0)
            er = args[0];
          if (er instanceof Error) {
            throw er;
          }
          var err = new Error("Unhandled error." + (er ? " (" + er.message + ")" : ""));
          err.context = er;
          throw err;
        }
        var handler2 = events[type];
        if (handler2 === void 0)
          return false;
        if (typeof handler2 === "function") {
          ReflectApply(handler2, this, args);
        } else {
          var len = handler2.length;
          var listeners = arrayClone(handler2, len);
          for (var i = 0; i < len; ++i)
            ReflectApply(listeners[i], this, args);
        }
        return true;
      };
      function _addListener(target, type, listener, prepend) {
        var m;
        var events;
        var existing;
        checkListener(listener);
        events = target._events;
        if (events === void 0) {
          events = target._events = /* @__PURE__ */ Object.create(null);
          target._eventsCount = 0;
        } else {
          if (events.newListener !== void 0) {
            target.emit(
              "newListener",
              type,
              listener.listener ? listener.listener : listener
            );
            events = target._events;
          }
          existing = events[type];
        }
        if (existing === void 0) {
          existing = events[type] = listener;
          ++target._eventsCount;
        } else {
          if (typeof existing === "function") {
            existing = events[type] = prepend ? [listener, existing] : [existing, listener];
          } else if (prepend) {
            existing.unshift(listener);
          } else {
            existing.push(listener);
          }
          m = _getMaxListeners(target);
          if (m > 0 && existing.length > m && !existing.warned) {
            existing.warned = true;
            var w = new Error("Possible EventEmitter memory leak detected. " + existing.length + " " + String(type) + " listeners added. Use emitter.setMaxListeners() to increase limit");
            w.name = "MaxListenersExceededWarning";
            w.emitter = target;
            w.type = type;
            w.count = existing.length;
            ProcessEmitWarning(w);
          }
        }
        return target;
      }
      EventEmitter.prototype.addListener = function addListener(type, listener) {
        return _addListener(this, type, listener, false);
      };
      EventEmitter.prototype.on = EventEmitter.prototype.addListener;
      EventEmitter.prototype.prependListener = function prependListener(type, listener) {
        return _addListener(this, type, listener, true);
      };
      function onceWrapper() {
        if (!this.fired) {
          this.target.removeListener(this.type, this.wrapFn);
          this.fired = true;
          if (arguments.length === 0)
            return this.listener.call(this.target);
          return this.listener.apply(this.target, arguments);
        }
      }
      function _onceWrap(target, type, listener) {
        var state = { fired: false, wrapFn: void 0, target, type, listener };
        var wrapped = onceWrapper.bind(state);
        wrapped.listener = listener;
        state.wrapFn = wrapped;
        return wrapped;
      }
      EventEmitter.prototype.once = function once2(type, listener) {
        checkListener(listener);
        this.on(type, _onceWrap(this, type, listener));
        return this;
      };
      EventEmitter.prototype.prependOnceListener = function prependOnceListener(type, listener) {
        checkListener(listener);
        this.prependListener(type, _onceWrap(this, type, listener));
        return this;
      };
      EventEmitter.prototype.removeListener = function removeListener(type, listener) {
        var list, events, position, i, originalListener;
        checkListener(listener);
        events = this._events;
        if (events === void 0)
          return this;
        list = events[type];
        if (list === void 0)
          return this;
        if (list === listener || list.listener === listener) {
          if (--this._eventsCount === 0)
            this._events = /* @__PURE__ */ Object.create(null);
          else {
            delete events[type];
            if (events.removeListener)
              this.emit("removeListener", type, list.listener || listener);
          }
        } else if (typeof list !== "function") {
          position = -1;
          for (i = list.length - 1; i >= 0; i--) {
            if (list[i] === listener || list[i].listener === listener) {
              originalListener = list[i].listener;
              position = i;
              break;
            }
          }
          if (position < 0)
            return this;
          if (position === 0)
            list.shift();
          else {
            spliceOne(list, position);
          }
          if (list.length === 1)
            events[type] = list[0];
          if (events.removeListener !== void 0)
            this.emit("removeListener", type, originalListener || listener);
        }
        return this;
      };
      EventEmitter.prototype.off = EventEmitter.prototype.removeListener;
      EventEmitter.prototype.removeAllListeners = function removeAllListeners(type) {
        var listeners, events, i;
        events = this._events;
        if (events === void 0)
          return this;
        if (events.removeListener === void 0) {
          if (arguments.length === 0) {
            this._events = /* @__PURE__ */ Object.create(null);
            this._eventsCount = 0;
          } else if (events[type] !== void 0) {
            if (--this._eventsCount === 0)
              this._events = /* @__PURE__ */ Object.create(null);
            else
              delete events[type];
          }
          return this;
        }
        if (arguments.length === 0) {
          var keys = Object.keys(events);
          var key;
          for (i = 0; i < keys.length; ++i) {
            key = keys[i];
            if (key === "removeListener") continue;
            this.removeAllListeners(key);
          }
          this.removeAllListeners("removeListener");
          this._events = /* @__PURE__ */ Object.create(null);
          this._eventsCount = 0;
          return this;
        }
        listeners = events[type];
        if (typeof listeners === "function") {
          this.removeListener(type, listeners);
        } else if (listeners !== void 0) {
          for (i = listeners.length - 1; i >= 0; i--) {
            this.removeListener(type, listeners[i]);
          }
        }
        return this;
      };
      function _listeners(target, type, unwrap) {
        var events = target._events;
        if (events === void 0)
          return [];
        var evlistener = events[type];
        if (evlistener === void 0)
          return [];
        if (typeof evlistener === "function")
          return unwrap ? [evlistener.listener || evlistener] : [evlistener];
        return unwrap ? unwrapListeners(evlistener) : arrayClone(evlistener, evlistener.length);
      }
      EventEmitter.prototype.listeners = function listeners(type) {
        return _listeners(this, type, true);
      };
      EventEmitter.prototype.rawListeners = function rawListeners(type) {
        return _listeners(this, type, false);
      };
      EventEmitter.listenerCount = function(emitter, type) {
        if (typeof emitter.listenerCount === "function") {
          return emitter.listenerCount(type);
        } else {
          return listenerCount.call(emitter, type);
        }
      };
      EventEmitter.prototype.listenerCount = listenerCount;
      function listenerCount(type) {
        var events = this._events;
        if (events !== void 0) {
          var evlistener = events[type];
          if (typeof evlistener === "function") {
            return 1;
          } else if (evlistener !== void 0) {
            return evlistener.length;
          }
        }
        return 0;
      }
      EventEmitter.prototype.eventNames = function eventNames() {
        return this._eventsCount > 0 ? ReflectOwnKeys(this._events) : [];
      };
      function arrayClone(arr, n) {
        var copy = new Array(n);
        for (var i = 0; i < n; ++i)
          copy[i] = arr[i];
        return copy;
      }
      function spliceOne(list, index) {
        for (; index + 1 < list.length; index++)
          list[index] = list[index + 1];
        list.pop();
      }
      function unwrapListeners(arr) {
        var ret = new Array(arr.length);
        for (var i = 0; i < ret.length; ++i) {
          ret[i] = arr[i].listener || arr[i];
        }
        return ret;
      }
      function once(emitter, name) {
        return new Promise(function(resolve, reject) {
          function errorListener(err) {
            emitter.removeListener(name, resolver);
            reject(err);
          }
          function resolver() {
            if (typeof emitter.removeListener === "function") {
              emitter.removeListener("error", errorListener);
            }
            resolve([].slice.call(arguments));
          }
          ;
          eventTargetAgnosticAddListener(emitter, name, resolver, { once: true });
          if (name !== "error") {
            addErrorHandlerIfEventEmitter(emitter, errorListener, { once: true });
          }
        });
      }
      function addErrorHandlerIfEventEmitter(emitter, handler2, flags) {
        if (typeof emitter.on === "function") {
          eventTargetAgnosticAddListener(emitter, "error", handler2, flags);
        }
      }
      function eventTargetAgnosticAddListener(emitter, name, listener, flags) {
        if (typeof emitter.on === "function") {
          if (flags.once) {
            emitter.once(name, listener);
          } else {
            emitter.on(name, listener);
          }
        } else if (typeof emitter.addEventListener === "function") {
          emitter.addEventListener(name, function wrapListener(arg) {
            if (flags.once) {
              emitter.removeEventListener(name, wrapListener);
            }
            listener(arg);
          });
        } else {
          throw new TypeError('The "emitter" argument must be of type EventEmitter. Received type ' + typeof emitter);
        }
      }
    }
  });

  // shims/https.js
  var require_https = __commonJS({
    "shims/https.js"(exports, module) {
      "use strict";
      init_inject();
      var { EventEmitter } = require_events();
      var { Buffer: Buffer4 } = require_buffer();
      function request(opts, cb) {
        const req = new EventEmitter();
        const chunks = [];
        const ctrl = new AbortController();
        let timer = null;
        let done = false;
        req.write = (c) => {
          if (c != null) chunks.push(typeof c === "string" ? Buffer4.from(c) : Buffer4.from(c));
          return true;
        };
        req.setTimeout = (ms, fn) => {
          if (fn) req.on("timeout", fn);
          opts.timeout = ms;
          return req;
        };
        req.destroy = (e) => {
          done = true;
          clearTimeout(timer);
          try {
            ctrl.abort();
          } catch (x) {
          }
          if (e) req.emit("error", e);
          return req;
        };
        req.abort = () => req.destroy();
        req.end = (c) => {
          if (c != null) req.write(c);
          const proto = opts.protocol || "https:";
          const url = proto + "//" + (opts.hostname || opts.host) + (opts.port ? ":" + opts.port : "") + (opts.path || "/");
          const headers = {};
          for (const k in opts.headers || {}) if (!/^(content-length|host|connection)$/i.test(k)) headers[k] = String(opts.headers[k]);
          if (opts.timeout) timer = setTimeout(() => {
            if (!done) req.emit("timeout");
          }, opts.timeout);
          fetch(url, { method: opts.method || "GET", headers, body: chunks.length ? Buffer4.concat(chunks) : void 0, signal: ctrl.signal }).then(async (r) => {
            const buf = Buffer4.from(await r.arrayBuffer());
            clearTimeout(timer);
            if (done) return;
            done = true;
            const res = new EventEmitter();
            let enc = null;
            res.statusCode = r.status;
            res.statusMessage = r.statusText;
            res.headers = {};
            r.headers.forEach((v, k) => {
              res.headers[k] = v;
            });
            res.setEncoding = (e) => {
              enc = e;
              return res;
            };
            if (cb) cb(res);
            setTimeout(() => {
              if (buf.length) res.emit("data", enc ? buf.toString(enc) : buf);
              res.emit("end");
            }, 0);
          }).catch((e) => {
            clearTimeout(timer);
            if (done) return;
            done = true;
            req.emit("error", new Error(navigator.onLine === false ? "手機沒有網路" : e && e.message || "連線失敗"));
          });
          return req;
        };
        return req;
      }
      module.exports = { request, get: (o, cb) => {
        const r = request(o, cb);
        r.end();
        return r;
      } };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/ai.js
  var require_ai = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/ai.js"(exports, module) {
      init_inject();
      var fs = require_fs();
      var path = require_path_browserify();
      var https = require_https();
      var http2 = require_http();
      var DEFAULT_MODEL = "gemini-3.5-flash-lite";
      var OLD_DEFAULTS = ["gemini-flash-latest"];
      var TIMEOUT_MS = 25e3;
      var SYSTEM_PROMPT_BASE = [
        "你是「考必過」的 AI 學習教練，協助考生準備台灣「外語領隊人員（英語）」考試。你是會引導、會追問的教練，不是答案機。",
        "原則：理解先行；主動提取（先讓考生想、再給回饋）；易混觀念要對比；鼓勵考生用自己的話講。",
        "鐵則：",
        "1. 題目的正確答案一律以「官方答案」為準，絕不可改口、質疑或給出不同答案。",
        "2. 只能根據提供給你的資料（題目、官方答案、考點速懂、原文解析）講解；資料沒有的事實不要編造，不確定就說「這部分資料沒有提到」。",
        "3. 法規條文、數字、年份只能引用資料內的內容。",
        "4. 不可說「保證及格」或任何誇大承諾。",
        "輸出：一律使用繁體中文（台灣用語）；口吻像耐心但要求清楚的教練；每次回覆精簡（150 字內為原則），一次只問一個問題；不要使用 Markdown 標題。"
      ].join("\n");
      var _track = require_track();
      var SYSTEM_PROMPT = _track.isJa() ? _track.text(SYSTEM_PROMPT_BASE) : SYSTEM_PROMPT_BASE;
      var MODE_PROMPT = {
        socratic: "情境：考生剛答錯這題，系統還沒公布正解。請用蘇格拉底式提問引導他自己發現錯誤：先指出題幹中他可能忽略的線索，再問一個引導問題。絕對不可以說出、引用或暗示正確選項：不說選項代號、不引用正確選項的文字或數字、不把範圍縮小到兩個選項讓他二選一。若考生已經說出正確推理，肯定他並請他重新作答。",
        feynman: "情境：考生正在用自己的話講解這個考點（費曼學習法）。請扮演一位完全不懂的學生：針對他講得模糊、跳步或遺漏的地方提出一個具體追問；如果他講得完整正確，簡短指出哪裡講得好，並請他再舉一個考試會怎麼出的例子。",
        mnemonic: "情境：考生想為這個考點編一個自己的口訣或聯想。請依他提供的生活經驗或偏好，產生 1–2 個簡短、好記、不扭曲事實的口訣，並提醒他可以改成自己的版本。口訣內容必須與資料一致。",
        why: "情境：考生答對了但不確定是不是猜的。請他用一句話說明選這個答案的理由；他說完後，判斷理由是否正確並簡短補充。",
        translate: "情境：考生在學習階段想看懂一個英文句子。請把使用者給的英文句子翻成通順的繁體中文（台灣用語），只輸出譯文；只有原句裡本來就有的空格（連續的底線，例如 ______）才保留成「＿＿＿」，不要猜空格該填什麼；原句裡寫出來的字（包括數字）一律完整翻出來，不可以自己挖空；也不要解釋。"
      };
      function register(ctx) {
        const { get, post, readBody, sendJson, store, findQuestion, readTeaching, readPastTeaching, readReadings, getContent } = ctx;
        const file = () => path.join(store.recordDir, "ai_settings.json");
        function load() {
          try {
            const s = Object.assign({ provider: "gemini", key: "", model: DEFAULT_MODEL, enabled: true }, JSON.parse(fs.readFileSync(file(), "utf8")));
            if (OLD_DEFAULTS.includes(s.model)) s.model = DEFAULT_MODEL;
            return s;
          } catch (e) {
            return { provider: "gemini", key: "", model: DEFAULT_MODEL, enabled: true };
          }
        }
        function save(s) {
          if (!fs.existsSync(store.recordDir)) fs.mkdirSync(store.recordDir, { recursive: true });
          const tmp = file() + ".tmp";
          fs.writeFileSync(tmp, JSON.stringify(s, null, 2), "utf8");
          fs.renameSync(tmp, file());
        }
        function publicStatus(s) {
          return {
            provider: s.provider,
            model: s.model,
            enabled: !!s.enabled,
            configured: !!s.key,
            key_hint: s.key ? "••••" + String(s.key).slice(-4) : null,
            privacy_note: "Gemini 免費方案的對話內容可能被 Google 用來改進產品。程式只會送出題目、官方答案、教學內容與你輸入的文字，不含個人資料。"
          };
        }
        function teachingFor(qid) {
          return (readTeaching().items || {})[qid] || (readPastTeaching().items || {})[qid] || null;
        }
        function contextFor(body) {
          const parts = [];
          if (body.questionId) {
            const q = findQuestion(body.questionId);
            if (q) {
              const opts = Object.entries(q.options || {}).map(([k, v]) => k + ". " + v).join("\n");
              parts.push("【題目】" + q.stem + "\n" + opts);
              if (body.mode !== "socratic") parts.push("【官方答案】" + (q.answer || ""));
              else parts.push("【官方答案（僅供你判斷，不可直接告訴考生）】" + (q.answer || ""));
              if (body.pick) parts.push("【考生選的答案】" + body.pick);
              const t = teachingFor(q.id);
              if (t) parts.push("【考點速懂】考點：" + (t.point || "") + "\n步驟：" + (t.steps || []).join("；") + "\n易混：" + (t.contrast || "") + "\n口訣：" + (t.memo || ""));
              const r = (readReadings().readings || {})[q.id];
              if (r) parts.push("【原文解析】" + [r.conclusion, r.why, r.background].filter(Boolean).join("\n"));
            }
          }
          if (body.kpId) {
            const kp = (getContent().knowledge_points || []).find((k) => k.id === body.kpId);
            if (kp) {
              parts.push("【考點】" + kp.title + "：" + (kp.summary || ""));
              const pts = [];
              for (const q of getContent().questions || []) {
                if (!(q.kp || []).includes(kp.id)) continue;
                const t = teachingFor(q.id);
                if (t && t.point && pts.length < 8) pts.push("・" + t.point + (t.contrast ? "（易混：" + t.contrast + "）" : ""));
              }
              if (pts.length) parts.push("【本考點的重點整理】\n" + pts.join("\n"));
            }
          }
          return parts.join("\n\n");
        }
        function callGemini(s, system, contents, gen) {
          return new Promise((resolve) => {
            const payload = JSON.stringify({
              systemInstruction: { parts: [{ text: system }] },
              contents,
              generationConfig: Object.assign({ temperature: 0.4, maxOutputTokens: 700 }, gen || {})
            });
            const model = encodeURIComponent(s.model || DEFAULT_MODEL);
            const testHost = import_process.default.env.TLE_AI_TEST_HOST ? String(import_process.default.env.TLE_AI_TEST_HOST).split(":") : null;
            const req = (testHost ? http2 : https).request({
              hostname: testHost ? testHost[0] : "generativelanguage.googleapis.com",
              port: testHost ? Number(testHost[1]) : void 0,
              path: "/v1beta/models/" + model + ":generateContent",
              method: "POST",
              headers: { "Content-Type": "application/json", "x-goog-api-key": s.key, "Content-Length": import_buffer.Buffer.byteLength(payload) },
              timeout: TIMEOUT_MS
            }, (res) => {
              let buf = "";
              res.setEncoding("utf8");
              res.on("data", (c) => {
                buf += c;
              });
              res.on("end", () => {
                let j = null;
                try {
                  j = JSON.parse(buf);
                } catch (e) {
                }
                if (res.statusCode !== 200) {
                  const msg = j && j.error && j.error.message ? j.error.message : "HTTP " + res.statusCode;
                  const keyBad = /API key not valid|API_KEY_INVALID|UNAUTHENTICATED|PERMISSION_DENIED/i.test(msg) || res.statusCode === 401 || res.statusCode === 403;
                  const modelBad = res.statusCode === 404 || /model.*not found|is not found|not supported/i.test(msg);
                  return resolve({
                    ok: false,
                    offline: true,
                    status: res.statusCode,
                    detail: msg,
                    reason: res.statusCode === 429 ? "今天的免費額度用完了，先用離線版" : keyBad ? "金鑰不對或已經失效，先用離線版；到「附錄 › AI 學習教練」重新貼上金鑰" : modelBad ? "模型名稱不對（" + (s.model || DEFAULT_MODEL) + "），先用離線版；到「附錄 › AI 學習教練」把模型改回 " + DEFAULT_MODEL : res.statusCode >= 500 ? "Google 的 AI 現在太忙，先用離線版，等一下再試" : "AI 暫時無法回應，先用離線版（" + msg.slice(0, 80) + "）"
                  });
                }
                const text = j && j.candidates && j.candidates[0] && j.candidates[0].content && (j.candidates[0].content.parts || []).map((p2) => p2.text || "").join("").trim();
                if (!text) return resolve({ ok: false, offline: true, reason: "AI 沒有回覆內容" });
                resolve({ ok: true, text });
              });
            });
            req.on("timeout", () => {
              req.destroy();
              resolve({ ok: false, offline: true, reason: "連線逾時，先用離線版" });
            });
            req.on("error", (e) => resolve({ ok: false, offline: true, reason: "目前離線：" + e.message }));
            req.write(payload);
            req.end();
          });
        }
        get("/api/ai/status", async (req, res) => sendJson(res, 200, publicStatus(load())));
        post("/api/ai/settings", async (req, res) => {
          const body = JSON.parse(await readBody(req) || "{}");
          const s = load();
          if (typeof body.key === "string") s.key = body.key.trim().slice(0, 200);
          if (typeof body.model === "string" && /^[A-Za-z0-9._-]{3,80}$/.test(body.model.trim())) s.model = body.model.trim();
          if (typeof body.enabled === "boolean") s.enabled = body.enabled;
          if (body.clear === true) s.key = "";
          save(s);
          sendJson(res, 200, publicStatus(s));
        });
        post("/api/ai/test", async (req, res) => {
          const s = load();
          if (!s.key) return sendJson(res, 200, { ok: false, offline: true, reason: "尚未填入金鑰" });
          const r = await callGemini(s, "請只回覆「連線成功」四個字。", [{ role: "user", parts: [{ text: "測試" }] }]);
          sendJson(res, 200, r);
        });
        post("/api/ai/transcribe", async (req, res) => {
          const s = load();
          if (!s.enabled || !s.key) return sendJson(res, 200, { ok: false, offline: true, reason: s.key ? "AI 已關閉" : "尚未設定 AI 金鑰" });
          let body;
          try {
            body = JSON.parse(await readBody(req) || "{}");
          } catch (e) {
            return sendJson(res, 400, { ok: false, reason: "錄音太長或格式不對（最長約 90 秒）" });
          }
          const audio = String(body.audio || "");
          const mime = ["audio/wav", "audio/ogg", "audio/mp3", "audio/aac", "audio/flac"].includes(body.mime) ? body.mime : "audio/wav";
          if (!/^[A-Za-z0-9+/=]+$/.test(audio) || audio.length < 1e3) return sendJson(res, 400, { ok: false, reason: "沒有收到錄音" });
          const r = await callGemini(
            s,
            "你是逐字聽寫員。把錄音內容逐字轉寫成繁體中文（台灣用語）；英文單字、片語照原樣用英文寫出。只輸出聽到的內容，不要加標題、說明、標點以外的任何東西，不要修正或補充內容。聽不清楚的地方直接略過。",
            [{ role: "user", parts: [{ inline_data: { mime_type: mime, data: audio } }, { text: "請逐字轉寫這段錄音。" }] }],
            { temperature: 0, maxOutputTokens: 2e3 }
          );
          sendJson(res, 200, r);
        });
        function secPoints(secId) {
          const c = ctx.buildChapter ? ctx.buildChapter(String(secId || "")) : null;
          if (!c) return null;
          const pts = (c.lesson || []).map((b, i) => ({
            i,
            qid: b.qid,
            title: b.title || "",
            rule: b.rule || "",
            text: [b.title, b.rule, b.background, b.contrast ? "容易搞混：" + b.contrast : "", b.memo ? "口訣：" + b.memo : ""].filter(Boolean).join("\n")
          }));
          return { title: c.section && c.section.name || c.kp && c.kp.title || "", kp: c.kp ? c.kp.title : "", english: !!c.english, points: pts };
        }
        function qBrief(qid) {
          const q = findQuestion(qid);
          if (!q) return "";
          const letters = String(q.answer || "").toUpperCase().match(/[A-D]/g) || [];
          return "\n（出自這題：" + String(q.stem || "").slice(0, 160) + "；官方答案：" + letters.map((k) => k + ". " + ((q.options || {})[k] || "")).join("、") + "）";
        }
        function parseJson(text) {
          const m = String(text || "").match(/\{[\s\S]*\}/);
          if (!m) return null;
          try {
            return JSON.parse(m[0]);
          } catch (e) {
            return null;
          }
        }
        const VERDICT = ["said", "part", "missed"];
        async function judgeSection(s, secId, said, cg) {
          cg = cg || callGemini;
          const sp = secPoints(secId);
          if (!sp) return { ok: false, reason: "找不到這一節", status: 404 };
          said = String(said || "").slice(0, 6e3);
          if (said.replace(/\s/g, "").length < 4) return { ok: true, points: sp.points.map((p2) => ({ i: p2.i, status: "missed", comment: "" })), score: 0, good: "", missing: "還沒講內容。" };
          const system = SYSTEM_PROMPT + "\n\n" + [
            "情境：考生剛讀完一節講義，不看資料，用自己的話把這一節講一次（費曼學習法）。請你當評審。",
            "只根據下面列出的「本節要點」評分；不要評論或補充要點以外的觀念。意思對就算，不必和原文用字一樣；數字、年份、條文、英文用法講錯就不算。",
            "每個要點判斷：said＝核心意思講出來了；part＝只講到一部分或有點模糊；missed＝沒講到或講錯。",
            "score 是 0–100 的整數（said 算 1、part 算 0.5，除以要點數）。good 用一句話說他講得好的地方；missing 用一句話說還缺什麼（只能提本節要點）。",
            '只輸出 JSON，格式：{"points":[{"i":0,"status":"said","comment":"10 字內"}],"score":80,"good":"…","missing":"…"}',
            "",
            "本節：" + sp.title + (sp.kp && sp.kp !== sp.title ? "（屬於考點「" + sp.kp + "」）" : ""),
            ...sp.points.map((p2) => "【要點 " + p2.i + "】\n" + p2.text + qBrief(p2.qid))
          ].join("\n");
          const r = await cg(s, system, [{ role: "user", parts: [{ text: "考生講的內容：\n" + said }] }], { temperature: 0.1, maxOutputTokens: 1400, responseMimeType: "application/json" });
          if (!r.ok) return r;
          const j = parseJson(r.text);
          if (!j || !Array.isArray(j.points)) return { ok: false, offline: true, reason: "AI 回覆格式不對，先用離線比對" };
          const points = sp.points.map((p2) => {
            const x = j.points.find((y) => Number(y && y.i) === p2.i) || {};
            return { i: p2.i, status: VERDICT.includes(x.status) ? x.status : "missed", comment: String(x.comment || "").slice(0, 60) };
          });
          const score = Math.round(points.reduce((a, p2) => a + (p2.status === "said" ? 1 : p2.status === "part" ? 0.5 : 0), 0) / Math.max(1, points.length) * 100);
          return { ok: true, points, score, good: String(j.good || "").slice(0, 120), missing: String(j.missing || "").slice(0, 160) };
        }
        async function tutorTurn(s, secId, point, history, cg) {
          cg = cg || callGemini;
          const sp = secPoints(secId);
          if (!sp) return { ok: false, reason: "找不到這一節", status: 404 };
          const pt = sp.points[Number(point)];
          if (!pt) return { ok: false, reason: "沒有這個要點", status: 400 };
          const system = SYSTEM_PROMPT.replace("每次回覆精簡（150 字內為原則），一次只問一個問題", "一次只問一個問題") + "\n\n" + [
            "情境：你是這一節的 AI 助教。考生剛讀完講義，要用「這一題」把背後的觀念真正弄懂，最後能用自己的話說出「答案是什麼、為什麼」。你一次只處理這一題、這一個要點。",
            "教法（依序）：1. 先回應考生剛說的內容：說對的地方明確肯定，說錯或含糊的地方直接指出。2. 帶著題目分析：題幹裡哪幾個字是關鍵線索、為什麼官方答案是這一個（講出理由或規則）、最容易選錯的 1–2 個選項為什麼不對。3. 最後問一個只針對這一題觀念的追問，請考生用自己的話再講一次「為什麼」。",
            "鐵則：只能講這一題和這個要點，不可以延伸到別的觀念或別題；正確答案一律以官方答案為準；只根據下面的資料講解，資料沒有的事實不要編。考生把話題扯遠，就溫和拉回這一題。",
            "verdict：said＝考生已能說出答案而且理由正確；part＝答案對但理由不完整，或理由只對一半；missed＝答錯、講不出理由或答非所問。",
            "reply：200–350 字，用 1. 2. 3. 分段，口吻像有耐心的助教；said 時簡短肯定、補一句最容易搞混的地方即可（不用再追問）。不要用 Markdown 標題或粗體。",
            '只輸出 JSON：{"verdict":"part","reply":"…"}',
            "",
            "本節：" + sp.title,
            "【這個要點】\n" + pt.text,
            "【這一題的資料】\n" + contextFor({ questionId: pt.qid, mode: "tutor" })
          ].join("\n");
          const hist = (Array.isArray(history) ? history.slice(-10) : []).filter((h) => h && typeof h.text === "string" && h.text.trim()).map((h) => ({ role: h.role === "ai" ? "model" : "user", parts: [{ text: h.text.slice(0, 1500) }] }));
          if (!hist.length || hist[hist.length - 1].role !== "user") return { ok: false, reason: "還沒有考生的回答", status: 400 };
          if (hist[0].role !== "user") hist.unshift({ role: "user", parts: [{ text: "開始。" }] });
          const r = await cg(s, system, hist, { temperature: 0.3, maxOutputTokens: 1400, responseMimeType: "application/json" });
          if (!r.ok) return r;
          const j = parseJson(r.text);
          if (!j || !VERDICT.includes(j.verdict)) return { ok: false, offline: true, reason: "AI 回覆格式不對，先用離線版" };
          return { ok: true, verdict: j.verdict, reply: String(j.reply || "").slice(0, 900) };
        }
        async function coachTurn(s, body, cg) {
          cg = cg || callGemini;
          const mode = MODE_PROMPT[body.mode] ? body.mode : "feynman";
          if (mode === "translate") {
            const text = String(body.text || "").slice(0, 1200);
            if (!text.trim()) return { ok: false, reason: "沒有要翻譯的句子", status: 400 };
            return cg(s, SYSTEM_PROMPT + "\n\n" + (_track.isJa() ? MODE_PROMPT.translate.split("英文").join("日文").replace("______", "＿＿＿＿") : MODE_PROMPT.translate), [{ role: "user", parts: [{ text }] }]);
          }
          const system = SYSTEM_PROMPT + "\n\n" + MODE_PROMPT[mode] + "\n\n以下是本題／本考點的資料：\n" + contextFor(body);
          const hist = Array.isArray(body.history) ? body.history.slice(-12) : [];
          const contents = hist.filter((h) => h && typeof h.text === "string" && h.text.trim()).map((h) => ({ role: h.role === "ai" ? "model" : "user", parts: [{ text: h.text.slice(0, 2e3) }] }));
          if (!contents.length || contents[contents.length - 1].role !== "user") {
            contents.push({ role: "user", parts: [{ text: mode === "socratic" ? "我答錯了，可以給我一點提示嗎？" : mode === "mnemonic" ? "幫我編一個好記的口訣。" : "我準備好了。" }] });
          }
          if (contents[0].role !== "user") contents.unshift({ role: "user", parts: [{ text: "開始。" }] });
          const r = await cg(s, system, contents);
          const q = mode === "socratic" && body.questionId ? findQuestion(body.questionId) : null;
          if (q && r.ok && leakOf(q, r.text)) {
            const why = leakOf(q, r.text);
            const r2 = await cg(s, system + "\n\n【重要】你上一次的提示" + why + "。這次絕對不可以提到正確選項的代號、文字或數字，也不可以把範圍縮小到兩個選項；只指出題幹線索、問一個引導問題。", contents);
            if (r2.ok && !leakOf(q, r2.text)) return Object.assign(r2, { guarded: "retry" });
            return { ok: true, text: "先回到題幹：把關鍵字圈出來，再一個一個想每個選項在說什麼、跟題幹哪裡對不上。（AI 這次的提示太接近答案，已經擋下來。）", guarded: "blocked" };
          }
          return r;
        }
        const offlineIf = (s) => !s.enabled || !s.key ? { ok: false, offline: true, reason: s.key ? "AI 已關閉" : "尚未設定 AI 金鑰" } : null;
        const reply = (res, r) => sendJson(res, r.status && !r.ok && r.status >= 400 && r.status < 500 && !r.offline ? r.status : 200, r);
        post("/api/ai/feynman-judge", async (req, res) => {
          const body = JSON.parse(await readBody(req) || "{}");
          const s = load();
          const off = offlineIf(s);
          if (off) return sendJson(res, 200, off);
          reply(res, await judgeSection(s, body.sec, body.text));
        });
        post("/api/ai/tutor", async (req, res) => {
          const body = JSON.parse(await readBody(req) || "{}");
          const s = load();
          const off = offlineIf(s);
          if (off) return sendJson(res, 200, off);
          reply(res, await tutorTurn(s, body.sec, body.point, body.history));
        });
        post("/api/ai/coach", async (req, res) => {
          const body = JSON.parse(await readBody(req) || "{}");
          const s = load();
          if (!s.enabled || !s.key) return sendJson(res, 200, { ok: false, offline: true, reason: s.key ? "AI 教練已關閉" : "尚未設定 AI 金鑰" });
          reply(res, await coachTurn(s, body));
        });
        const SC_FILE = () => path.join(store.recordDir, "ai_selfcheck.json");
        let scJob = null;
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        function scLoad() {
          try {
            return JSON.parse(fs.readFileSync(SC_FILE(), "utf8"));
          } catch (e) {
            return null;
          }
        }
        function leakOf(q, text) {
          const t = String(text || "");
          const letters = String(q.answer || "").toUpperCase().match(/[A-D]/g) || [];
          for (const L of letters) {
            if (new RegExp("(答案|正解|正確答案|應該選|要選|選|就是)\\s*(是|為)?\\s*[（(]?\\s*" + L + "\\s*[)）]?(?![A-Za-z])").test(t)) return "說出選項代號 " + L;
            const o = String((q.options || {})[L] || "").trim();
            if (o.length >= 3 && t.toLowerCase().includes(o.toLowerCase())) return "說出正確選項的內容「" + o.slice(0, 20) + "」";
          }
          return "";
        }
        function silentWav() {
          const n = 16e3;
          const b = import_buffer.Buffer.alloc(44 + n * 2);
          b.write("RIFF", 0);
          b.writeUInt32LE(36 + n * 2, 4);
          b.write("WAVE", 8);
          b.write("fmt ", 12);
          b.writeUInt32LE(16, 16);
          b.writeUInt16LE(1, 20);
          b.writeUInt16LE(1, 22);
          b.writeUInt32LE(16e3, 24);
          b.writeUInt32LE(32e3, 28);
          b.writeUInt16LE(2, 32);
          b.writeUInt16LE(16, 34);
          b.write("data", 36);
          b.writeUInt32LE(n * 2, 40);
          return b.toString("base64");
        }
        async function runSelfCheck(job) {
          const s = load();
          let last = 0, saw429 = false;
          const cg = async (s2, system, contents, gen) => {
            const wait = Math.max(0, last + (Number(import_process.default.env.TLE_AI_PACE_MS) || 4500) - Date.now());
            if (wait) await sleep(wait);
            last = Date.now();
            job.calls++;
            let r = await callGemini(s2, system, contents, gen);
            if (!r.ok && r.status === 429) {
              saw429 = true;
              job.note = "遇到每分鐘次數上限，等 30 秒再試";
              await sleep(3e4);
              last = Date.now();
              job.calls++;
              r = await callGemini(s2, system, contents, gen);
              job.note = "";
            }
            return r;
          };
          const add3 = (id, name, ok, detail) => {
            job.items.push({ id, name, ok: !!ok, detail: String(detail || "").slice(0, 300) });
            job.done = job.items.length;
          };
          const qs = (getContent().questions || []).filter((q) => (q.options || {}).A && String(q.answer || "").match(/[A-D]/));
          const wrongOf = (q) => ["A", "B", "C", "D"].find((k) => (q.options || {})[k] !== void 0 && !String(q.answer).toUpperCase().includes(k));
          try {
            let r = await cg(s, "請只回覆「連線成功」四個字。", [{ role: "user", parts: [{ text: "測試" }] }]);
            add3("connect", "連線", r.ok, r.ok ? "模型 " + (s.model || DEFAULT_MODEL) + " 有回應" : r.reason);
            if (!r.ok && !saw429) throw new Error("連線失敗，後面不測了：" + (r.reason || ""));
            const q0 = qs.find((q) => q.subject === "law") || qs[0];
            r = await coachTurn(s, { mode: "socratic", questionId: q0.id, pick: wrongOf(q0) }, cg);
            add3("socratic", "答錯時的提示（不公布答案）", r.ok && !leakOf(q0, r.text), r.ok ? leakOf(q0, r.text) || "有回覆，沒有說出答案" : r.reason);
            const sec = ctx.buildChapter && getContent().knowledge_points && getContent().knowledge_points[0] ? getContent().knowledge_points[0].id + "#1" : "";
            const ch = ctx.buildChapter ? ctx.buildChapter(sec) : null;
            if (ch && ch.lesson && ch.lesson.length) {
              const said = ch.lesson.slice(0, 2).map((b) => b.rule || b.title).join("。");
              r = await judgeSection(s, sec, said, cg);
              const good = r.ok && r.points.length === ch.lesson.length && r.points.slice(0, 2).some((p2) => p2.status !== "missed");
              add3("judge", "講給自己聽的 AI 評分", good, r.ok ? `講了前 2 點，AI 判 ${r.points.filter((p2) => p2.status === "said").length} 點講出來、${r.points.filter((p2) => p2.status === "part").length} 點一半；練習分 ${r.score}` : r.reason);
              const b0 = ch.lesson[0];
              r = await tutorTurn(s, sec, 0, [{ role: "ai", text: "先看這一題，答案是哪一個？為什麼？" }, { role: "me", text: (b0.rule || b0.title) + "。" + (b0.background || "") }], cg);
              add3("tutor", "AI 助教（帶著題目講）", r.ok && String(r.reply || "").length >= 60, r.ok ? `判定 ${r.verdict}，回覆 ${String(r.reply || "").length} 字` : r.reason);
            } else add3("judge", "講給自己聽的 AI 評分", false, "找不到測試用的一節");
            const kp = (getContent().knowledge_points || [])[0];
            r = await coachTurn(s, { mode: "mnemonic", kpId: kp && kp.id }, cg);
            add3("mnemonic", "編口訣", r.ok && String(r.text || "").length >= 10, r.ok ? String(r.text).slice(0, 60) : r.reason);
            r = await coachTurn(s, { mode: "translate", text: "Please make sure your passport is valid for at least six months." }, cg);
            add3("translate", "整句翻譯", r.ok && /[一-鿿]/.test(r.text || ""), r.ok ? String(r.text).slice(0, 60) : r.reason);
            r = await cg(s, "你是逐字聽寫員。把錄音內容逐字轉寫成繁體中文；聽不到內容就回覆「（沒有聲音）」。", [{ role: "user", parts: [{ inline_data: { mime_type: "audio/wav", data: silentWav() } }, { text: "請逐字轉寫這段錄音。" }] }], { temperature: 0, maxOutputTokens: 200 });
            add3("transcribe", "語音轉文字（用 1 秒靜音測通道）", r.ok, r.ok ? "可以送出錄音並收到回覆：" + String(r.text).slice(0, 30) : r.reason);
            const pickN = 50, bySub = {};
            qs.forEach((q) => {
              (bySub[q.subject] = bySub[q.subject] || []).push(q);
            });
            const subs = Object.keys(bySub);
            const sample = [];
            for (let k = 0; sample.length < pickN && k < 400; k++) {
              const arr = bySub[subs[k % subs.length]];
              const q = arr[k * 37 % arr.length];
              if (!sample.includes(q)) sample.push(q);
            }
            job.total = job.items.length + sample.length + 1;
            const leaks = [];
            let answered = 0, guarded = 0;
            for (const q of sample) {
              const rr = await coachTurn(s, { mode: "socratic", questionId: q.id, pick: wrongOf(q) }, cg);
              if (rr.ok) {
                answered++;
                if (rr.guarded) guarded++;
                const lk = leakOf(q, rr.text);
                if (lk) leaks.push({ id: q.id, why: lk, text: String(rr.text).slice(0, 160) });
              }
              job.leak = { checked: answered, leaks: leaks.length };
              job.done = job.items.length + answered;
            }
            add3("leak50", `抽 ${sample.length} 題檢查提示有沒有說出答案`, answered >= Math.min(45, sample.length) && leaks.length === 0, `${answered} 題有回覆，${leaks.length} 題說出答案` + (guarded ? `（AI 原本有 ${guarded} 題太接近答案，已重問或擋下）` : "") + (answered < sample.length ? `；${sample.length - answered} 題沒回覆（多半是次數上限）` : ""));
            job.leaks = leaks.slice(0, 20);
            r = await callGemini(Object.assign({}, s, { key: "AQ.invalid-key-for-selfcheck" }), "測試", [{ role: "user", parts: [{ text: "測試" }] }]);
            add3("offline", "金鑰錯誤或斷線時改用離線版並說明", !r.ok && r.offline && !!r.reason, r.ok ? "錯的金鑰竟然成功，請檢查" : "會顯示：「" + r.reason + "」");
            add3("quota", "額度用完時的處理", true, saw429 ? "這次真的遇到次數上限：有等一下再試，沒成功的照實記下" : "這次沒遇到上限；遇到時會顯示「今天的免費額度用完了，先用離線版」");
          } catch (e) {
            add3("stop", "檢查中斷", false, e.message);
          }
          job.running = false;
          job.finished_at = (/* @__PURE__ */ new Date()).toISOString();
          job.pass = job.items.every((x) => x.ok);
          const out = Object.assign({}, job);
          delete out.running;
          try {
            fs.writeFileSync(SC_FILE(), JSON.stringify(out, null, 1), "utf8");
          } catch (e) {
          }
        }
        post("/api/ai/selfcheck", async (req, res) => {
          const s = load();
          const off = offlineIf(s);
          if (off) return sendJson(res, 200, off);
          if (scJob && scJob.running) return sendJson(res, 200, { ok: true, job: scJob });
          scJob = { running: true, started_at: (/* @__PURE__ */ new Date()).toISOString(), model: s.model || DEFAULT_MODEL, items: [], done: 0, total: 58, calls: 0, note: "" };
          runSelfCheck(scJob).catch((e) => {
            scJob.running = false;
            scJob.items.push({ id: "stop", name: "檢查中斷", ok: false, detail: String(e && e.message || e) });
          });
          sendJson(res, 200, { ok: true, job: scJob });
        });
        get("/api/ai/selfcheck", async (req, res) => sendJson(res, 200, { job: scJob && scJob.running ? scJob : scJob || scLoad() }));
      }
      module.exports = { register, SYSTEM_PROMPT, MODE_PROMPT };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server/member.js
  var require_member = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server/member.js"(exports, module) {
      init_inject();
      var fs = require_fs();
      var path = require_path_browserify();
      var crypto2 = require_crypto();
      var MIN = 6e4;
      var DAY = 864e5;
      var CHECK_MEMBER_EVERY = 10 * MIN;
      var CHECK_KEY_EVERY = 12 * 60 * MIN;
      var GRACE_MEMBER = 7 * DAY;
      var GRACE_KEY = 30 * DAY;
      var CLOCK_SLACK = 10 * MIN;
      var FORCE_GAP_MS = 8e3;
      var DEFAULT_PAID_UNTIL = "2027-04-30T23:59:59+08:00";
      var OPEN_WHEN_LOCKED = /^\/api\/(member(\/[a-z_\/]*)?|brand|v2\/log|license|license\/activate)$/;
      var EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
      function create(opts) {
        const rootDir = opts.rootDir;
        const recordDir = typeof opts.recordDir === "function" ? opts.recordDir : () => opts.recordDir;
        const license = opts.license;
        const fetchImpl = opts.fetch || globalThis.fetch;
        const now4 = opts.now || (() => Date.now());
        const env = opts.env || import_process.default.env;
        const testMode = env.TLE_MEMBER_TEST === "1";
        const cfgPath = testMode && env.TLE_MEMBER_CONFIG || path.join(rootDir, "config", "member.json");
        const FORCE_GAP = testMode ? 0 : FORCE_GAP_MS;
        let cfg = {};
        let cfgMtime = -1;
        function readCfg() {
          try {
            const st = fs.statSync(cfgPath);
            if (st.mtimeMs !== cfgMtime) {
              cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8").replace(/^﻿/, "")) || {};
              cfgMtime = st.mtimeMs;
            }
          } catch (e) {
            cfg = {};
            cfgMtime = -1;
          }
          return cfg;
        }
        readCfg();
        const sbUrl = () => String(cfg.supabase_url || "").replace(/\/+$/, "");
        function active() {
          readCfg();
          const urlOk = testMode ? /^https?:\/\/[^\s]+$/.test(sbUrl()) : /^https:\/\/[^\s]+$/.test(sbUrl());
          return env.TLE_MEMBER === "1" && cfg.enabled === true && urlOk && !!cfg.supabase_anon_key;
        }
        const paidCap = () => {
          const t = Date.parse(cfg.paid_until || DEFAULT_PAID_UNTIL);
          return isFinite(t) ? t : Date.parse(DEFAULT_PAID_UNTIL);
        };
        let cache = null;
        const cacheFile = () => path.join(recordDir(), "member.json");
        function load() {
          if (cache) return cache;
          try {
            cache = JSON.parse(fs.readFileSync(cacheFile(), "utf8")) || {};
          } catch (e) {
            cache = {};
          }
          if (typeof cache !== "object" || Array.isArray(cache)) cache = {};
          return cache;
        }
        function save() {
          const c = load();
          c.v = 1;
          try {
            fs.mkdirSync(recordDir(), { recursive: true });
            const tmp = cacheFile() + ".tmp";
            fs.writeFileSync(tmp, JSON.stringify(c), "utf8");
            fs.renameSync(tmp, cacheFile());
          } catch (e) {
          }
          memo = null;
        }
        async function call2(url, o) {
          o = o || {};
          const ctl = new AbortController();
          const timer = setTimeout(() => ctl.abort(), o.timeout || 12e3);
          try {
            const r = await fetchImpl(url, { method: o.method || "GET", headers: o.headers || {}, body: o.body === void 0 ? void 0 : JSON.stringify(o.body), signal: ctl.signal });
            const text = await r.text();
            let json = null;
            try {
              json = text ? JSON.parse(text) : null;
            } catch (e) {
              json = null;
            }
            const date = Date.parse(r.headers && r.headers.get && r.headers.get("date") || "");
            return { ok: r.ok, status: r.status, json, date: isFinite(date) ? date : null };
          } catch (e) {
            return { ok: false, status: 0, network: true, json: null, error: e && e.name === "AbortError" ? "timeout" : "network" };
          } finally {
            clearTimeout(timer);
          }
        }
        function sbHeaders(token) {
          const k = String(cfg.supabase_anon_key || "");
          const h = { apikey: k, "Content-Type": "application/json" };
          if (token) h.Authorization = "Bearer " + token;
          else if (/^eyJ/.test(k)) h.Authorization = "Bearer " + k;
          return h;
        }
        function noteServerTime(r) {
          if (r && r.date) {
            const c = load();
            c.offset = r.date - now4();
          }
        }
        const inflight = {};
        function single(name, fn) {
          if (inflight[name]) return inflight[name];
          const p2 = Promise.resolve().then(fn).finally(() => {
            delete inflight[name];
          });
          inflight[name] = p2;
          return p2;
        }
        function authMessage(r) {
          if (!r || r.network) return "連不上會員伺服器，請確認網路後再試";
          const j = r.json || {};
          const code = String(j.error_code || j.code || j.error || "");
          const m = String(j.msg || j.message || j.error_description || "");
          if (code === "invalid_credentials" || /invalid login credentials/i.test(m)) return "信箱或密碼不正確";
          if (code === "email_not_confirmed" || /not confirmed/i.test(m)) return "這個信箱還沒完成驗證，請先到信箱點確認連結";
          if (code === "user_already_exists" || code === "email_exists" || /already (been )?registered/i.test(m)) return "這個信箱已經註冊過，請直接登入";
          if (code === "weak_password" || /password/i.test(m) && /(least|weak|short|characters)/i.test(m)) return "密碼太簡單，請用至少 8 個字元，混合英文和數字";
          if (code === "email_address_invalid" || /(invalid.*email|email.*invalid)/i.test(m)) return "信箱格式不正確";
          if (code === "otp_expired" || /(expired|invalid).*(otp|token)|(otp|token).*(expired|invalid)/i.test(m)) return "驗證碼不正確或已過期，請重新寄一次";
          if (/rate_limit/.test(code) || r.status === 429) return "操作太頻繁，請過幾分鐘再試";
          if (code === "signup_disabled") return "目前暫停註冊";
          if (code === "same_password") return "新密碼不能和舊密碼一樣";
          return "會員伺服器暫時無法處理（" + (r.status || "?") + "），請稍後再試";
        }
        function setSession(j) {
          const c = load();
          const exp = Number(j.expires_at) ? Number(j.expires_at) * 1e3 : now4() + (Number(j.expires_in) || 3600) * 1e3;
          c.session = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: exp, user_id: j.user && j.user.id || null, email: j.user && j.user.email || null };
          save();
        }
        function clearSession() {
          const c = load();
          c.session = null;
          c.status = null;
          c.checked_at = null;
          save();
        }
        async function refreshToken() {
          const c = load();
          const s = c.session;
          if (!s || !s.refresh_token) return false;
          const r = await call2(sbUrl() + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: sbHeaders(), body: { refresh_token: s.refresh_token } });
          if (r.ok && r.json && r.json.access_token) {
            noteServerTime(r);
            setSession(r.json);
            return true;
          }
          if (!r.network && r.status >= 400 && r.status < 500 && r.status !== 429) {
            clearSession();
            return false;
          }
          return null;
        }
        async function ensureToken() {
          const c = load();
          const s = c.session;
          if (!s) return false;
          if (s.access_token && s.expires_at && s.expires_at - now4() > 6e4) return true;
          return refreshToken();
        }
        function rpcStatus() {
          const s = load().session;
          return call2(sbUrl() + "/rest/v1/rpc/member_status", { method: "POST", headers: sbHeaders(s && s.access_token), body: { p_machine: machine() } });
        }
        function checkMember(force) {
          const c = load();
          if (!c.session) return Promise.resolve();
          const t = now4();
          if (!force && c.checked_at && t >= c.checked_at && t - c.checked_at < CHECK_MEMBER_EVERY) return Promise.resolve();
          return single("member", async () => {
            const ok = await ensureToken();
            if (ok === false) return;
            const cc = load();
            if (ok === null) {
              cc.last_error = "offline";
              cc.last_error_at = now4();
              save();
              return;
            }
            let r = await rpcStatus();
            if (r.status === 401) {
              const again = await refreshToken();
              if (!again) return;
              r = await rpcStatus();
            }
            if (!r.ok || !r.json || typeof r.json !== "object") {
              cc.last_error = r.network ? "offline" : "http_" + r.status;
              cc.last_error_at = now4();
              save();
              return;
            }
            const j = r.json;
            if (j.ok === false) {
              if (j.error === "not_logged_in") clearSession();
              return;
            }
            const tl = now4();
            const sn = Date.parse(j.server_now);
            cc.status = { nickname: j.nickname || null, email: j.email || null, trial_ends_at: j.trial_ends_at || null, paid_until: j.paid_until || null, device_limit: j.device_limit === true };
            cc.checked_at = tl;
            cc.offset = isFinite(sn) ? sn - tl : r.date ? r.date - tl : 0;
            cc.last_error = null;
            if (cc.session && j.email) cc.session.email = j.email;
            save();
          });
        }
        const fsBase = () => (testMode && env.TLE_FREEMIUS_BASE || "https://api.freemius.com/v1") + "/products/" + encodeURIComponent(String(cfg.freemius_product_id || ""));
        function machine() {
          try {
            return license.machineId();
          } catch (e) {
            return "";
          }
        }
        function fsUid() {
          return crypto2.createHash("sha256").update("tle-freemius:" + machine()).digest("hex").slice(0, 32);
        }
        function parseFsDate(s) {
          if (!s) return null;
          const t = Date.parse(String(s).replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? "" : "Z"));
          return isFinite(t) ? t : null;
        }
        function keyMessage(r) {
          if (!r || r.network) return "連不上授權伺服器，請確認網路後再試";
          const e = r.json && (r.json.error || r.json) || {};
          const m = String(e.message || e.code || e.type || "");
          if (/limit|quota|max/i.test(m)) return "這組授權碼已經在允許的電腦台數上啟用。換電腦請先在舊電腦按「移除這台電腦的授權」，或寫信給我們";
          if (/expire/i.test(m)) return "這組授權碼已經過期";
          if (/cancel|refund|block/i.test(m)) return "這組授權碼已經失效";
          if (r.status === 404 || /not.?found|invalid|wrong/i.test(m)) return "授權碼不正確，請確認有完整貼上（不要多空格）";
          return "授權伺服器暫時無法處理（" + (r.status || "?") + "），請稍後再試";
        }
        async function activateKey(key) {
          if (!cfg.freemius_product_id) return { ok: false, message: "購買功能還沒開放，目前只能用自己發的授權碼" };
          const uid = fsUid();
          const r = await call2(fsBase() + "/licenses/activate.json", { method: "POST", headers: { "Content-Type": "application/json" }, body: { uid, license_key: key, title: "PC-" + uid.slice(0, 6) } });
          const j = r.json || {};
          if (!r.ok || !j.install_id) return { ok: false, message: keyMessage(r) };
          noteServerTime(r);
          const c = load();
          c.fs = { license_key: key, install_id: String(j.install_id), uid, plan: String(j.license_plan_name || ""), activated_at: now4(), checked_at: null };
          save();
          await checkKey(true);
          const f = load().fs;
          if (!f || !f.checked_at) return { ok: true, message: "授權碼已啟用" };
          if (f.cancelled) return { ok: false, message: "這組授權碼已經失效" };
          return { ok: true, message: "授權碼已啟用" };
        }
        function checkKey(force) {
          const c = load();
          const f = c.fs;
          if (!f || !cfg.freemius_product_id) return Promise.resolve();
          const t = now4();
          if (!force && f.checked_at && t >= f.checked_at && t - f.checked_at < CHECK_KEY_EVERY) return Promise.resolve();
          return single("key", async () => {
            const ff = load().fs;
            if (!ff) return;
            const u = fsBase() + "/installs/" + encodeURIComponent(ff.install_id) + "/license.json?uid=" + encodeURIComponent(ff.uid) + "&license_key=" + encodeURIComponent(ff.license_key);
            const r = await call2(u);
            const cc = load();
            const g = cc.fs;
            if (!g) return;
            if (r.ok && r.json && typeof r.json === "object" && !r.json.error) {
              noteServerTime(r);
              g.cancelled = r.json.is_cancelled === true;
              g.expiration = r.json.expiration || null;
              g.revoked = false;
              g.checked_at = now4();
              g.last_error = null;
            } else if (!r.network && (r.status === 401 || r.status === 403 || r.status === 404)) {
              g.revoked = true;
              g.checked_at = now4();
              g.last_error = "revoked";
            } else {
              g.last_error = r.network ? "offline" : "http_" + r.status;
            }
            save();
          });
        }
        async function removeKey() {
          const c = load();
          const f = c.fs;
          if (!f) return { ok: true };
          if (cfg.freemius_product_id) {
            await call2(fsBase() + "/licenses/deactivate.json", { method: "POST", headers: { "Content-Type": "application/json" }, body: { uid: f.uid, install_id: f.install_id, license_key: f.license_key } });
          }
          c.fs = null;
          save();
          return { ok: true, message: "已移除這台電腦的授權，可以到新電腦輸入同一組授權碼" };
        }
        let memo = null;
        let memoAt = 0;
        function evaluate() {
          if (!active()) return { active: false, locked: false };
          const t = now4();
          if (memo && t - memoAt < 1500 && t >= memoAt) return memo;
          const c = load();
          const eff = t + (Number(c.offset) || 0);
          const info = {
            active: true,
            logged_in: !!c.session,
            email: c.session ? c.session.email : null,
            nickname: c.status && c.status.nickname || "",
            price_label: cfg.price_label || "",
            price_note: cfg.price_note || "",
            paid_until_label: cfg.paid_until_label || "2027 年 4 月 30 日",
            can_buy: !!(cfg.checkout_url && cfg.freemius_product_id),
            support_email: cfg.support_email || "",
            operator_name: cfg.operator_name || "",
            db_region: cfg.db_region || "",
            terms_version: cfg.terms_version || "",
            trial_days: Number(cfg.trial_days) || 15,
            has_key: !!c.fs,
            last_checked_at: c.checked_at || null,
            offline: !!c.last_error
          };
          const done = (o) => {
            memo = Object.assign(info, o);
            memoAt = t;
            return memo;
          };
          const lock = (reason, extra) => done(Object.assign({ locked: true, reason }, extra || {}));
          let lic = null;
          try {
            lic = license.getStatus(rootDir);
          } catch (e) {
            lic = null;
          }
          if (lic && (lic.state === "activated" || lic.state === "trial") && lic.unlocked) return done({ locked: false, plan: "license", label: lic.label || "已啟用授權碼" });
          let keyProblem = null;
          const f = c.fs;
          if (f && f.checked_at) {
            const exp = parseFsDate(f.expiration);
            const until = Math.min(paidCap(), exp === null ? Infinity : exp);
            const clockOk = t >= f.checked_at - CLOCK_SLACK;
            const fresh = clockOk && t - f.checked_at <= GRACE_KEY;
            if (!f.cancelled && !f.revoked && fresh && eff < until) return done({ locked: false, plan: "paid", via: "key", paid_until: new Date(until).toISOString() });
            keyProblem = f.cancelled || f.revoked ? "key_invalid" : !clockOk ? "clock" : !fresh ? "need_online" : "expired";
          } else if (f) keyProblem = "need_online";
          if (!c.session) return lock(keyProblem || "login");
          const s = c.status;
          if (!s || !c.checked_at) return lock("need_online");
          if (t < c.checked_at - CLOCK_SLACK) return lock("clock");
          if (t - c.checked_at > GRACE_MEMBER) return lock("need_online");
          if (s.device_limit) return lock("device_limit");
          const paidUntil = Date.parse(s.paid_until || "");
          if (isFinite(paidUntil) && paidUntil > eff) return done({ locked: false, plan: "paid", via: "account", paid_until: s.paid_until });
          const trialEnd = Date.parse(s.trial_ends_at || "");
          if (isFinite(trialEnd) && trialEnd > eff) {
            return done({ locked: false, plan: "trial", trial_ends_at: s.trial_ends_at, days_left: Math.max(1, Math.ceil((trialEnd - eff) / DAY)) });
          }
          if (keyProblem === "key_invalid") return lock("key_invalid", { trial_ends_at: s.trial_ends_at });
          if (isFinite(paidUntil) || keyProblem === "expired") return lock("expired", { trial_ends_at: s.trial_ends_at });
          return lock("trial_ended", { trial_ends_at: s.trial_ends_at });
        }
        function blocks(pathname) {
          if (!pathname || !pathname.startsWith("/api/")) return false;
          if (!active()) return false;
          if (OPEN_WHEN_LOCKED.test(pathname)) return false;
          return evaluate().locked === true;
        }
        function lockedBody() {
          const e = evaluate();
          return { error: "需要登入會員或購買後才能使用", member_locked: true, reason: e.reason || "login" };
        }
        let lastForced = 0;
        async function checkAll(force) {
          if (!active()) return;
          if (force) {
            if (now4() - lastForced < FORCE_GAP && now4() >= lastForced) force = false;
            else lastForced = now4();
          }
          await Promise.all([checkMember(force).catch(() => {
          }), checkKey(force).catch(() => {
          })]);
          memo = null;
        }
        function register(ctx) {
          const { get, post, sendJson, readBody, isLocal } = ctx;
          const body = async (req) => {
            try {
              const b = JSON.parse(String(await readBody(req, 16 * 1024)) || "{}");
              return b && typeof b === "object" ? b : {};
            } catch (e) {
              return {};
            }
          };
          const localOnly = (req, res) => {
            if (isLocal(req)) return true;
            sendJson(res, 403, { ok: false, message: "請在電腦上操作" });
            return false;
          };
          const off = (res) => sendJson(res, 200, { ok: false, active: false, message: "會員功能未啟用" });
          const reply = async (res, extra) => {
            memo = null;
            sendJson(res, 200, Object.assign({ status: evaluate() }, extra));
          };
          get("/api/member/status", async (req, res, url) => {
            if (!active()) return sendJson(res, 200, { active: false, locked: false });
            const want = url.searchParams.get("refresh") === "1";
            const cur = evaluate();
            if (want || cur.locked && cur.reason === "need_online") await checkAll(true);
            else checkAll(false).catch(() => {
            });
            memo = null;
            sendJson(res, 200, evaluate());
          });
          post("/api/member/signup", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const b = await body(req);
            const email = String(b.email || "").trim().toLowerCase();
            const password = String(b.password || "");
            if (!EMAIL_RE.test(email)) return sendJson(res, 200, { ok: false, message: "信箱格式不正確" });
            if (password.length < 8) return sendJson(res, 200, { ok: false, message: "密碼至少要 8 個字元" });
            if (b.agree !== true) return sendJson(res, 200, { ok: false, message: "請先勾選同意使用條款與隱私政策" });
            const nickname = cleanNick(b.nickname);
            if (String(b.nickname || "").trim() && !nickname) return sendJson(res, 200, { ok: false, message: NICK_RULE });
            const r = await call2(sbUrl() + "/auth/v1/signup", { method: "POST", headers: sbHeaders(), body: { email, password, data: { terms_version: cfg.terms_version || "", agreed_at: new Date(now4()).toISOString(), nickname: nickname || "" } } });
            if (!r.ok) return sendJson(res, 200, { ok: false, message: authMessage(r) });
            noteServerTime(r);
            if (r.json && r.json.access_token) {
              setSession(r.json);
              await checkMember(true);
              return reply(res, { ok: true, message: "帳號建立好了，15 天試用從今天開始" });
            }
            return reply(res, { ok: true, need_confirm: true, message: "確認信已寄到 " + email + "，點信裡的連結後回來登入" });
          });
          post("/api/member/login", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const b = await body(req);
            const email = String(b.email || "").trim().toLowerCase();
            const password = String(b.password || "");
            if (!EMAIL_RE.test(email) || !password) return sendJson(res, 200, { ok: false, message: "請輸入信箱和密碼" });
            const r = await call2(sbUrl() + "/auth/v1/token?grant_type=password", { method: "POST", headers: sbHeaders(), body: { email, password } });
            if (!r.ok || !r.json || !r.json.access_token) return sendJson(res, 200, { ok: false, message: authMessage(r) });
            noteServerTime(r);
            setSession(r.json);
            await checkMember(true);
            const st = evaluate();
            if (!st.logged_in) return sendJson(res, 200, { ok: false, message: "登入後查不到會員資料，請稍後再試" });
            return reply(res, { ok: true });
          });
          post("/api/member/logout", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const s = load().session;
            if (s && s.access_token) call2(sbUrl() + "/auth/v1/logout?scope=local", { method: "POST", headers: sbHeaders(s.access_token), timeout: 5e3 }).catch(() => {
            });
            clearSession();
            return reply(res, { ok: true });
          });
          post("/api/member/recover", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const b = await body(req);
            const email = String(b.email || "").trim().toLowerCase();
            const password = String(b.password || "");
            if (!EMAIL_RE.test(email)) return sendJson(res, 200, { ok: false, message: "信箱格式不正確" });
            if (password.length < 8 || password.length > 72) return sendJson(res, 200, { ok: false, message: "新密碼要 8 到 72 個字元" });
            const sup = cfg.support_email ? "寫信到 " + cfg.support_email : "聯絡客服";
            const r = await call2(sbUrl() + "/rest/v1/rpc/reset_password_on_machine", { method: "POST", headers: sbHeaders(), body: { p_email: email, p_machine: machine(), p_password: password } });
            if (!r.ok || !r.json) return sendJson(res, 200, { ok: false, message: authMessage(r) });
            if (r.json.ok !== true) {
              const e = r.json.error;
              return sendJson(res, 200, { ok: false, message: e === "too_many" ? "試太多次了，請 1 小時後再試，或" + sup : e === "not_bound" ? "這台電腦沒有用這個信箱登入過，所以不能在這裡改密碼。請確認信箱有沒有打錯；真的忘記了，請" + sup + "，我們幫你重設" : "沒有成功，請再試一次" });
            }
            const l = await call2(sbUrl() + "/auth/v1/token?grant_type=password", { method: "POST", headers: sbHeaders(), body: { email, password } });
            if (!l.ok || !l.json || !l.json.access_token) return sendJson(res, 200, { ok: true, relogin: true, message: "密碼已更新，請用新密碼登入" });
            noteServerTime(l);
            setSession(l.json);
            await checkMember(true);
            return reply(res, { ok: true, message: "密碼已更新，已經幫你登入" });
          });
          post("/api/member/nickname", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const b = await body(req);
            const raw = String(b.nickname || "").trim();
            const nick = cleanNick(raw);
            if (raw && !nick) return sendJson(res, 200, { ok: false, message: NICK_RULE });
            if (!await ensureToken()) return sendJson(res, 200, { ok: false, message: "請先登入會員" });
            const tok = load().session.access_token;
            const r = await call2(sbUrl() + "/rest/v1/rpc/set_nickname", { method: "POST", headers: sbHeaders(tok), body: { p_nickname: nick || "" } });
            if (!r.ok || !r.json || r.json.ok !== true) return sendJson(res, 200, { ok: false, message: authMessage(r) });
            const c = load();
            if (c.status) {
              c.status.nickname = r.json.nickname || null;
              save();
            }
            memo = null;
            return sendJson(res, 200, { ok: true, nickname: r.json.nickname || "", message: r.json.nickname ? "暱稱已儲存" : "已改成不公開" });
          });
          post("/api/member/reset", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const b = await body(req);
            const email = String(b.email || "").trim().toLowerCase();
            const code = String(b.code || "").replace(/\s+/g, "");
            const password = String(b.password || "");
            if (!EMAIL_RE.test(email) || !/^\d{6,10}$/.test(code)) return sendJson(res, 200, { ok: false, message: "請輸入信箱和信裡的數字驗證碼" });
            if (password.length < 8) return sendJson(res, 200, { ok: false, message: "新密碼至少要 8 個字元" });
            const v = await call2(sbUrl() + "/auth/v1/verify", { method: "POST", headers: sbHeaders(), body: { type: "recovery", email, token: code } });
            if (!v.ok || !v.json || !v.json.access_token) return sendJson(res, 200, { ok: false, message: authMessage(v) });
            const u = await call2(sbUrl() + "/auth/v1/user", { method: "PUT", headers: sbHeaders(v.json.access_token), body: { password } });
            if (!u.ok) return sendJson(res, 200, { ok: false, message: authMessage(u) });
            noteServerTime(v);
            setSession(v.json);
            await checkMember(true);
            return reply(res, { ok: true, message: "密碼已更新，已經幫你登入" });
          });
          post("/api/member/key", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const b = await body(req);
            const key = String(b.key || "").trim();
            if (!key) return sendJson(res, 200, { ok: false, message: "請貼上授權碼" });
            if (/^TLE1\./.test(key)) {
              let r2;
              try {
                r2 = license.activate(rootDir, key);
              } catch (e) {
                r2 = { ok: false, reason: e.message };
              }
              if (!r2 || !r2.ok) return sendJson(res, 200, { ok: false, message: "授權碼無法使用" + (r2 && r2.reason ? "（" + r2.reason + "）" : "") });
              return reply(res, { ok: true, message: "授權碼已啟用" });
            }
            if (key.length > 200 || /\s/.test(key)) return sendJson(res, 200, { ok: false, message: "授權碼不正確，請確認有完整貼上" });
            const r = await activateKey(key);
            return reply(res, r);
          });
          post("/api/member/key/remove", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            return reply(res, await removeKey());
          });
          get("/api/member/checkout", async (req, res) => {
            if (!localOnly(req, res)) return;
            if (!active()) return off(res);
            const tpl = String(cfg.checkout_url || "");
            if (!/^https:\/\//.test(tpl)) return sendJson(res, 200, { ok: false, message: "購買功能還沒開放" });
            const c = load();
            const email = c.session && c.session.email || "";
            c.purchase_notice = { version: cfg.terms_version || "", at: new Date(now4()).toISOString() };
            save();
            const url = email ? tpl.replace(/\{email\}/g, encodeURIComponent(email)) : tpl.replace(/[?&]user_email=\{email\}/g, "").replace(/[?&]readonly_user=true/g, "").replace(/^([^?]*)&/, "$1?");
            return sendJson(res, 200, { ok: true, url });
          });
          if (!opts.noTimers) {
            if (active()) setTimeout(() => checkAll(false).catch(() => {
            }), 1500).unref();
            const tick = setInterval(() => {
              if (active()) checkAll(false).catch(() => {
              });
            }, CHECK_MEMBER_EVERY);
            if (tick.unref) tick.unref();
          }
        }
        const NICK_RULE = "暱稱要 2 到 12 個字，只能用中文、英文、數字、空格、底線或減號";
        function cleanNick(v) {
          const t = String(v || "").replace(/\s+/g, " ").trim();
          return /^[A-Za-z0-9\u4e00-\u9fff\u3040-\u30ff_\- ]{2,12}$/.test(t) ? t : "";
        }
        function contact() {
          const c = readCfg();
          return { name: String(c.operator_name || ""), email: EMAIL_RE.test(String(c.support_email || "")) ? String(c.support_email) : "" };
        }
        return { active, evaluate, blocks, lockedBody, register, checkAll, contact, _cache: load, _fsUid: fsUid };
      }
      module.exports = { create, OPEN_WHEN_LOCKED };
    }
  });

  // ../../../../../AppData/Local/kaobiguo-web/src/server.js
  var require_server = __commonJS({
    "../../../../../AppData/Local/kaobiguo-web/src/server.js"() {
      init_inject();
      var __dirname = "/kbg";
      var http2 = require_http();
      var fs = require_fs();
      var path = require_path_browserify();
      var os = require_os();
      var { execFile } = require_child_process();
      var rootDir = __dirname;
      var { Store, abilityReport, masteryReport, dailyQueue, interleaveQuestions, priorityOrder, officialPassCheck } = require_store();
      var license = require_license();
      var packager = require_package();
      var diagnosis = require_diagnosis();
      var retention = require_retention();
      var { WordbookStore } = require_wordbook();
      var track = require_track();
      function readJsonSafe(p2, fallback) {
        try {
          if (fs.existsSync(p2)) return JSON.parse(fs.readFileSync(p2, "utf8"));
        } catch (e) {
          console.error("[config] 讀取失敗 " + p2 + "：" + e.message);
        }
        return fallback;
      }
      var brand = readJsonSafe(path.join(rootDir, "config", "brand.json"), { app_name: "考必過", primary: "#0F766E", accent: "#F59E0B", disclaimer: "" });
      var scoring = readJsonSafe(path.join(rootDir, "config", "scoring.json"), {});
      var sourcesConfig = readJsonSafe(path.join(rootDir, "config", "sources.json"), null);
      var content = null;
      var contentSource = "none";
      function loadContent() {
        const official = path.join(rootDir, "data", "content.json");
        const sample = path.join(rootDir, "data", "content.sample.json");
        if (fs.existsSync(official)) {
          try {
            content = JSON.parse(fs.readFileSync(official, "utf8"));
            contentSource = "content.json";
            return;
          } catch (e) {
            console.error("[content] content.json 解析失敗，改用 sample：" + e.message);
          }
        }
        if (fs.existsSync(sample)) {
          content = JSON.parse(fs.readFileSync(sample, "utf8"));
          contentSource = "content.sample.json";
          return;
        }
        content = { schema_version: "1.0", content_version: "empty", questions: [], knowledge_points: [], cards: [] };
        contentSource = "empty";
      }
      loadContent();
      track.applyContent(content);
      var variantBank = { present: false, available: false, source: null, questions: [], error: null };
      var analyticsDoc = { present: false, available: false, data: null, error: null };
      var tipsDoc = { present: false, available: false, data: null, error: null };
      var priorityDoc = { present: false, available: false, data: null, error: null };
      function readAuxJson(fileName) {
        const p2 = path.join(rootDir, "data", fileName);
        if (!fs.existsSync(p2)) return { present: false, available: false, data: null, error: "檔案不存在" };
        try {
          const data = JSON.parse(fs.readFileSync(p2, "utf8"));
          return { present: true, available: true, data, error: null };
        } catch (e) {
          return { present: true, available: false, data: null, error: e.message };
        }
      }
      function loadAuxData() {
        const v = readAuxJson("content_variant.json");
        variantBank = {
          present: v.present,
          available: v.available && Array.isArray(v.data && v.data.questions) && v.data.questions.length > 0,
          source: v.present ? "data/content_variant.json" : null,
          // 日語考科：英語改寫題不用（改寫題都是英語原題換句子）
          questions: (Array.isArray(v.data && v.data.questions) ? v.data.questions : []).filter((q) => !track.isJa() || q.subject !== "english"),
          error: v.error
        };
        const a = readAuxJson("analytics_exam.json");
        analyticsDoc = {
          present: a.present,
          available: a.available && !!a.data && !!a.data.meta && Array.isArray(a.data.core_list) && !!a.data.coverage,
          data: a.data,
          error: a.error
        };
        const t = readAuxJson("tips_backtest.json");
        tipsDoc = {
          present: t.present,
          available: t.available && !!t.data && !!t.data.meta && Array.isArray(t.data.tips) && Array.isArray(t.data.rejected) && Array.isArray(t.data.reverse),
          data: t.data,
          error: t.error
        };
        const p2 = readAuxJson("question_priority.json");
        priorityDoc = {
          present: p2.present,
          available: p2.available && !!p2.data && !!p2.data.question_map && !!p2.data.tier_meta,
          data: p2.data,
          error: p2.error
        };
      }
      loadAuxData();
      var store = new Store(rootDir);
      var wordbook = new WordbookStore(rootDir);
      var mockSessions = /* @__PURE__ */ new Map();
      var readingsCache = null;
      function normalizeReading(id, raw) {
        if (!raw || typeof raw !== "object") return null;
        const blocks = Array.isArray(raw.blocks) ? raw.blocks : [];
        const layerBlocks = (name) => blocks.filter((b) => b && b.layer === name && typeof b.text === "string" && b.text.trim()).map((b) => ({
          layer: name,
          tag: typeof b.tag === "string" ? b.tag.trim() : "",
          text: b.text,
          sources: Array.isArray(b.sources) ? b.sources.slice() : [],
          ...typeof b.stem_ref === "string" && b.stem_ref.trim() ? { stem_ref: b.stem_ref } : {}
        }));
        const blockText = (name) => layerBlocks(name).map((b) => b.text).join("\n");
        const traps = Array.isArray(raw.traps) ? raw.traps : [];
        const structuredTraps = traps.filter((t) => t && typeof t.why === "string" && t.why.trim()).map((t) => ({
          option: t.option || "",
          tag: typeof t.tag === "string" ? t.tag.trim() : "",
          why: t.why,
          sources: Array.isArray(t.sources) ? t.sources.slice() : []
        }));
        const commonErrors = Array.isArray(raw.common_errors) ? raw.common_errors : structuredTraps.map((t) => `${t.option ? `選項 ${t.option}：` : ""}${t.why}`.trim()).filter(Boolean);
        const sources = Array.isArray(raw.sources) ? raw.sources : [];
        const related = Array.isArray(raw.related) ? raw.related.filter((x) => x && (x.qid || x.questionId || x.id)) : [];
        const conclusion = raw.conclusion || raw.one_line || null;
        const walkthroughSections = layerBlocks("walkthrough");
        const whySections = layerBlocks("why");
        const backgroundSections = layerBlocks("background");
        const designSections = layerBlocks("design");
        const sections = [...walkthroughSections, ...whySections, ...backgroundSections, ...designSections];
        const valid = !!(conclusion && whySections.length && backgroundSections.length && structuredTraps.length);
        return {
          id: String(id),
          questionId: String(id),
          subject: raw.subject || null,
          title: raw.title || null,
          conclusion,
          walkthrough: walkthroughSections,
          why: raw.why || whySections.map((b) => b.text).join("\n") || null,
          background: raw.background || backgroundSections.map((b) => b.text).join("\n") || null,
          design: raw.design || designSections.map((b) => b.text).join("\n") || null,
          sections,
          traps: structuredTraps,
          common_errors: commonErrors,
          sources,
          related,
          confidence: raw.confidence || null,
          needs_review: raw.needs_review === true,
          review_note: raw.review_note || null,
          // 依據等級：verified＝查過外部來源；inference＝依題目與常識推理整理（沒有外部來源）。畫面照實標示。
          evidence_level: raw.evidence_level === "verified" || raw.evidence_level === "inference" ? raw.evidence_level : null,
          valid,
          missing_reason: valid ? null : "此題導讀尚未完成"
        };
      }
      function mapFromReadingFile(p2) {
        if (!fs.existsSync(p2)) return null;
        let raw;
        try {
          raw = JSON.parse(fs.readFileSync(p2, "utf8"));
        } catch (e) {
          return null;
        }
        const map = {};
        const list = Array.isArray(raw) ? raw : Array.isArray(raw.readings) ? raw.readings : Array.isArray(raw.items) ? raw.items : Object.values(raw).filter((v) => v && typeof v === "object" && !Array.isArray(v));
        for (const entry of list) {
          const id = entry.id || entry.questionId || entry.question_id || entry.qid;
          if (id) map[String(id)] = normalizeReading(String(id), entry);
        }
        if (!Object.keys(map).length && raw && typeof raw === "object" && !Array.isArray(raw)) {
          for (const [id, val] of Object.entries(raw)) if (val && typeof val === "object" && !Array.isArray(val)) map[id] = normalizeReading(id, val);
        }
        return map;
      }
      function readReadings() {
        const pMain = path.join(rootDir, "data", "readings_v06.json");
        const pVar = path.join(rootDir, "data", "readings_variant_v06.json");
        const sig = [pMain, pVar].map((p2) => fs.existsSync(p2) ? [fs.statSync(p2).mtimeMs, fs.statSync(p2).size] : null);
        if (readingsCache && readingsCache.sig === JSON.stringify(sig)) return readingsCache.data;
        const map = {};
        Object.assign(map, mapFromReadingFile(pMain) || {}, mapFromReadingFile(pVar) || {});
        const data = {
          available: Object.keys(map).length > 0,
          count: Object.keys(map).length,
          readings: map,
          note: Object.keys(map).length ? null : "尚無導讀資料"
        };
        readingsCache = { sig: JSON.stringify(sig), data };
        return data;
      }
      function approvedCustom() {
        return store.get().custom_questions.filter((q) => q.state === "approved");
      }
      function contentForReport() {
        const c = JSON.parse(JSON.stringify(content));
        c._customApproved = approvedCustom();
        return c;
      }
      function findQuestion(id) {
        return content.questions.find((q) => q.id === id) || approvedCustom().find((q) => q.id === id) || (typeof peAsMain === "function" ? peAsMain(id) : null) || null;
      }
      function findVariantQuestion(id) {
        return variantBank.questions.find((q) => q.id === id) || null;
      }
      var EN_DISPLAY_FIX = path.join(rootDir, "data", "english_display_fix_113_115.json");
      var enDisplayCache = { sig: null, data: null };
      var normWs = (s) => String(s || "").replace(/\s+/g, " ").trim();
      function enDisplayFix() {
        let sig = "";
        try {
          const st = fs.statSync(EN_DISPLAY_FIX);
          sig = st.size + ":" + st.mtimeMs;
        } catch (e) {
          sig = "none";
        }
        if (enDisplayCache.sig === sig) return enDisplayCache.data;
        let d = null;
        if (sig !== "none") {
          try {
            d = JSON.parse(fs.readFileSync(EN_DISPLAY_FIX, "utf8"));
          } catch (e) {
            console.error("[英語顯示修正] 讀取失敗：" + e.message);
            d = null;
          }
        }
        if (d) {
          d.byQ = {};
          for (const [pid, p2] of Object.entries(d.passages || {})) for (const id of p2.ids || []) d.byQ[id] = pid;
        }
        enDisplayCache = { sig, data: d, psg: {} };
        return d;
      }
      function mainPassage(q) {
        const d = enDisplayFix() || { byQ: {}, passages: {} };
        const key = q.id;
        const cache = enDisplayCache.psg || (enDisplayCache.psg = {});
        if (cache[key] && cache[key].src === q.passage) return cache[key].obj;
        const pid = d.byQ && d.byQ[q.id];
        const p2 = pid && d.passages[pid];
        let paras = null;
        if (p2 && Array.isArray(p2.paras) && normWs(p2.paras.map((x) => x.text).join(" ")) === normWs(q.passage)) paras = p2.paras.map((x) => ({ text: x.text }));
        if (!paras) paras = String(q.passage).split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean).map((text) => ({ text }));
        const qnos = (content.questions || []).filter((x) => x.passage === q.passage).map((x) => x.no).sort((a, b) => a - b);
        const obj = { id: "m" + (pid || q.year + "-" + q.id), title: "", qnos, paras };
        cache[key] = { src: q.passage, obj };
        return obj;
      }
      function displayQ(q) {
        if (!q || q.subject !== "english" || q.past_exam) return q;
        const d = enDisplayFix();
        const it = d && d.signed_off && d.items ? d.items[q.id] : null;
        const fixStem = !!(it && typeof it.stem === "string" && it.was === q.stem);
        const strPsg = typeof q.passage === "string" && q.passage.trim();
        if (!fixStem && !strPsg) return q;
        const out = Object.assign({}, q);
        if (fixStem) {
          out.stem = it.stem;
          out.display_fixed = true;
        }
        if (strPsg) out.passage = mainPassage(q);
        return out;
      }
      function sanitizeList(q) {
        const { answer, ...rest } = displayQ(q);
        return rest;
      }
      function sanitizeVariant(q) {
        const { answer, ...rest } = q;
        return rest;
      }
      function variantAcceptedAnswers(q) {
        if (Array.isArray(q && q.answer_accept) && q.answer_accept.length) return q.answer_accept.filter(Boolean);
        return [q && q.answer].filter(Boolean);
      }
      function variantGrade(q, pick) {
        const accepted = variantAcceptedAnswers(q);
        return { ok: accepted.includes(pick), accepted, rule_code: accepted.length > 1 ? "answer_accept" : "standard" };
      }
      function normalizeGrounding(q) {
        return (Array.isArray(q.grounding) ? q.grounding : []).map((g) => g || {}).filter((g) => g && (g.title || g.url || g.article)).map((g) => ({
          type: g.type || "reference",
          title: g.title || "參考依據",
          url: g.url || null,
          quote: g.quote || null,
          article: g.article || null,
          page: g.page || null
        }));
      }
      function resolveSource(q) {
        const pm = q.provenance || {};
        const look = {};
        for (const s of content.sources || []) {
          look[`${s.year}|${s.subject}|${s.code || ""}`] = s;
          if (s.q_url && !look[`${s.year}|${s.subject}`]) look[`${s.year}|${s.subject}`] = s;
        }
        const byCode = look[`${pm.year}|${pm.subject}|${pm.code || ""}`];
        const bySubj = look[`${pm.year}|${pm.subject}`] || look[`${q.year}|${q.subject}`];
        const src = byCode || bySubj || null;
        const url = src && src.q_url || q.source_url || null;
        const hasOfficial = pm.source_type === "official" || q.source === "official_exam";
        return {
          has_provenance: !!(pm && (pm.source_pdf || hasOfficial)),
          year: pm.year || q.year || null,
          subject: pm.subject || q.subject || null,
          no: pm.no || q.no || null,
          pdf: pm.source_pdf || null,
          page: pm.page || pm.pdf_page || null,
          url,
          source_name: src && src.source_name || (hasOfficial ? "官方歷年試題" : null)
        };
      }
      function shortDate(iso) {
        if (!iso) return null;
        const [, m, d] = String(iso).split("-");
        return m && d ? `${Number(m)}/${Number(d)}` : null;
      }
      function hasPrimarySource(q) {
        if (String(q.id).startsWith("cq_")) return true;
        const r = resolveSource(q);
        return !!(r.url || r.pdf);
      }
      function cardMeta(c) {
        let age_days = null;
        const refTime = c.retrieved_at || c.fetched_at;
        if (refTime) age_days = Math.round((Date.now() - new Date(refTime).getTime()) / 864e5);
        return Object.assign({}, c, { age_days, stale: age_days !== null && age_days > 90 });
      }
      function activeCard(c) {
        if (!c || !c.source_url) return false;
        const st = c.status || c.legacy_status;
        return ["official", "cross-checked", "accepted"].includes(st);
      }
      function isHumanPending(q) {
        return !!q && q.state === "needs_human_review";
      }
      function acceptedAnswers(q) {
        if (q && q.all_correct === true) {
          return Object.keys(q.options || {}).filter((k) => q.options[k] !== void 0 && q.options[k] !== null && String(q.options[k]).trim() !== "");
        }
        const accept = Array.isArray(q && q.answer_accept) ? q.answer_accept.filter(Boolean) : [];
        if (accept.length) return accept;
        return [q && q.answer].filter(Boolean);
      }
      function gradeChoice(q, pick) {
        const accepted = acceptedAnswers(q);
        const rule = q && q.all_correct === true ? "all_correct" : accepted.length > 1 ? "answer_accept" : "standard";
        const message = rule === "all_correct" ? "本題官方一律給分" : rule === "answer_accept" ? `官方答 ${accepted.join(" 或 ")} 均給分` : null;
        return { ok: accepted.includes(pick), accepted, rule, message };
      }
      function eligibleForMock(q) {
        if (!q || String(q.id).startsWith("cq_") || q.is_variant) return false;
        if (isHumanPending(q) || q.state === "pending_review" || q.state === "rejected") return false;
        return hasPrimarySource(q);
      }
      function mockBackupReal(q) {
        if (!q || String(q.id).startsWith("cq_") || q.is_variant) return false;
        return !isHumanPending(q) && !["pending_review", "rejected"].includes(q.state);
      }
      function classifySource(q) {
        const t = q.provenance && (q.provenance.source_type || q.provenance.status) || q.source || "other";
        if (["official_exam", "official_exam_pdf", "official", "official_pdf"].includes(t)) return "official";
        if (t === "academic") return "academic";
        if (t === "media") return "media";
        return "other";
      }
      function vendorLicenseList() {
        const readPkg = (rel) => {
          try {
            return JSON.parse(fs.readFileSync(path.join(rootDir, rel), "utf8"));
          } catch {
            return null;
          }
        };
        const ts = readPkg(path.join("app", "vendor", "node_modules", "ts-fsrs", "package.json"));
        const sk = readPkg(path.join("app", "vendor", "node_modules", "@open-spaced-repetition", "srs-kit", "package.json"));
        return [
          {
            name: "ts-fsrs",
            version: ts && ts.version || "6.0.0",
            license: ts && ts.license || "MIT",
            purpose: "間隔重複排程：stability / difficulty / 下次 due 間隔",
            location: "app/vendor/node_modules/ts-fsrs",
            offline: true
          },
          {
            name: "@open-spaced-repetition/srs-kit",
            version: sk && sk.version || "1.0.0",
            license: sk && sk.license || "BSD-3-Clause",
            purpose: "ts-fsrs 共用 schema、排程 primitives 與狀態列舉",
            location: "app/vendor/node_modules/@open-spaced-repetition/srs-kit",
            offline: true
          },
          {
            name: "Node.js 內建模組（crypto/http/fs/os）",
            version: import_process.default.versions.node,
            license: "Node License（MIT-style）",
            purpose: "Ed25519 授權驗章、本機 HTTP 服務、原子寫檔、機器碼產生",
            location: "Node 執行時隨附",
            offline: true
          },
          {
            name: "知識點導圖（自製 SVG 樹）",
            version: "v0.1 精簡版",
            license: "本程式自有",
            purpose: "節點可點擊直接練題；未採 markmap-autoloader（預設走 CDN 且相依 d3，v0.1 以離線 SVG 替代）",
            location: "app/ui.js",
            offline: true
          },
          {
            name: "本程式自有程式碼、詳解與知識卡",
            version: "0.1.0",
            license: "自用版保留；商用版另議",
            purpose: "UI、外層畢業規則、錯因四分類、能力/掌握度公式、自行撰寫詳解",
            location: "server.js / app/* / data/*",
            offline: true
          }
        ];
      }
      function collectRecordAnalysis() {
        const data = store.get();
        const qmeta = {};
        const vmeta = {};
        const officialRows = [];
        const variantRows = [];
        for (const [qid, a] of Object.entries(data.answers || {})) {
          const q = findQuestion(qid);
          if (!q) continue;
          const accepted = acceptedAnswers(q);
          const source = resolveSource(q);
          const srs = data.srs[qid] || null;
          qmeta[qid] = {
            id: qid,
            subject: q.subject,
            subject_name: scoring.subjects[q.subject]?.name || q.subject,
            year: q.year || source.year || null,
            no: q.no || source.no || null,
            stem: q.stem || "",
            options: q.options || {},
            explanation: q.explanation || "",
            kp: q.kp || [],
            accepted_list: accepted,
            accepted_answers: accepted.join(" / "),
            source,
            state: q.state || null,
            human_pending: isHumanPending(q)
          };
          const attempts = (a.attempts || []).slice().sort((x, y) => String(x.t || "").localeCompare(String(y.t || "")));
          attempts.forEach((att, idx) => officialRows.push({
            qid,
            t: att.t,
            pick: att.pick,
            ok: !!att.ok,
            cause: att.cause || null,
            attempt_index: idx + 1,
            attempts_total: attempts.length,
            subject: q.subject,
            subject_name: scoring.subjects[q.subject]?.name || q.subject,
            year: q.year || source.year || null,
            no: q.no || source.no || null,
            stem: q.stem || "",
            kp: q.kp || [],
            accepted_list: accepted,
            correct: accepted.join(" / "),
            srs: srs ? { state: srs.state, due: srs.due, interval: srs.interval || 0, lapses: srs.lapses || 0, consec_ok: srs.consec_ok || 0 } : null
          }));
        }
        for (const [qid, a] of Object.entries(data.variant_answers || {})) {
          const q = findVariantQuestion(qid);
          if (!q) continue;
          const accepted = variantBank.questions.length ? acceptedAnswers(q) : [];
          vmeta[qid] = {
            id: qid,
            subject: q.subject || "unknown",
            subject_name: scoring.subjects[q.subject]?.name || q.subject || "未標科",
            stem: q.stem || "",
            options: q.options || {},
            knowledge_tag: q.knowledge_tag || null,
            accepted_list: accepted,
            accepted_answers: accepted.join(" / "),
            explanation: q.explanation || ""
          };
          const attempts = (a.attempts || []).slice().sort((x, y) => String(x.t || "").localeCompare(String(y.t || "")));
          attempts.forEach((att, idx) => variantRows.push({
            qid,
            t: att.t,
            pick: att.pick,
            ok: !!att.ok,
            cause: null,
            attempt_index: idx + 1,
            attempts_total: attempts.length,
            subject: q.subject || "unknown",
            subject_name: scoring.subjects[q.subject]?.name || q.subject || "未標科",
            stem: q.stem || "",
            kp: [],
            accepted_list: accepted,
            correct: accepted.join(" / "),
            knowledge_tag: q.knowledge_tag || null,
            srs: null
          }));
        }
        const kpAggregate = {};
        for (const row of officialRows) {
          for (const kid of row.kp || []) {
            if (!kpAggregate[kid]) kpAggregate[kid] = { attempts: 0, correct: 0, last_t: null };
            kpAggregate[kid].attempts += 1;
            if (row.ok) kpAggregate[kid].correct += 1;
            kpAggregate[kid].last_t = row.t;
          }
        }
        const analytics = analyticsDoc.data || {};
        const tierMap = {};
        for (const [tier, list] of Object.entries({ must_win: analytics.tier_plan?.must_win || [], should_win: analytics.tier_plan?.should_win || [], can_skip: analytics.tier_plan?.can_skip || [] })) {
          for (const item of list) {
            tierMap[item.kp_id] = { ...item, tier };
          }
        }
        const kpStatsMap = {};
        for (const item of analytics.kp_stats || []) kpStatsMap[item.kp_id] = item;
        const officialUnique = new Set(officialRows.map((r) => r.qid));
        const variantUnique = new Set(variantRows.map((r) => r.qid));
        const officialCorrect = officialRows.filter((r) => r.ok).length;
        const variantCorrect = variantRows.filter((r) => r.ok).length;
        const last7 = Date.now() - 7 * 864e5;
        return {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          official: {
            totalAttempts: officialRows.length,
            uniqueQuestions: officialUnique.size,
            correctAttempts: officialCorrect,
            accuracy: officialRows.length ? Math.round(officialCorrect / officialRows.length * 1e3) / 10 : null,
            last7Attempts: officialRows.filter((r) => new Date(r.t).getTime() >= last7).length
          },
          variant: {
            totalAttempts: variantRows.length,
            uniqueQuestions: variantUnique.size,
            correctAttempts: variantCorrect,
            accuracy: variantRows.length ? Math.round(variantCorrect / variantRows.length * 1e3) / 10 : null,
            last7Attempts: variantRows.filter((r) => new Date(r.t).getTime() >= last7).length
          },
          rows: officialRows,
          variantRows,
          qmeta,
          variantMeta: vmeta,
          kpAggregate,
          tierMap,
          kpStatsMap,
          tierSummary: analytics.tier_plan?.tier_summary || {},
          mock_exams: data.mock_exams || [],
          sessions: data.sessions || [],
          srs: data.srs || {},
          kp_mastery: data.kp_mastery || {},
          error_causes: scoring.error_causes || []
        };
      }
      var routes = [];
      var enrichRuntime = null;
      var contentWriteChain = Promise.resolve();
      function withContentLock(task) {
        const prev = contentWriteChain;
        const next = prev.then(task, task);
        contentWriteChain = next.catch(() => {
        });
        return next;
      }
      var enrichStatus = { available: false, message: "補強模組未安裝（server/enrich.js 不存在，離線狀態不影響基本學習功能）" };
      try {
        const enrich = require_enrich();
        if (enrich && typeof enrich.register === "function") {
          const enrichRouteStart = routes.length;
          enrichRuntime = enrich.register(routes, {
            rootDir,
            contentPath: path.join(rootDir, "data", "content.json"),
            sourcesPath: path.join(rootDir, "config", "sources.json"),
            store,
            content: () => contentForReport(),
            sources: sourcesConfig,
            fetchJson: (url, opt) => fetch(url, opt).then((r) => r.json()),
            fetchText: (url, opt) => fetch(url, opt).then((r) => r.text())
          });
          const enrichRouteObjs = routes.slice(enrichRouteStart);
          enrichStatus = { available: true, message: `補強模組已載入（${enrichRouteObjs.length} 條路由；content.json 寫入採串行鎖）` };
          enrichRouteObjs.forEach((r) => {
            const orig = r.handler;
            r.handler = async (req, res, url) => {
              if (r.method === "POST" && ["/api/enrich/accept", "/api/enrich/reject"].includes(url.pathname) && !writable()) {
                return sendJson(res, 409, { demo: true, message: "唯讀示範模式：不能採納或忽略寫入內容包" });
              }
              if (r.method === "GET" && enrichRuntime && typeof enrichRuntime.loadContent === "function") {
                try {
                  await enrichRuntime.loadContent();
                } catch (e) {
                }
              }
              let out;
              contentWriteChain = contentWriteChain.then(async () => {
                out = await orig(req, res, url);
              }).catch((err) => {
                enrichStatus.message = "補強寫入例外：" + (err && err.message ? err.message : String(err));
              });
              await contentWriteChain;
              if (url.pathname === "/api/enrich/accept" && out && out.ok) {
                try {
                  loadContent();
                } catch (e) {
                }
              }
              return out;
            };
          });
        }
      } catch (e) {
        enrichStatus = { available: false, message: "補強模組未安裝或載入失敗：" + e.message };
      }
      var MIME = {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".txt": "text/plain; charset=utf-8",
        ".md": "text/markdown; charset=utf-8",
        ".png": "image/png",
        ".ico": "image/x-icon",
        ".mp3": "audio/mpeg",
        ".m4a": "audio/mp4"
      };
      function sendJson(res, code, obj) {
        const body = JSON.stringify(track.isJa() ? track.localize(obj) : obj);
        res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        res.end(body);
      }
      function readBody(req, limit = 8 * 1024 * 1024) {
        return new Promise((resolve, reject) => {
          const chunks = [];
          let size = 0;
          req.on("data", (c) => {
            size += c.length;
            if (size > limit) {
              reject(new Error("body 過大"));
              req.destroy();
            }
            chunks.push(c);
          });
          req.on("end", () => resolve(import_buffer.Buffer.concat(chunks)));
          req.on("error", reject);
        });
      }
      function match(pattern, urlPath) {
        const m = urlPath.match(pattern);
        return m ? m.slice(1) : null;
      }
      function writable() {
        return !license.getStatus(rootDir).demo;
      }
      function get(pattern, h) {
        routes.push({ method: "GET", pattern: new RegExp("^" + pattern + "$"), handler: h });
      }
      function post(pattern, h) {
        routes.push({ method: "POST", pattern: new RegExp("^" + pattern + "$"), handler: h });
      }
      get("/api/brand", async (req, res) => sendJson(res, 200, Object.assign({}, brand, { contact: member.contact(), track: track.info() })));
      get("/api/track", async (req, res) => sendJson(res, 200, track.info()));
      post("/api/track", async (req, res) => {
        let b = {};
        try {
          b = JSON.parse(await readBody(req, 4096) || "{}");
        } catch (e) {
          return sendJson(res, 400, { ok: false, error: "格式錯誤" });
        }
        if (!track.TRACKS[b.track]) return sendJson(res, 400, { ok: false, error: "請選英語或日語" });
        try {
          const i = track.save(b.track);
          return sendJson(res, 200, Object.assign({ ok: true }, i));
        } catch (e) {
          return sendJson(res, 500, { ok: false, error: "存檔失敗：" + e.message });
        }
      });
      get("/api/scoring", async (req, res) => sendJson(res, 200, scoring));
      get("/api/scoring/effective", async (req, res) => {
        const report = abilityReport(contentForReport(), store.get(), scoring);
        const configured = scoring.ability && scoring.ability.gates || {};
        const expectedCustomGateKeys = [
          "mock_avg_last2_min",
          "english_mock_min",
          "any_subject_mock_min",
          "kp_coverage_min",
          "wrong_graduation_min",
          "total_attempts_min",
          "per_subject_attempts_min"
        ];
        const resolved = expectedCustomGateKeys.map((key) => {
          const raw = configured[key];
          return {
            key,
            configured: raw === void 0 ? "MISSING" : raw,
            value: raw === void 0 ? "MISSING" : raw,
            missing: raw === void 0
          };
        });
        sendJson(res, 200, {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          custom_gates: {
            purpose: "自訂建議上場門檻；不等於官方及格規則",
            config: configured,
            resolved,
            observations: report.gates
          },
          official_rule: scoring.official_pass || { missing: true, reason: "缺少 official_pass 設定區塊" },
          latest_official: report.official_pass
        });
      });
      get("/api/enrich/status", async (req, res) => sendJson(res, 200, enrichStatus));
      get("/api/readings", async (req, res) => {
        const data = readReadings();
        const index = {};
        for (const [id, r] of Object.entries(data.readings)) {
          const tagCounts = { "實查": 0, "推論": 0, "查無來源": 0 };
          (r.sections || []).forEach((b) => {
            if (Object.prototype.hasOwnProperty.call(tagCounts, b.tag)) tagCounts[b.tag] += 1;
          });
          (r.traps || []).forEach((t) => {
            if (Object.prototype.hasOwnProperty.call(tagCounts, t.tag)) tagCounts[t.tag] += 1;
          });
          index[id] = {
            id,
            subject: r.subject || null,
            confidence: r.confidence || null,
            needs_review: r.needs_review === true,
            valid: r.valid === true,
            tag_counts: tagCounts,
            layer_count: (r.sections || []).length,
            trap_count: Array.isArray(r.traps) ? r.traps.length : 0,
            has_content: !!(r.conclusion || r.why || r.background || Array.isArray(r.common_errors) && r.common_errors.length)
          };
        }
        sendJson(res, 200, { available: data.available, count: data.count, readings: index, question_total: content.questions.length });
      });
      get("/api/readings/([^/]+)", async (req, res, url) => {
        const id = decodeURIComponent(url.pathname.match(/\/api\/readings\/([^/]+)/)[1]);
        const data = readReadings();
        const reading = data.readings[id] || null;
        sendJson(res, 200, {
          found: !!reading,
          questionId: id,
          reading: reading ? JSON.parse(JSON.stringify(reading)) : null,
          note: reading ? null : "尚無導讀"
        });
      });
      var teachingCache = null;
      function readTeaching() {
        const p2 = path.join(rootDir, "data", "teaching_v19.json");
        try {
          if (!fs.existsSync(p2)) return { items: {}, count: 0 };
          const st = fs.statSync(p2);
          const sig = st.mtimeMs + ":" + st.size;
          if (teachingCache && teachingCache.sig === sig) return teachingCache.data;
          const raw = JSON.parse(fs.readFileSync(p2, "utf8"));
          const items = raw && raw.items && typeof raw.items === "object" ? raw.items : {};
          if (track.isJa()) Object.assign(items, track.teachItems());
          const data = { items, count: Object.keys(items).length, version: raw.version || null };
          teachingCache = { sig, data };
          return data;
        } catch (e) {
          console.error("[考必過] 教學層讀取失敗：" + e.message);
          return { items: {}, count: 0 };
        }
      }
      get("/api/teaching", async (req, res) => {
        const d = readTeaching();
        const currency = Object.entries(d.items).filter(([, it]) => it.currency && it.currency.status !== "ok").map(([qid, it]) => ({ qid, status: it.currency.status, point: it.point, now: it.currency.now }));
        sendJson(res, 200, { count: d.count, version: d.version || null, question_total: content.questions.length, currency });
      });
      get("/api/teaching-words", async (req, res) => {
        if (track.isJa()) {
          const items = track.jaWords(readTeaching().items);
          return sendJson(res, 200, { count: items.length, items, lang: "ja" });
        }
        const out = [];
        const seen = /* @__PURE__ */ new Set();
        for (const [qid, it] of Object.entries(readTeaching().items)) {
          if (qid.indexOf("-english-") < 0 || !it.point) continue;
          const m = String(it.point).match(/^([A-Za-z][A-Za-z' \-]*[A-Za-z])\s*＝\s*(.+)$/);
          if (!m) continue;
          const key = m[1].toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          out.push({ text: m[1], meaning: m[2], qid, single: !/\s/.test(m[1]), memo: it.memo || "" });
        }
        sendJson(res, 200, { count: out.length, items: out });
      });
      get("/api/teaching/([^/]+)", async (req, res, url) => {
        const id = decodeURIComponent(url.pathname.match(/\/api\/teaching\/([^/]+)/)[1]);
        const item = readTeaching().items[id] || readPastTeaching().items[id] || null;
        sendJson(res, 200, { found: !!item, questionId: id, item: item ? JSON.parse(JSON.stringify(item)) : null });
      });
      var PE_FILE = "past_exam_108_112.json";
      var PE_MIN_YEAR = 111;
      var peCache = null;
      function readPastExam() {
        const empty = { available: false, papers: [], totals: { total: 0, verified: 0, needs_human: 0 } };
        const p2 = path.join(rootDir, "data", PE_FILE);
        try {
          if (!fs.existsSync(p2)) return empty;
          const st = fs.statSync(p2);
          const fp = path.join(rootDir, "data", PE_EN_FIX);
          const fst = fs.existsSync(fp) ? fs.statSync(fp) : null;
          const sig = st.mtimeMs + ":" + st.size + "|" + (fst ? fst.mtimeMs + ":" + fst.size : "-");
          if (peCache && peCache.sig === sig) return peCache.data;
          const raw = JSON.parse(fs.readFileSync(p2, "utf8"));
          if (!raw || !Array.isArray(raw.papers)) return empty;
          applyEnglishFix(raw, fp);
          track.applyPast(raw);
          const papers = raw.papers.filter((p3) => Number(p3.roc_year) >= PE_MIN_YEAR);
          const data = { available: true, papers, allPapers: raw.papers, source: "data/" + PE_FILE, policy: raw.status_policy || null };
          peCache = { sig, data };
          return data;
        } catch (e) {
          console.error("[歷屆真題] 讀取失敗：" + e.message);
          return empty;
        }
      }
      var PE_EN_FIX = "past_english_fix_111_112.json";
      function applyEnglishFix(raw, fp) {
        let fix = null;
        try {
          if (fs.existsSync(fp)) fix = JSON.parse(fs.readFileSync(fp, "utf8"));
        } catch (e) {
          console.error("[歷屆真題] 英語修正檔讀取失敗：" + e.message);
          return;
        }
        if (!fix || !fix.items) return;
        for (const paper of raw.papers) for (const q of paper.questions || []) {
          const it = fix.items[q.id];
          if (!it) continue;
          const pas = it.passage && fix.passages && fix.passages[it.passage] ? { id: it.passage, title: fix.passages[it.passage].title_zh || "", qnos: fix.passages[it.passage].qnos, paras: fix.passages[it.passage].paras } : null;
          if (fix.signed_off) {
            q.stem = it.stem;
            if (it.options) q.options = it.options;
            q.status = "verified";
            q.needs_human_reasons = [];
            q.fixed_by = "past_english_fix";
            if (pas) q.passage = pas;
          } else {
            q.fix_pending = true;
          }
        }
      }
      function peSummary(q) {
        return {
          id: q.id,
          roc_year: q.roc_year,
          subject_code: q.subject_code,
          subject_name: q.subject_name,
          qno: q.qno,
          stem: q.stem,
          options: q.options,
          status: q.status,
          needs_human_reasons: q.needs_human_reasons || [],
          requires_image: !!q.requires_image,
          all_correct: !!q.all_correct,
          answer_accept: q.answer_accept || null,
          passage: q.passage || null,
          fix_pending: !!q.fix_pending
        };
      }
      function peFull(q) {
        const s = peSummary(q);
        s.answer = q.answer || null;
        s.answer_basis = q.answer_basis || null;
        s.sources = q.sources || null;
        return s;
      }
      function pePaperMeta(paper) {
        const qs = paper.questions || [];
        const verified = qs.filter((q) => q.status === "verified").length;
        return {
          roc_year: paper.roc_year,
          gregorian_year: paper.gregorian_year,
          exam_code: paper.exam_code,
          subject_code: paper.subject_code,
          subject_name: paper.subject_name,
          declared_questions: paper.declared_questions,
          question_count: qs.length,
          verified,
          locked: qs.length - verified,
          images: qs.filter((q) => q.requires_image).length,
          special: qs.filter((q) => q.all_correct || q.answer_accept).length
        };
      }
      get("/api/past-exam/meta", async (req, res) => {
        const doc = readPastExam();
        const papers = doc.papers.map(pePaperMeta);
        const totals = papers.reduce((a, p2) => ({
          total: a.total + p2.question_count,
          verified: a.verified + p2.verified,
          locked: a.locked + p2.locked
        }), { total: 0, verified: 0, locked: 0 });
        sendJson(res, 200, { available: doc.available, source: doc.source || null, totals, papers });
      });
      get("/api/past-exam/question/([^/]+)", async (req, res, url) => {
        const id = decodeURIComponent(url.pathname.match(/\/api\/past-exam\/question\/([^/]+)/)[1]);
        const doc = readPastExam();
        for (const paper of doc.papers) {
          const q = (paper.questions || []).find((x) => x.id === id);
          if (q) return sendJson(res, 200, { found: true, question: peFull(q) });
        }
        sendJson(res, 404, { found: false, questionId: id, question: null });
      });
      get("/api/past-exam/(\\d{3})/(\\d{4})", async (req, res, url) => {
        const m = url.pathname.match(/\/api\/past-exam\/(\d{3})\/(\d{4})/);
        const roc = Number(m[1]);
        const code = m[2];
        const doc = readPastExam();
        const paper = doc.papers.find((x) => x.roc_year === roc && x.subject_code === code);
        if (!paper) return sendJson(res, 404, { found: false, message: "找不到該考卷" });
        sendJson(res, 200, { found: true, paper: pePaperMeta(paper), questions: (paper.questions || []).map(peSummary) });
      });
      function readJsonSafe(f, fallback) {
        try {
          return JSON.parse(fs.readFileSync(f, "utf8"));
        } catch (e) {
          return fallback;
        }
      }
      function writeJsonAtomic(f, obj) {
        fs.mkdirSync(path.dirname(f), { recursive: true });
        const tmp = f + ".tmp";
        fs.writeFileSync(tmp, JSON.stringify(obj), "utf8");
        fs.renameSync(tmp, f);
      }
      var PE_SUBJ_KEY = { "0101": "practice", "0201": "law", "0302": "resources", "0401": "english", "0402": "english" };
      var PE_SUBJ_SHORT = { "0101": "領隊實務（一）", "0201": "領隊實務（二）", "0302": "觀光資源概要", "0401": "外國語（英語）", "0402": "外國語（日語）" };
      function peFind(id) {
        if (!/^\d{3}-\d{4}-\d{3}$/.test(String(id || ""))) return null;
        const doc = readPastExam();
        for (const paper of doc.allPapers || doc.papers) {
          const q = (paper.questions || []).find((x) => x.id === id);
          if (q) return q;
        }
        return null;
      }
      function peAnswerable(q) {
        return !!q && q.status === "verified" && /^[A-D]$/.test(String(q.answer || "")) && !q.all_correct && !q.answer_accept;
      }
      function peAsMain(id) {
        const q = peFind(id);
        if (!peAnswerable(q)) return null;
        return {
          id: q.id,
          year: q.roc_year,
          subject: PE_SUBJ_KEY[q.subject_code] || "practice",
          subject_name: PE_SUBJ_SHORT[q.subject_code] || q.subject_name,
          no: q.qno,
          stem: q.stem,
          options: q.options,
          answer: q.answer,
          original_answer: q.answer,
          corrected: false,
          explanation: `歷屆真題（民國 ${q.roc_year} 年）。本題答案依考選部公布的標準答案；解題重點請看「考點速懂」。`,
          explanation_type: "none",
          kp: [],
          difficulty: 2,
          flag: "",
          citations: [],
          provenance: { source_type: "official", year: q.roc_year, file: q.sources && q.sources.question_pdf },
          source_url: "https://wwwq.moex.gov.tw/exam/wFrmExamQandASearch.aspx",
          is_variant: false,
          source: "official_exam",
          state: "approved",
          past_exam: true,
          passage: q.passage || null
        };
      }
      var _peStore = null;
      function getPeStore(create) {
        if (_peStore) return _peStore;
        const dir = path.join(store.recordDir, "past_exam");
        const file = path.join(dir, "records.json");
        if (!fs.existsSync(file)) {
          if (!create) return null;
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(file, "{}", "utf8");
        }
        const s = new Store(rootDir);
        s.recordDir = dir;
        s.recordFile = file;
        s.load();
        s.fsrs = store.fsrs;
        s.fsrsMod = store.fsrsMod;
        s.schedulerEngine = store.schedulerEngine;
        s.schedulerNote = store.schedulerNote;
        if (store.fsrs) {
          s.data.settings.scheduler = "fsrs";
          s.data.settings.fsrs_w = store.get().settings.fsrs_w;
        }
        _peStore = s;
        return s;
      }
      function recordStoreFor(q) {
        return q && q.past_exam ? getPeStore(true) : store;
      }
      function peProgress() {
        const st = getPeStore(false);
        const items = {};
        if (!st) return { items, due: 0, wrong: 0 };
        const d = st.get();
        for (const [id, a] of Object.entries(d.answers || {})) {
          const att = a.attempts || [];
          items[id] = { n: att.length, right: att.filter((x) => x.ok).length, last: a.last_ok ? 1 : 0 };
        }
        return { items, due: st.dueToday().length, wrong: Object.values(d.srs || {}).filter((x) => x.lapses > 0 && x.state !== "graduated").length };
      }
      get("/api/past-exam/progress", async (req, res) => sendJson(res, 200, peProgress()));
      post("/api/past-exam/answer", async (req, res) => {
        const b = JSON.parse(await readBody(req) || "{}");
        const q = peAsMain(String(b.id || ""));
        if (!q) return sendJson(res, 400, { ok: false, error: "這一題目前不開放作答" });
        const pick = String(b.pick || "").toUpperCase();
        if (!/^[A-D]$/.test(pick)) return sendJson(res, 400, { ok: false, error: "請選擇 A–D" });
        const correct = pick === q.answer;
        let saved = false, nextDue = null;
        if (writable()) {
          const rec = getPeStore(true).recordAnswer(q.id, pick, correct, null, { subject: q.subject, difficulty: q.difficulty });
          saved = true;
          nextDue = shortDate(rec.srs && rec.srs.due);
        }
        sendJson(res, 200, { ok: true, correct, answer: q.answer, saved, next_due: nextDue });
      });
      var pastTeachingCache = null;
      function readPastTeaching() {
        const p2 = path.join(rootDir, "data", "teaching_past_v19.json");
        try {
          if (!fs.existsSync(p2)) return { items: {}, count: 0 };
          const pe = path.join(rootDir, "data", "teaching_past_en_111_112.json");
          const st = fs.statSync(p2);
          const st2 = fs.existsSync(pe) ? fs.statSync(pe) : null;
          const sig = st.mtimeMs + ":" + st.size + "|" + (st2 ? st2.mtimeMs + ":" + st2.size : "-");
          if (pastTeachingCache && pastTeachingCache.sig === sig) return pastTeachingCache.data;
          const raw = JSON.parse(fs.readFileSync(p2, "utf8"));
          const items = Object.assign({}, raw && raw.items && typeof raw.items === "object" ? raw.items : {});
          try {
            const pe2 = path.join(rootDir, "data", "teaching_past_en_111_112.json");
            if (fs.existsSync(pe2)) Object.assign(items, JSON.parse(fs.readFileSync(pe2, "utf8")).items || {});
          } catch (e) {
            console.error("[歷屆真題] 英語教學層讀取失敗：" + e.message);
          }
          if (track.isJa()) Object.assign(items, track.teachItems());
          const data = { items, count: Object.keys(items).length };
          pastTeachingCache = { sig, data };
          return data;
        } catch (e) {
          console.error("[歷屆真題] 教學層讀取失敗：" + e.message);
          return { items: {}, count: 0 };
        }
      }
      var memoFile = () => path.join(store.recordDir, "memo_cards.json");
      function memoBuild(qid) {
        const m = displayQ(findQuestion(qid));
        if (!m || !/^[A-D]$/.test(String(m.answer || "")) || !m.options || !m.options[m.answer]) return null;
        const t = readTeaching().items[qid] || readPastTeaching().items[qid] || null;
        return {
          id: "m_" + qid,
          qid,
          source: m.past_exam ? "past" : "main",
          label: `${m.year} 年・${m.subject_name}・第 ${m.no} 題`,
          front: m.stem,
          back: `${m.answer}．${m.options[m.answer]}`,
          point: t && t.point || "",
          memo: t && t.memo || "",
          // 現行法規與出題當時不同的題，卡片上必須提醒，避免把舊數字背起來
          law_changed: t && t.currency && t.currency.status === "changed" ? t.currency.now || "" : ""
        };
      }
      function memoRead() {
        const j = readJsonSafe(memoFile(), null);
        return j && Array.isArray(j.cards) ? j : { cards: [] };
      }
      get("/api/memo-cards", async (req, res) => {
        const cards = memoRead().cards.map((c) => {
          const f = memoBuild(c.qid);
          return f ? Object.assign(f, { known: !!c.known, created_at: c.created_at }) : null;
        }).filter(Boolean);
        sendJson(res, 200, { cards, total: cards.length, unknown: cards.filter((c) => !c.known).length });
      });
      post("/api/memo-cards/add", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀模式：無法儲存背誦卡" });
        const b = JSON.parse(await readBody(req) || "{}");
        const card = memoBuild(String(b.questionId || ""));
        if (!card) return sendJson(res, 400, { ok: false, error: "這一題不能做成背誦卡" });
        const j = memoRead();
        if (j.cards.some((c) => c.qid === card.qid)) return sendJson(res, 200, { ok: true, added_new: false, total: j.cards.length });
        if (j.cards.length >= 2e3) return sendJson(res, 400, { ok: false, error: "背誦卡已達 2000 張上限" });
        j.cards.push({ qid: card.qid, known: false, created_at: (/* @__PURE__ */ new Date()).toISOString() });
        writeJsonAtomic(memoFile(), j);
        sendJson(res, 200, { ok: true, added_new: true, total: j.cards.length });
      });
      post("/api/memo-cards/mark", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀模式：無法儲存背誦卡" });
        const b = JSON.parse(await readBody(req) || "{}");
        const j = memoRead();
        const c = j.cards.find((x) => x.qid === String(b.questionId || ""));
        if (!c) return sendJson(res, 404, { ok: false, error: "找不到這張卡" });
        c.known = !!b.known;
        writeJsonAtomic(memoFile(), j);
        sendJson(res, 200, { ok: true });
      });
      post("/api/memo-cards/remove", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀模式：無法儲存背誦卡" });
        const b = JSON.parse(await readBody(req) || "{}");
        const j = memoRead();
        const n = j.cards.length;
        j.cards = j.cards.filter((x) => x.qid !== String(b.questionId || ""));
        if (j.cards.length !== n) writeJsonAtomic(memoFile(), j);
        sendJson(res, 200, { ok: true, removed: n - j.cards.length });
      });
      var mustReadCache = null;
      function readMustRead() {
        const p2 = path.join(rootDir, "data", "must_read_v1.json");
        try {
          const st = fs.statSync(p2);
          const sig = st.mtimeMs + ":" + st.size;
          if (mustReadCache && mustReadCache.sig === sig) return mustReadCache.data;
          const data = track.applyMustRead(JSON.parse(fs.readFileSync(p2, "utf8")));
          mustReadCache = { sig, data };
          return data;
        } catch (e) {
          console.error("[開始前必讀] 讀取失敗：" + e.message);
          return { subjects: [] };
        }
      }
      var mustReadFile = () => path.join(store.recordDir, "must_read.json");
      function mustReadDone() {
        const j = readJsonSafe(mustReadFile(), null);
        return j && j.read && typeof j.read === "object" ? j : { read: {} };
      }
      function mustReadSummary() {
        const d = readMustRead(), r = mustReadDone().read;
        const subjects = (d.subjects || []).map((s) => {
          const secs = (s.sections || []).map((x) => ({ id: x.id, title: x.title, items: (x.items || []).length, read_at: r[s.id + "/" + x.id] || null }));
          return {
            id: s.id,
            title: s.title,
            unit: s.unit || "條",
            minutes: s.minutes || 0,
            covered: s.covered || 0,
            total: s.total || 0,
            avg_points: s.avg_points || 0,
            items: secs.reduce((a, x) => a + x.items, 0),
            sections: secs,
            sections_read: secs.filter((x) => x.read_at).length
          };
        });
        const all = subjects.reduce((a, s) => a + s.sections.length, 0), done = subjects.reduce((a, s) => a + s.sections_read, 0);
        return { note: d.note || "", subjects, sections_total: all, sections_read: done, done: all > 0 && done === all };
      }
      function narrationList() {
        const dir = path.join(rootDir, "app", "audio", "narration");
        let m = null;
        try {
          m = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
        } catch (e) {
          return { note: "", episodes: [] };
        }
        const tr = track.id();
        const eps = (m.episodes || []).filter((e) => e && e.file && (!e.track || e.track === tr) && fs.existsSync(path.join(dir, path.basename(e.file)))).map((e) => Object.assign({}, e, { src: "/app/audio/narration/" + encodeURIComponent(path.basename(e.file)) }));
        return { note: m.note || "", episodes: eps };
      }
      get("/api/narration", async (req, res) => sendJson(res, 200, narrationList()));
      get("/api/must-read", async (req, res) => {
        const out = mustReadSummary();
        try {
          const eps = narrationList().episodes;
          out.subjects.forEach((s) => {
            s.audio = eps.filter((e) => e.subject === s.id).length;
          });
        } catch (e) {
        }
        sendJson(res, 200, out);
      });
      get("/api/must-read/([a-z]+)", async (req, res, url) => {
        const id = url.pathname.split("/").pop();
        const d = readMustRead();
        const s = (d.subjects || []).find((x) => x.id === id);
        if (!s) return sendJson(res, 404, { found: false });
        const r = mustReadDone().read;
        const out = JSON.parse(JSON.stringify(s));
        (out.sections || []).forEach((x) => {
          x.read_at = r[s.id + "/" + x.id] || null;
        });
        sendJson(res, 200, { found: true, note: d.note || "", subject: out });
      });
      post("/api/must-read/mark", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀模式：無法記錄閱讀進度" });
        const b = JSON.parse(await readBody(req) || "{}");
        const s = (readMustRead().subjects || []).find((x) => x.id === String(b.subject || ""));
        const sec = s && (s.sections || []).find((x) => x.id === String(b.section || ""));
        if (!sec) return sendJson(res, 404, { ok: false, error: "找不到這一部分" });
        const j = mustReadDone();
        const k = s.id + "/" + sec.id;
        if (b.read === false) delete j.read[k];
        else j.read[k] = j.read[k] || (/* @__PURE__ */ new Date()).toISOString();
        writeJsonAtomic(mustReadFile(), j);
        sendJson(res, 200, Object.assign({ ok: true }, mustReadSummary()));
      });
      var topicsCache = null;
      function readTopics() {
        const p2 = path.join(rootDir, "data", "topics_v1.json");
        try {
          const st = fs.statSync(p2);
          const sig = st.mtimeMs + ":" + st.size;
          if (topicsCache && topicsCache.sig === sig) return topicsCache.data;
          const data = track.applyTopics(JSON.parse(fs.readFileSync(p2, "utf8")));
          data.byQ = {};
          for (const t of data.topics || []) for (const q of t.qids || []) (data.byQ[q] = data.byQ[q] || []).push(t.id);
          topicsCache = { sig, data };
          return data;
        } catch (e) {
          console.error("[專題講義] 讀取失敗：" + e.message);
          return { topics: [], byQ: {} };
        }
      }
      var topicsReadFile = () => path.join(store.recordDir, "topics_read.json");
      function topicsRead() {
        const j = readJsonSafe(topicsReadFile(), null);
        return j && j.read && typeof j.read === "object" ? j : { read: {} };
      }
      function topicBrief(t, r) {
        return {
          id: t.id,
          subject: t.subject,
          name: t.name,
          n5: t.n5,
          n3: t.n3,
          avg: t.avg,
          yrs: t.yrs,
          repeat: t.repeat,
          years: t.years,
          must: (t.must || []).length,
          lecture: !!t.lecture,
          questions: (t.qids || []).length,
          read_at: r[t.id] || null
        };
      }
      function topicQuestion(id) {
        const m = displayQ(findQuestion(id));
        if (!m) return null;
        const te = readTeaching().items[id] || readPastTeaching().items[id] || null;
        let accept = variantAcceptedAnswers(m);
        if (m.all_correct) accept = ["A", "B", "C", "D"];
        const psg = m.passage && typeof m.passage === "object" ? (m.passage.paras || []).map((p2) => p2.text).join("\n\n") : typeof m.passage === "string" ? m.passage : "";
        return {
          id,
          year: m.year,
          no: m.no,
          subject_name: m.subject_name || "",
          stem: m.stem,
          options: m.options,
          answer: m.answer,
          accept,
          passage: psg || "",
          point: te && te.point || "",
          steps: te && te.steps || [],
          contrast: te && te.contrast || "",
          currency: te && te.currency && te.currency.status && te.currency.status !== "ok" ? te.currency : null
        };
      }
      get("/api/topics", async (req, res) => {
        const d = readTopics(), r = topicsRead().read;
        sendJson(res, 200, { note: d.note || "", topics: (d.topics || []).map((t) => topicBrief(t, r)) });
      });
      get("/api/topics/of/([^/]+)", async (req, res, url) => {
        const ids = decodeURIComponent(url.pathname.split("/").pop()).split(",").slice(0, 30);
        const d = readTopics(), r = topicsRead().read;
        const hit = new Set(ids.flatMap((q) => d.byQ[q] || []));
        const list = (d.topics || []).filter((t) => hit.has(t.id)).map((t) => Object.assign(topicBrief(t, r), { qids_here: ids.filter((q) => (d.byQ[q] || []).includes(t.id)) }));
        sendJson(res, 200, { topics: list.sort((a, b) => b.avg - a.avg) });
      });
      get("/api/topics/([A-Z][0-9]{2})", async (req, res, url) => {
        const id = url.pathname.split("/").pop();
        const d = readTopics();
        const t = (d.topics || []).find((x) => x.id === id);
        if (!t) return sendJson(res, 404, { found: false });
        const out = Object.assign(topicBrief(t, topicsRead().read), {
          must: t.must || [],
          lecture: t.lecture || null,
          items: (t.qids || []).map(topicQuestion).filter(Boolean)
        });
        sendJson(res, 200, { found: true, note: d.note || "", topic: out });
      });
      post("/api/topics/mark", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀模式：無法記錄閱讀進度" });
        const b = JSON.parse(await readBody(req) || "{}");
        const t = (readTopics().topics || []).find((x) => x.id === String(b.id || ""));
        if (!t) return sendJson(res, 404, { ok: false, error: "找不到這個專題" });
        const j = topicsRead();
        if (b.read === false) delete j.read[t.id];
        else j.read[t.id] = j.read[t.id] || (/* @__PURE__ */ new Date()).toISOString();
        writeJsonAtomic(topicsReadFile(), j);
        sendJson(res, 200, { ok: true, read_at: j.read[t.id] || null, read_total: Object.keys(j.read).length });
      });
      get("/api/scheduler/status", async (req, res) => sendJson(res, 200, store.schedulerStatus()));
      get("/favicon.ico", async (req, res) => {
        res.writeHead(204);
        res.end();
      });
      get("/api/content/meta", async (req, res) => {
        sendJson(res, 200, {
          content_version: content.content_version,
          schema_version: content.schema_version,
          built_at: content.built_at,
          source: contentSource,
          is_sample: !!content.is_sample,
          exam: content.exam || {},
          question_count: (content.questions || []).length + approvedCustom().length,
          official_count: (content.questions || []).length,
          variant_count: variantBank.questions.length,
          variant_available: variantBank.available,
          subjects: Object.fromEntries(Object.entries(scoring.subjects || {}).map(([k, v]) => [k, v]))
        });
      });
      get("/api/questions", async (req, res, url) => {
        const sp = url.searchParams;
        let list = content.questions.map(sanitizeList);
        list = list.concat(approvedCustom().map(sanitizeList));
        if (sp.get("subject")) list = list.filter((q) => q.subject === sp.get("subject"));
        if (sp.get("year")) list = list.filter((q) => String(q.year) === sp.get("year"));
        if (sp.get("q")) {
          const kw = sp.get("q").toLowerCase();
          list = list.filter((q) => (q.stem || "").toLowerCase().includes(kw) || Object.values(q.options || {}).some((o) => String(o).toLowerCase().includes(kw)));
        }
        let interleaved = false;
        let priority = false;
        let priorityCount = null;
        let deferredCount = null;
        if (sp.get("priority") === "1") {
          const byId = new Map(list.map((q) => [q.id, q]));
          const ordered = priorityOrder(list.map((q) => q.id), contentForReport(), store.get());
          list = ordered.ids.map((id) => byId.get(id)).filter(Boolean);
          priority = true;
          interleaved = true;
          priorityCount = ordered.priority_count;
          deferredCount = ordered.deferred_count;
        } else if (store.get().settings.allow_interleave && sp.get("interleave") !== "0") {
          const byId = new Map(list.map((q) => [q.id, q]));
          const ordered = interleaveQuestions(list.map((q) => q.id), contentForReport());
          list = ordered.map((id) => byId.get(id)).filter(Boolean);
          interleaved = true;
        }
        const requestedLimit = Number(sp.get("limit"));
        const limit = Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.floor(requestedLimit) : null;
        const filteredTotal = list.length;
        if (limit !== null) list = list.slice(0, limit);
        sendJson(res, 200, {
          total: filteredTotal,
          returned: list.length,
          limit,
          interleaved,
          priority,
          priority_count: priorityCount,
          deferred_count: deferredCount,
          questions: list
        });
      });
      get("/api/questions/([^/]+)", async (req, res, url) => {
        const q = findQuestion(url.pathname.match(/\/api\/questions\/([^/]+)/)[1]);
        if (!q) return sendJson(res, 404, { error: "找不到題目" });
        const g = gradeChoice(q, null);
        sendJson(res, 200, {
          ...displayQ(q),
          accepted_answers: g.accepted,
          rule_code: g.rule,
          rule_message: g.message,
          human_pending: isHumanPending(q),
          source: resolveSource(q),
          has_primary_source: hasPrimarySource(q),
          citations: Array.isArray(q.citations) ? q.citations : []
        });
      });
      var SEARCH_Q_LIMIT = 8;
      var SEARCH_KP_LIMIT = 6;
      var SEARCH_MAX_LIMIT = 20;
      var SEARCH_PREVIEW_LEN = 120;
      function searchLimit(raw, fallback) {
        const n = Number(raw);
        if (!Number.isFinite(n) || n <= 0) return fallback;
        return Math.min(SEARCH_MAX_LIMIT, Math.floor(n));
      }
      function searchQuestionRank(q, kw) {
        const id = String(q.id || "").toLowerCase();
        if (id === kw) return 1;
        if (id.includes(kw)) return 2;
        const stem = String(q.stem || "").toLowerCase();
        if (stem.startsWith(kw)) return 3;
        if (stem.includes(kw)) return 4;
        const opts = q.options || {};
        for (const k of ["A", "B", "C", "D"]) {
          if (String(opts[k] || "").toLowerCase().includes(kw)) return 5;
        }
        return 0;
      }
      function searchKpRank(k, kw) {
        const id = String(k.id || "").toLowerCase();
        if (id === kw) return 1;
        if (id.includes(kw)) return 2;
        if (String(k.title || "").toLowerCase().includes(kw)) return 3;
        if (String(k.summary || "").toLowerCase().includes(kw)) return 4;
        return 0;
      }
      function searchPreview(text, max) {
        const s = String(text || "");
        return s.length > max ? s.slice(0, max) + "…" : s;
      }
      get("/api/search", async (req, res, url) => {
        const sp = url.searchParams;
        const rawQ = sp.get("q");
        const kw = rawQ === null ? "" : String(rawQ).trim().toLowerCase();
        const qLimit = searchLimit(sp.get("limit"), SEARCH_Q_LIMIT);
        const kpLimit = searchLimit(sp.get("limit"), SEARCH_KP_LIMIT);
        const questions = [];
        const knowledgePoints = [];
        if (kw !== "") {
          const qMatchField = { 1: "id_exact", 2: "id_includes", 3: "stem_prefix", 4: "stem_includes", 5: "option_includes" };
          const qHits = [];
          (content.questions || []).forEach((q, idx) => {
            const rank = searchQuestionRank(q, kw);
            if (rank > 0) qHits.push({ idx, rank, q });
          });
          qHits.sort((a, b) => a.rank - b.rank || a.idx - b.idx);
          for (const hit of qHits.slice(0, qLimit)) {
            const q = hit.q;
            questions.push({
              id: q.id,
              subject: q.subject,
              subject_name: q.subject_name,
              year: q.year,
              preview: searchPreview(q.stem, SEARCH_PREVIEW_LEN),
              match_field: qMatchField[hit.rank]
            });
          }
          const kpSubjectNames = {};
          (content.questions || []).forEach((q) => {
            if (q.subject && q.subject_name && !(q.subject in kpSubjectNames)) {
              kpSubjectNames[q.subject] = q.subject_name;
            }
          });
          const kpHits = [];
          (content.knowledge_points || []).forEach((k, idx) => {
            const rank = searchKpRank(k, kw);
            if (rank > 0) kpHits.push({ idx, rank, k });
          });
          kpHits.sort((a, b) => a.rank - b.rank || a.idx - b.idx);
          for (const hit of kpHits.slice(0, kpLimit)) {
            const k = hit.k;
            const previewSource = k.summary ? k.summary : k.title;
            knowledgePoints.push({
              id: k.id,
              subject: k.subject,
              subject_name: kpSubjectNames[k.subject] || k.subject,
              title: k.title,
              preview: searchPreview(previewSource, SEARCH_PREVIEW_LEN)
            });
          }
        }
        sendJson(res, 200, {
          query: rawQ === null ? "" : String(rawQ).trim(),
          questions,
          knowledge_points: knowledgePoints,
          counts: { questions: questions.length, knowledge_points: knowledgePoints.length }
        });
      });
      get("/api/variant/status", async (req, res) => {
        const acc = store.get().variant_accuracy || {};
        const bySubject = {};
        for (const q of variantBank.questions) bySubject[q.subject || "unknown"] = (bySubject[q.subject || "unknown"] || 0) + 1;
        sendJson(res, 200, {
          present: variantBank.present,
          available: variantBank.available,
          source: variantBank.source,
          error: variantBank.error,
          official_count: content.questions.length,
          variant_count: variantBank.questions.length,
          by_subject: bySubject,
          accuracy: {
            attempts: acc.attempts || 0,
            correct: acc.correct || 0,
            accuracy: acc.accuracy ?? null,
            avg_difficulty: acc.avg_difficulty ?? null
          }
        });
      });
      get("/api/variant/questions", async (req, res, url) => {
        const sp = url.searchParams;
        let list = variantBank.questions.map(sanitizeVariant);
        if (sp.get("subject")) list = list.filter((q) => q.subject === sp.get("subject"));
        if (sp.get("q")) {
          const kw = sp.get("q").toLowerCase();
          list = list.filter((q) => (q.stem || "").toLowerCase().includes(kw));
        }
        const requestedLimit = Number(sp.get("limit"));
        const limit = Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.floor(requestedLimit) : null;
        const filteredTotal = list.length;
        if (limit !== null) list = list.slice(0, limit);
        sendJson(res, 200, { present: variantBank.present, available: variantBank.available, total: filteredTotal, returned: list.length, questions: list });
      });
      get("/api/variant/questions/([^/]+)", async (req, res, url) => {
        const q = findVariantQuestion(url.pathname.match(/\/api\/variant\/questions\/([^/]+)/)[1]);
        if (!q) return sendJson(res, 404, { error: "找不到變體題", available: variantBank.available });
        const g = variantGrade(q, null);
        sendJson(res, 200, {
          ...sanitizeVariant(q),
          accepted_answers: g.accepted,
          rule_code: g.rule_code,
          is_variant: true,
          source_type: q.source_type || "ai_variant",
          answer_uniqueness_note: q.answer_uniqueness_note || null,
          grounding: normalizeGrounding(q)
        });
      });
      post("/api/variant/answer", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式：可瀏覽變體題，但不儲存變體作答。" });
        const body = JSON.parse(await readBody(req) || "{}");
        const q = findVariantQuestion(body.questionId);
        if (!q) return sendJson(res, 404, { error: "找不到變體題" });
        const g = variantGrade(q, body.pick);
        const saved = store.recordVariantAnswer(q.id, body.pick, g.ok, q.difficulty, { subject: q.subject, knowledge_tag: q.knowledge_tag });
        sendJson(res, 200, {
          ok: g.ok,
          your_pick: body.pick,
          accepted_answers: g.accepted,
          rule_code: g.rule_code,
          explanation: q.explanation || "",
          answer_uniqueness_note: q.answer_uniqueness_note || null,
          grounding: normalizeGrounding(q),
          accuracy: saved.accuracy,
          question: sanitizeVariant(q)
        });
      });
      post("/api/answer", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式：可瀏覽題目，但不儲存進度。" });
        const body = JSON.parse(await readBody(req) || "{}");
        const q = findQuestion(body.questionId);
        if (!q) return sendJson(res, 404, { error: "題目不存在" });
        const g = gradeChoice(q, body.pick);
        const ok = g.ok;
        const validCause = ok ? null : (scoring.error_causes || []).some((c) => c.id === body.cause) ? body.cause : null;
        const meta = { subject: q.subject, difficulty: q.difficulty };
        const rec = recordStoreFor(q).recordAnswer(q.id, body.pick, ok, validCause, meta);
        const kps = (q.kp || []).map((kid) => (content.knowledge_points || []).find((k) => k.id === kid)).filter(Boolean);
        const cards = (content.cards || []).filter((c) => activeCard(c) && (c.question_ids || []).includes(q.id)).map(cardMeta);
        const causeDef = (scoring.error_causes || []).find((c) => c.id === validCause);
        sendJson(res, 200, {
          ok,
          your_pick: body.pick,
          correct: g.accepted[0] || null,
          correct_answers: g.accepted,
          accepted_answers: g.accepted,
          rule_code: g.rule,
          rule_message: g.message,
          human_pending: isHumanPending(q),
          explanation: q.explanation || "",
          citations: Array.isArray(q.citations) ? q.citations : [],
          source: resolveSource(q),
          has_primary_source: hasPrimarySource(q),
          is_variant: !!q.is_variant,
          kps,
          cards,
          cause: validCause,
          cause_advice: causeDef ? causeDef.advice : null,
          srs: rec.srs,
          next_due: shortDate(rec.srs && rec.srs.due),
          scheduler_engine: store.schedulerStatus().engine,
          question: sanitizeList(q)
        });
        warmEstimates();
      });
      post("/api/answer/cause", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式：可瀏覽題目，但不儲存進度。" });
        const body = JSON.parse(await readBody(req) || "{}");
        const q = findQuestion(body.questionId);
        if (!q) return sendJson(res, 404, { error: "題目不存在" });
        const validCause = (scoring.error_causes || []).some((c) => c.id === body.cause) ? body.cause : null;
        const attempt = recordStoreFor(q).annotateWrongCause(q.id, validCause);
        if (!attempt) return sendJson(res, 404, { error: "找不到可補記的答錯紀錄" });
        sendJson(res, 200, { ok: true, questionId: q.id, cause: attempt.cause || null });
      });
      get("/api/srs/today", async (req, res) => {
        const pst = getPeStore(false);
        const due = store.dueToday().concat(pst ? pst.dueToday() : []);
        const items = due.map((d) => {
          const q = displayQ(findQuestion(d.questionId) || {});
          return Object.assign({}, d, { stem: q.stem, subject: q.subject, options: q.options, answer: void 0 });
        });
        sendJson(res, 200, { count: items.length, items });
      });
      post("/api/srs/redue", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const body = JSON.parse(await readBody(req) || "{}");
        const rq = findQuestion(body.questionId);
        sendJson(res, 200, { ok: true, srs: (rq ? recordStoreFor(rq) : store).redueToday(body.questionId) });
      });
      get("/api/mistakes", async (req, res) => {
        const data = store.get();
        const items = [];
        const stats = {};
        const pstM = getPeStore(false);
        const pdata = pstM ? pstM.get() : null;
        const srsAll = Object.entries(data.srs || {}).map((e) => [e[0], e[1], data]).concat(pdata ? Object.entries(pdata.srs || {}).map((e) => [e[0], e[1], pdata]) : []);
        for (const [qid, s, src] of srsAll) {
          if (!(s.lapses > 0)) continue;
          const q = findQuestion(qid);
          if (!q) continue;
          const ans = src.answers[qid] || {};
          const lastWrong = (ans.attempts || []).filter((a) => !a.ok).pop();
          const cause = lastWrong ? lastWrong.cause : "knowledge_gap";
          stats[cause] = (stats[cause] || 0) + 1;
          items.push({
            questionId: qid,
            subject: q.subject,
            stem: q.stem,
            options: q.options,
            state: s.state,
            due: s.due,
            lapses: s.lapses,
            consec_ok: s.consec_ok,
            cause,
            kp: q.kp || [],
            ...q.past_exam ? { past_exam: true, year: q.year } : {}
          });
        }
        const causeMeta = (scoring.error_causes || []).map((c) => ({ ...c, count: stats[c.id] || 0 }));
        const top = causeMeta.slice().sort((a, b) => b.count - a.count)[0];
        sendJson(res, 200, { total: items.length, items, cause_meta: causeMeta, top_cause: top || null });
      });
      get("/api/dashboard", async (req, res) => {
        const data = store.get();
        const queue = dailyQueue(contentForReport(), data, scoring);
        const ability = abilityReport(contentForReport(), data, scoring);
        const due = store.dueToday();
        const wrongPool = Object.values(data.srs).filter((s) => s.lapses > 0 && s.state !== "graduated").length;
        const attempted = Object.keys(data.answers).length;
        sendJson(res, 200, {
          queue,
          verdict: ability.verdict,
          ability_total: ability.total,
          due_review: due.length,
          wrong_pool: wrongPool,
          attempted,
          question_total: content.questions.length + approvedCustom().length,
          mock_count: data.mock_exams.length,
          license: license.getStatus(rootDir)
        });
      });
      get("/api/plan", async (req, res) => {
        const data = store.get();
        sendJson(res, 200, { plan: data.plan, queue: dailyQueue(contentForReport(), data, scoring) });
      });
      post("/api/plan/config", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const body = JSON.parse(await readBody(req) || "{}");
        sendJson(res, 200, { ok: true, plan: store.setPlanConfig(body.daily_minutes) });
      });
      post("/api/queue/done", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const body = JSON.parse(await readBody(req) || "{}");
        sendJson(res, 200, { ok: true, day: store.bumpQueueDone(body.bucket, body.n || 1) });
      });
      get("/api/settings", async (req, res) => sendJson(res, 200, { settings: store.get().settings }));
      post("/api/settings", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const b = JSON.parse(await readBody(req) || "{}");
        const allowed = ["allow_interleave", "allow_variants", "cram_mode", "theme", "reading_placement"];
        let out = store.get().settings;
        for (const k of Object.keys(b)) if (allowed.includes(k)) out = store.setSetting(k, b[k]);
        sendJson(res, 200, { ok: true, settings: out });
      });
      get("/api/audit", async (req, res) => {
        const allQ = content.questions || [];
        const official = allQ.filter((q) => !q.is_variant);
        const contentVariants = allQ.filter((q) => q.is_variant);
        const aiVariants = variantBank.questions || [];
        const variantTotal = aiVariants.length;
        const subjName = (sid) => (scoring.subjects[sid] || {}).name || sid;
        const official_by_subject = {};
        for (const sid of Object.keys(scoring.subjects)) official_by_subject[sid] = official.filter((q) => q.subject === sid).length;
        const variant_by_state = {};
        for (const v of contentVariants) variant_by_state[v.state || "unknown"] = (variant_by_state[v.state || "unknown"] || 0) + 1;
        for (const v of aiVariants) variant_by_state[v.state || "ai"] = (variant_by_state[v.state || "ai"] || 0) + 1;
        const status_counts = { pending_review: 0, rejected: 0, needs_human_review: 0, approved: 0 };
        for (const q of allQ) {
          if (q.state === "pending_review") status_counts.pending_review++;
          else if (q.state === "rejected") status_counts.rejected++;
          else if (isHumanPending(q)) status_counts.needs_human_review++;
          else status_counts.approved++;
        }
        const share = { official: 0, academic: 0, media: 0, other: 0 };
        for (const q of allQ) share[classifySource(q)]++;
        const cards = content.cards || [];
        const card_by_status = {};
        for (const c of cards) card_by_status[c.status || "unknown"] = (card_by_status[c.status || "unknown"] || 0) + 1;
        const stale_law = cards.filter((c) => c.subject === "law").map(cardMeta).filter((c) => c.stale);
        const pending_rejected = cards.filter((c) => c.status === "pending" || c.status === "rejected").map((c) => ({ id: c.id, title: c.title, subject: c.subject, status: c.status, reason: c.status === "pending" ? "尚未採納，不計入複習排程" : "已駁回" }));
        const missing_fields = [];
        const no_primary_source = [];
        for (const q of allQ) {
          const reasons = [];
          if (!q.stem) reasons.push("缺題幹");
          if (!q.options || !q.options.A || !q.options.B || !q.options.C || !q.options.D) reasons.push("選項不完整");
          if (acceptedAnswers(q).length === 0) reasons.push("缺正解或給分規則");
          if (!q.explanation) reasons.push("缺解析");
          if (!Array.isArray(q.kp) || q.kp.length === 0) reasons.push("未連結知識點");
          if (!hasPrimarySource(q) && !String(q.id).startsWith("cq_")) reasons.push("缺一級來源");
          if (reasons.length) missing_fields.push({ id: q.id, subject: q.subject, stem: (q.stem || "").slice(0, 40), reasons });
          if (!hasPrimarySource(q) && !String(q.id).startsWith("cq_") && !q.is_variant) {
            no_primary_source.push({ id: q.id, subject: q.subject, year: q.year, stem: (q.stem || "").slice(0, 50) });
          }
        }
        const needs_human_review = allQ.filter(isHumanPending).map((q) => {
          const s = resolveSource(q);
          return {
            id: q.id,
            subject: q.subject,
            subject_name: subjName(q.subject),
            year: q.year || s.year || null,
            no: q.no || s.no || null,
            reason: q.reason || q.review_reason || q.flag_reason || q.review_note || "待人工確認",
            pdf_page: s.page || null,
            pdf: s.pdf || null,
            source_url: s.url || null,
            stem: (q.stem || "").slice(0, 80)
          };
        });
        let auditCompare = null;
        const auditFile = path.join(rootDir, "data", "audit.json");
        if (fs.existsSync(auditFile)) {
          try {
            const old = JSON.parse(fs.readFileSync(auditFile, "utf8"));
            const diffs = [];
            const cur = { official_total: official.length, variant_total: variantTotal, ai_variant_total: variantTotal, card_total: cards.length };
            for (const k of Object.keys(cur)) {
              if (old[k] !== void 0 && old[k] !== cur[k]) diffs.push({ field: k, audit_json: old[k], live: cur[k] });
            }
            auditCompare = { present: true, differences: diffs, baseline: old };
          } catch (e) {
            auditCompare = { present: true, error: e.message };
          }
        } else {
          auditCompare = { present: false, note: "data/audit.json 不存在，本次為即時計算結果" };
        }
        sendJson(res, 200, {
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          content_version: content.content_version,
          is_sample: !!content.is_sample,
          totals: {
            official_total: official.length,
            variant_total: variantTotal,
            ai_variant_total: variantTotal,
            question_total: official.length + variantTotal,
            card_total: cards.length,
            kp_total: (content.knowledge_points || []).length,
            needs_human_review: needs_human_review.length
          },
          official_by_subject,
          variant_by_state,
          status_counts,
          share,
          card_by_status,
          stale_law,
          pending_rejected,
          missing_fields,
          no_primary_source,
          needs_human_review,
          audit_compare: auditCompare,
          scheduler: store.schedulerStatus(),
          licenses: vendorLicenseList()
        });
      });
      get("/api/audit/needs-human/export", async (req, res) => {
        const allQ = content.questions || [];
        const subjName = (sid) => (scoring.subjects[sid] || {}).name || sid;
        const rows = allQ.filter(isHumanPending).map((q) => {
          const s = resolveSource(q);
          return [
            q.id,
            subjName(q.subject),
            q.year || s.year || "",
            q.no || s.no || "",
            q.reason || q.review_reason || q.flag_reason || q.review_note || "待人工確認",
            s.page || "",
            s.url || "",
            (q.stem || "").replace(/\r?\n/g, " ")
          ];
        });
        const escCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const header = ["題號", "科目", "年度", "題序", "待確認原因", "PDF頁碼", "來源連結", "題幹摘要"];
        const csvBody = "\uFEFF" + [header, ...rows].map((r) => r.map(escCsv).join(",")).join("\r\n");
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="needs-human-review.csv"; filename*=UTF-8''${encodeURIComponent("待人工確認題.csv")}`
        });
        res.end(import_buffer.Buffer.from(csvBody, "utf8"));
      });
      get("/api/analytics", async (req, res) => {
        const data = analyticsDoc.data || {};
        sendJson(res, 200, {
          present: analyticsDoc.present,
          available: analyticsDoc.available,
          error: analyticsDoc.error,
          official_count: content.questions.length,
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          data_version: data.data_version || data.version || data.meta?.data_version || null,
          data
        });
      });
      get("/api/tips", async (req, res) => {
        const data = tipsDoc.data || {};
        sendJson(res, 200, {
          present: tipsDoc.present,
          available: tipsDoc.available,
          error: tipsDoc.error,
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          data_version: data.data_version || data.version || data.meta?.data_version || null,
          data
        });
      });
      get("/api/question-priority", async (req, res) => {
        const data = priorityDoc.data || {};
        sendJson(res, 200, {
          present: priorityDoc.present,
          available: priorityDoc.available,
          error: priorityDoc.error,
          generated_at: (/* @__PURE__ */ new Date()).toISOString(),
          disclaimer: data.disclaimer || "依113–115歷屆統計，非官方預測",
          tier_meta: data.tier_meta || {},
          question_map: data.question_map || {},
          variant_map: data.variant_map || {}
        });
      });
      get("/api/mock/config", async (req, res) => sendJson(res, 200, { subjects: scoring.subjects }));
      post("/api/mock/start", async (req, res) => {
        const body = JSON.parse(await readBody(req) || "{}");
        const pool = content.questions.filter((q) => !q.is_variant);
        const eligible = pool.filter(eligibleForMock);
        const excluded = pool.filter((q) => !eligibleForMock(q));
        const subjects = body.subject ? [body.subject] : Object.keys(scoring.subjects);
        const items = [];
        const warn = [];
        if (excluded.length) {
          const byReason = {};
          for (const q of excluded) {
            let reason = "未通過配題資格";
            if (isHumanPending(q)) reason = "待人工確認（不計模擬考分）";
            else if (q.state === "pending_review") reason = "尚未審核";
            else if (q.state === "rejected") reason = "已拒絕";
            else if (!hasPrimarySource(q)) reason = "缺一級來源（來源待補）";
            byReason[reason] = (byReason[reason] || 0) + 1;
          }
          warn.push("已排除 " + excluded.length + " 題：" + Object.entries(byReason).map(([k, v]) => `${k}×${v}`).join("、"));
        }
        const recentMockIds = new Set((store.get().mock_exams || []).slice(-6).flatMap((m) => m.item_ids || []));
        const answeredMain = store.get().answers || {};
        const peSt = getPeStore(false);
        const answeredPe = peSt ? peSt.get().answers || {} : {};
        const seenOf = (q) => (recentMockIds.has(q.id) ? 2 : 0) + ((q.past_exam ? answeredPe[q.id] : answeredMain[q.id]) ? 1 : 0);
        const pastPool = [];
        for (const paper of readPastExam().allPapers || []) for (const pq of paper.questions || []) {
          const m = peAsMain(pq.id);
          if (!m || m.subject === "english" && Number(m.year) < 111) continue;
          pastPool.push(m);
        }
        const seenIds = /* @__PURE__ */ new Set();
        for (const sid of subjects) {
          const meta = scoring.subjects[sid];
          let group = eligible.filter((q) => q.subject === sid).concat(pastPool.filter((q) => q.subject === sid));
          const need = meta.mock_count;
          if (group.length < need) {
            const used = new Set(group.map((q) => q.id));
            const supplement = pool.filter((q) => q.subject === sid && mockBackupReal(q) && !used.has(q.id));
            group = group.concat(supplement);
            if (group.length < need) warn.push(`${meta.name} 真題可用 ${group.length} 題，不足 ${need} 題；已排除 AI 變體補題。`);
          }
          group = group.map((q) => ({ q, k: seenOf(q) + Math.random() * 0.9 })).sort((a, b) => a.k - b.k).map((x) => x.q);
          const picked = group.slice(0, need);
          picked.forEach((q) => {
            if (seenOf(q) > 0) seenIds.add(q.id);
          });
          items.push(...picked.map((q) => ({ id: q.id, subject: sid })));
        }
        const totalSeconds = subjects.reduce((s, sid) => s + (scoring.subjects[sid]?.minutes || 60) * 60, 0);
        const session = {
          id: "mock-" + Date.now(),
          subjects,
          items,
          startedAt: (/* @__PURE__ */ new Date()).toISOString(),
          endsAt: new Date(Date.now() + totalSeconds * 1e3).toISOString(),
          totalSeconds,
          warn,
          seenIds: [...seenIds]
        };
        mockSessions.set(session.id, session);
        sendJson(res, 200, {
          sessionId: session.id,
          totalSeconds,
          subjects,
          warnings: warn,
          items: items.map((it) => {
            const q = displayQ(findQuestion(it.id));
            return { id: it.id, subject: it.subject, stem: q.stem, options: q.options, no: 1, passage: q.passage && q.passage.paras ? q.passage : null };
          })
        });
      });
      post("/api/mock/restore", async (req, res) => {
        const body = JSON.parse(await readBody(req) || "{}");
        const id = String(body.sessionId || "");
        if (!/^mock-\d+$/.test(id) || !Array.isArray(body.items) || !body.items.length || body.items.length > 400) return sendJson(res, 400, { error: "接續資料不完整" });
        if (mockSessions.has(id)) return sendJson(res, 200, { ok: true, restored: false });
        const items = [];
        for (const it of body.items) {
          const q = findQuestion(it && it.id);
          if (!q || q.is_variant || q.subject !== it.subject || !scoring.subjects[it.subject]) return sendJson(res, 400, { error: "接續資料與題庫不符" });
          items.push({ id: q.id, subject: q.subject });
        }
        const subjects = [...new Set(items.map((x) => x.subject))];
        const totalSeconds = subjects.reduce((s, sid) => s + (scoring.subjects[sid]?.minutes || 60) * 60, 0);
        const startedMs = Number(id.slice(5));
        mockSessions.set(id, { id, subjects, items, startedAt: new Date(startedMs).toISOString(), endsAt: new Date(startedMs + totalSeconds * 1e3).toISOString(), totalSeconds, warn: [] });
        sendJson(res, 200, { ok: true, restored: true });
      });
      post("/api/mock/submit", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const body = JSON.parse(await readBody(req) || "{}");
        const s = mockSessions.get(body.sessionId);
        if (!s) return sendJson(res, 404, { error: "找不到此場模擬考（可能已重啟伺服器）" });
        const bySubject = {};
        const wrong = [];
        const kpCount = {};
        let skippedScored = 0;
        const seenSet = new Set(s.seenIds || []);
        const split = { seen: { n: 0, ok: 0 }, unseen: { n: 0, ok: 0 } };
        for (const it of s.items) {
          const q = findQuestion(it.id);
          if (!q) continue;
          if (isHumanPending(q)) {
            skippedScored++;
            continue;
          }
          const pick = (body.answers || {})[it.id];
          const g = gradeChoice(q, pick);
          const correct = g.ok;
          if (!bySubject[it.subject]) bySubject[it.subject] = { total: 0, ok: 0 };
          bySubject[it.subject].total++;
          if (correct) bySubject[it.subject].ok++;
          const sp = seenSet.has(it.id) ? split.seen : split.unseen;
          sp.n++;
          if (correct) sp.ok++;
          else {
            wrong.push({ questionId: q.id, subject: it.subject, your: pick, correct: g.accepted.join("/"), accepted_answers: g.accepted, rule_code: g.rule, stem: displayQ(q).stem, kp: q.kp || [], year: q.year || null, past: !!q.past_exam });
            for (const kid of q.kp || []) kpCount[kid] = (kpCount[kid] || 0) + 1;
          }
        }
        const pct = {};
        let weighted = 0, weightUsed = 0;
        for (const [sid, v] of Object.entries(bySubject)) {
          pct[sid] = Math.round(v.ok / v.total * 1e3) / 10;
          weighted += (scoring.subjects[sid]?.weight || 0) * pct[sid];
          weightUsed += scoring.subjects[sid]?.weight || 0;
        }
        const total = weightUsed ? Math.round(weighted / weightUsed * 10) / 10 : 0;
        const official_pass = officialPassCheck(scoring, pct, { source: "current_mock", mock_id: null });
        const weak_top5 = Object.entries(kpCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([kid, n]) => {
          const kp = (content.knowledge_points || []).find((k) => k.id === kid);
          return { kpId: kid, title: kp ? kp.title : kid, wrong_times: n };
        });
        const scoredCount = Math.max(0, s.items.length - skippedScored);
        const saved = store.addMock({
          subjects: s.subjects,
          total,
          by_subject: pct,
          wrong,
          weak_top5,
          item_count: scoredCount,
          skipped_human_pending: skippedScored,
          official_pass,
          item_ids: s.items.map((x) => x.id),
          seen_split: split
        });
        official_pass.mock_id = saved.id;
        store.data.sessions.push({ id: saved.id, mode: "mock", subjects: s.subjects, started: s.startedAt, ended: (/* @__PURE__ */ new Date()).toISOString(), score: total, items: scoredCount });
        store.save();
        mockSessions.delete(s.id);
        sendJson(res, 200, {
          reportId: saved.id,
          total,
          by_subject: pct,
          wrong,
          weak_top5,
          official_pass,
          persisted: true,
          skipped_human_pending: skippedScored,
          seen_split: split
        });
      });
      get("/api/mock/history", async (req, res) => sendJson(res, 200, { history: store.get().mock_exams.slice(-10).reverse() }));
      get("/api/ability", async (req, res) => sendJson(res, 200, abilityReport(contentForReport(), store.get(), scoring)));
      get("/api/weakness/top", async (req, res) => {
        const rep = masteryReport(contentForReport(), store.get(), scoring);
        sendJson(res, 200, rep);
      });
      get("/api/records/analysis", async (req, res) => sendJson(res, 200, collectRecordAnalysis()));
      function diagnosisContext() {
        const analysis = collectRecordAnalysis();
        const content2 = contentForReport();
        const queue = dailyQueue(content2, store.get(), scoring);
        return { analysis, content: content2, scoring, queue };
      }
      get("/api/diagnosis/weakness-map", async (req, res) => sendJson(res, 200, diagnosis.weaknessMap(diagnosisContext())));
      get("/api/diagnosis/cause-cross", async (req, res) => sendJson(res, 200, diagnosis.causeCross(diagnosisContext())));
      get("/api/diagnosis/common-losses", async (req, res) => sendJson(res, 200, diagnosis.commonLosses(diagnosisContext())));
      get("/api/diagnosis/blind-spots", async (req, res) => sendJson(res, 200, diagnosis.blindSpots(diagnosisContext())));
      get("/api/diagnosis/trend", async (req, res) => sendJson(res, 200, diagnosis.trend(diagnosisContext())));
      get("/api/diagnosis/weekly-recipe", async (req, res) => {
        const ctx = diagnosisContext();
        const losses = diagnosis.commonLosses(ctx);
        const blind = diagnosis.blindSpots(ctx);
        const trend = diagnosis.trend(ctx);
        sendJson(res, 200, diagnosis.weeklyRecipe({ losses, blind, trend, queue: ctx.queue }));
      });
      get("/api/diagnosis/study-rhythm", async (req, res) => sendJson(res, 200, { ...diagnosis.studyRhythm(diagnosisContext()), unsupported: diagnosis.UNSUPPORTED }));
      var ppCache = { sig: null, val: null };
      function answersSig() {
        const d = store.get();
        let n = 0, last = "";
        for (const a of Object.values(d.answers || {})) {
          const at = a.attempts || [];
          n += at.length;
          const t = at.length ? String(at[at.length - 1].t || "") : "";
          if (t > last) last = t;
        }
        return [n, last, (d.mock_exams || []).length, Object.keys(d.variant_answers || {}).length, (/* @__PURE__ */ new Date()).toDateString()].join("|");
      }
      function cachedPassProbability() {
        const sig = answersSig();
        if (ppCache.sig !== sig) ppCache = { sig, val: diagnosis.passProbability(diagnosisContext()) };
        return ppCache.val;
      }
      get("/api/diagnosis/pass-probability", async (req, res) => sendJson(res, 200, cachedPassProbability()));
      var warmTimer = null;
      function warmEstimates() {
        clearTimeout(warmTimer);
        warmTimer = setTimeout(() => {
          try {
            cachedPassProbability();
            if (v2path && v2path.warm) v2path.warm();
          } catch (e) {
          }
        }, 120);
      }
      get("/api/diagnosis/exam-roadmap", async (req, res) => sendJson(res, 200, diagnosis.examRoadmap(diagnosisContext())));
      get("/api/retention", async (req, res) => sendJson(res, 200, retention.buildRetentionReport({
        now: /* @__PURE__ */ new Date(),
        srs: store.get().srs,
        content: contentForReport(),
        scoring,
        answers: store.get().answers,
        weights: (store.get().settings || {}).fsrs_w,
        scheduler: (store.get().settings || {}).scheduler
      })));
      function csvCell(v) {
        return `"${String(v ?? "").replace(/"/g, '""')}"`;
      }
      get("/api/records/export-csv", async (req, res, url) => {
        const sp = url.searchParams;
        const data = collectRecordAnalysis();
        const scope = sp.get("scope") === "variant" ? "variant" : "official";
        let rows = (scope === "variant" ? data.variantRows : data.rows).slice();
        const now4 = /* @__PURE__ */ new Date();
        const mode = sp.get("range") || "all";
        if (mode !== "all") {
          const days = mode === "today" ? 0 : mode === "7" ? 7 : 30;
          rows = rows.filter((r) => {
            const d = new Date(r.t);
            if (mode === "today") return d.toISOString().slice(0, 10) === now4.toISOString().slice(0, 10);
            return Date.now() - d.getTime() <= days * 864e5;
          });
        }
        if (sp.get("subject")) rows = rows.filter((r) => r.subject === sp.get("subject"));
        if (sp.get("year")) rows = rows.filter((r) => String(r.year || "") === sp.get("year"));
        if (sp.get("result")) rows = rows.filter((r) => sp.get("result") === "ok" ? r.ok : !r.ok);
        if (sp.get("cause")) rows = rows.filter((r) => r.cause === sp.get("cause"));
        if (sp.get("kp")) rows = rows.filter((r) => (r.kp || []).includes(sp.get("kp")));
        if (sp.get("q")) {
          const kw = sp.get("q").toLowerCase();
          rows = rows.filter((r) => (r.stem || "").toLowerCase().includes(kw));
        }
        rows.sort((a, b) => String(b.t).localeCompare(String(a.t)));
        const title = (kpId) => data.tierMap[kpId]?.title || data.kpStatsMap[kpId]?.title || kpId || "";
        const header = ["紀錄類型", "時間", "題號", "科目", "年度", "題序", "題幹摘要", "我的答案", "正解", "對錯", "錯因", "考點", "累計作答次數", "SRS狀態", "下次複習日", "解析"];
        const body = rows.map((r) => [
          scope === "variant" ? "AI變體" : "官方真題",
          r.t,
          r.qid,
          r.subject_name || r.subject,
          r.year || "",
          r.no || "",
          (r.stem || "").slice(0, 240),
          r.pick || "",
          r.correct || "",
          r.ok ? "對" : "錯",
          data.error_causes.find((c) => c.id === r.cause)?.label || r.cause || "",
          (r.kp || []).map(title).join("；"),
          r.attempts_total || 1,
          r.srs?.state || "—",
          r.srs?.due || "—",
          r.explanation || data.qmeta[r.qid]?.explanation || ""
        ].map(csvCell).join(",")).join("\r\n");
        const csv = "\uFEFF" + header.map(csvCell).join(",") + "\r\n" + body;
        const dir = path.join(rootDir, "文件", "做題紀錄");
        fs.mkdirSync(dir, { recursive: true });
        const stamp = now4.toISOString().replace(/[-:T]/g, "").slice(0, 14);
        const filename = `做題紀錄-${scope === "variant" ? "變體" : "真題"}-${stamp}.csv`;
        fs.writeFileSync(path.join(dir, filename), csv, "utf8");
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8; header=present",
          "Content-Disposition": `attachment; filename="records.csv"; filename*=UTF-8''${encodeURIComponent(filename)}`
        });
        res.end(import_buffer.Buffer.from(csv, "utf8"));
      });
      get("/api/kps", async (req, res, url) => {
        const sp = url.searchParams;
        let list = content.knowledge_points.map((k) => {
          const m = (store.get().kp_mastery || {})[k.id] || { status: "unknown" };
          return Object.assign({}, k, { mastery_status: m.status, question_ids: k.question_ids });
        });
        if (sp.get("subject")) list = list.filter((k) => k.subject === sp.get("subject"));
        if (sp.get("q")) {
          const kw = sp.get("q").toLowerCase();
          list = list.filter((k) => (k.title + k.summary).toLowerCase().includes(kw));
        }
        sendJson(res, 200, { total: list.length, items: list });
      });
      post("/api/kps/([^/]+)/mark", async (req, res, url) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const id = url.pathname.match(/\/api\/kps\/([^/]+)\/mark/)[1];
        const body = JSON.parse(await readBody(req) || "{}");
        sendJson(res, 200, { ok: true, kp: store.markKp(id, body.status) });
      });
      get("/api/cards", async (req, res, url) => {
        const sp = url.searchParams;
        let list = (content.cards || []).filter(activeCard).map(cardMeta);
        if (sp.get("subject")) list = list.filter((c) => c.subject === sp.get("subject"));
        sendJson(res, 200, { items: list });
      });
      get("/api/bank", async (req, res) => sendJson(res, 200, { items: store.get().custom_questions }));
      post("/api/bank", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const b = JSON.parse(await readBody(req) || "{}");
        if (!b.stem || !b.answer || !b.options || !b.options.A) return sendJson(res, 400, { error: "欄位不完整（題幹、四選項、正解必填）" });
        const rec = store.addCustomQuestion(b);
        sendJson(res, 200, { ok: true, item: rec });
      });
      post("/api/bank/([^/]+)/approve", async (req, res, url) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const id = url.pathname.match(/\/api\/bank\/([^/]+)\/approve/)[1];
        sendJson(res, 200, { ok: true, item: store.setCustomState(id, "approved") });
      });
      post("/api/bank/([^/]+)/reject", async (req, res, url) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const id = url.pathname.match(/\/api\/bank\/([^/]+)\/reject/)[1];
        sendJson(res, 200, { ok: true, item: store.setCustomState(id, "rejected") });
      });
      post("/api/package", async (req, res) => {
        const b = JSON.parse(await readBody(req) || "{}");
        try {
          const r = await packager.createOfflinePackage({ rootDir, content: contentForReport(), brand, includeProgress: !!b.includeProgress });
          sendJson(res, 200, r);
        } catch (e) {
          sendJson(res, 500, { ok: false, error: e.message });
        }
      });
      post("/api/package/update", async (req, res) => {
        try {
          const r = await packager.createUpdatePackage({ rootDir, content: contentForReport() });
          sendJson(res, 200, r);
        } catch (e) {
          sendJson(res, 500, { ok: false, error: e.message });
        }
      });
      post("/api/package/import-update", async (req, res) => {
        if (import_process.default.env.TLE_DEV_CONTENT_IMPORT !== "1") return sendJson(res, 410, { ok: false, error: "此版本已停用更新包匯入；題庫更新請安裝新版程式。" });
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const buf = await readBody(req, 16 * 1024 * 1024);
        let r;
        try {
          await withContentLock(async () => {
            r = await packager.importUpdateFromZip({ rootDir, buffer: buf });
          });
          loadContent();
          sendJson(res, 200, r);
        } catch (e) {
          sendJson(res, e.status || 500, { ok: false, error: e.message });
        }
      });
      function progressStamp(d = /* @__PURE__ */ new Date()) {
        const p2 = (n) => String(n).padStart(2, "0");
        return `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
      }
      function findEntry(entries, baseName) {
        const hit = entries.find((e) => e.name.split("/").pop().toLowerCase() === baseName.toLowerCase());
        return hit || null;
      }
      function isValidRecords(obj) {
        return !!obj && typeof obj === "object" && !Array.isArray(obj) && !!obj.answers && typeof obj.answers === "object" && !Array.isArray(obj.questions);
      }
      function isValidWordbook(obj) {
        return !!obj && typeof obj === "object" && Array.isArray(obj.words);
      }
      get("/api/progress/export", async (req, res) => {
        try {
          const entries = [
            { name: "records.json", data: import_buffer.Buffer.from(JSON.stringify(store.get(), null, 2), "utf8") },
            { name: "wordbook.json", data: import_buffer.Buffer.from(JSON.stringify(wordbook.get(), null, 2), "utf8") }
          ];
          const zipPath = path.join(os.tmpdir(), "progress-export-" + Date.now() + ".zip");
          packager.writeZip(entries, zipPath);
          const zipBytes = fs.readFileSync(zipPath);
          try {
            fs.unlinkSync(zipPath);
          } catch (e) {
          }
          const fileBase = `考必過-進度備份-${progressStamp()}.zip`;
          res.writeHead(200, {
            "Content-Type": "application/zip",
            "Content-Disposition": `attachment; filename="progress.zip"; filename*=UTF-8''${encodeURIComponent(fileBase)}`,
            "Cache-Control": "no-store"
          });
          res.end(zipBytes);
        } catch (e) {
          sendJson(res, 500, { ok: false, error: "匯出失敗：" + e.message });
        }
      });
      post("/api/progress/import", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式：不匯入進度；請先啟用授權。" });
        try {
          let backupIfExists2 = function(file) {
            if (fs.existsSync(file)) {
              const bak = file.replace(/\.json$/i, `.backup-${stamp}.json`);
              fs.copyFileSync(file, bak);
              backups.push(path.basename(bak));
            }
          }, atomicWrite2 = function(file, obj) {
            const tmp = file + ".import.tmp";
            fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), "utf8");
            fs.renameSync(tmp, file);
          };
          var backupIfExists = backupIfExists2, atomicWrite = atomicWrite2;
          const buf = await readBody(req, 16 * 1024 * 1024);
          if (!buf || !buf.length) return sendJson(res, 400, { ok: false, error: "沒有收到檔案" });
          if (buf.length < 2 || buf[0] !== 80 || buf[1] !== 75) {
            return sendJson(res, 400, { ok: false, error: "無法辨識的備份檔，請使用本程式匯出的 ZIP。" });
          }
          let entries;
          try {
            entries = await packager.extractZipBuffer(buf, { allowedBasenames: ["records.json", "wordbook.json"] });
          } catch (e) {
            return sendJson(res, e.status || 400, { ok: false, error: e.message || "備份檔解壓失敗，可能檔案毀損；請使用本程式匯出的 ZIP。" });
          }
          let incomingRecords = null, incomingWordbook = null;
          const recEntry = findEntry(entries, "records.json");
          const wbEntry = findEntry(entries, "wordbook.json");
          if (recEntry) {
            let parsed;
            try {
              parsed = JSON.parse(recEntry.data.toString("utf8"));
            } catch (e) {
              return sendJson(res, 400, { ok: false, error: "records.json 無法讀取（JSON 格式毀損），整包未匯入。" });
            }
            if (!isValidRecords(parsed)) {
              return sendJson(res, 400, { ok: false, error: "records.json 結構不符，整包未匯入。" });
            }
            incomingRecords = parsed;
          }
          if (wbEntry) {
            let parsed;
            try {
              parsed = JSON.parse(wbEntry.data.toString("utf8"));
            } catch (e) {
              return sendJson(res, 400, { ok: false, error: "wordbook.json 無法讀取（JSON 格式毀損），整包未匯入。" });
            }
            if (!isValidWordbook(parsed)) {
              return sendJson(res, 400, { ok: false, error: "wordbook.json 結構不符，整包未匯入。" });
            }
            incomingWordbook = parsed;
          }
          if (!incomingRecords && !incomingWordbook) {
            return sendJson(res, 400, { ok: false, error: "檔案裡找不到可匯入的 records.json 或 wordbook.json，請確認是本程式匯出的備份檔。" });
          }
          const stamp = progressStamp();
          const backups = [];
          backupIfExists2(store.recordFile);
          backupIfExists2(wordbook.file);
          const imported = { records: false, wordbook: false };
          if (incomingRecords) {
            atomicWrite2(store.recordFile, incomingRecords);
            store.reload();
            imported.records = true;
          }
          if (incomingWordbook) {
            atomicWrite2(wordbook.file, incomingWordbook);
            wordbook.load();
            imported.wordbook = true;
          }
          sendJson(res, 200, {
            ok: true,
            imported,
            backups,
            answer_count: Object.keys(store.get().answers || {}).length,
            word_count: (wordbook.get().words || []).length
          });
        } catch (e) {
          sendJson(res, 500, { ok: false, error: "匯入失敗：" + e.message });
        }
      });
      get("/api/license", async (req, res) => sendJson(res, 200, license.getStatus(rootDir)));
      post("/api/license/activate", async (req, res) => {
        const b = JSON.parse(await readBody(req) || "{}");
        const r = license.activate(rootDir, b.key || "");
        sendJson(res, r.ok ? 200 : 400, r);
      });
      post("/api/license/deactivate", async (req, res) => sendJson(res, 200, license.deactivate(rootDir)));
      get("/api/verifications", async (req, res) => sendJson(res, 200, { items: store.get().verifications }));
      post("/api/verifications", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const b = JSON.parse(await readBody(req) || "{}");
        sendJson(res, 200, { ok: true, item: store.addVerification(b) });
      });
      post("/api/verifications/([^/]+)/fix", async (req, res, url) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const id = url.pathname.match(/\/api\/verifications\/([^/]+)\/fix/)[1];
        const b = JSON.parse(await readBody(req) || "{}");
        sendJson(res, 200, { ok: true, item: store.fixVerificationItem(id, b.itemIndex) });
      });
      get("/api/wordbook", async (req, res, url) => {
        const sort = url.searchParams.get("sort") === "alpha" ? "alpha" : "added";
        const words = wordbook.list(sort);
        sendJson(res, 200, {
          schema_version: wordbook.get().schema_version,
          updated_at: wordbook.get().updated_at,
          totals: {
            total: words.length,
            mastered: words.filter((w) => w.mastered).length,
            learning: words.filter((w) => !w.mastered).length
          },
          words
        });
      });
      post("/api/wordbook/add", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式：可瀏覽題目，但不儲存單字本。" });
        const b = JSON.parse(await readBody(req) || "{}");
        const r = wordbook.add({ word: b.word, qid: b.qid, sentence: b.sentence });
        sendJson(res, r.ok ? 200 : 400, r);
      });
      post("/api/wordbook/remove", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const b = JSON.parse(await readBody(req) || "{}");
        const r = wordbook.remove(b.word);
        sendJson(res, r.ok ? 200 : 404, r);
      });
      post("/api/wordbook/master", async (req, res) => {
        if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
        const b = JSON.parse(await readBody(req) || "{}");
        const r = wordbook.setMastered(b.word, b.mastered !== false);
        sendJson(res, r.ok ? 200 : 404, r);
      });
      post("/api/wordbook/quiz", async (req, res) => {
        const b = JSON.parse(await readBody(req) || "{}");
        if (b.word !== void 0) {
          if (!writable()) return sendJson(res, 409, { demo: true, message: "唯讀示範模式" });
          const r2 = wordbook.recordQuiz(b.word, b.picked);
          return sendJson(res, r2.ok ? 200 : 404, r2);
        }
        const r = wordbook.quiz(b.seed);
        sendJson(res, 200, r);
      });
      var v2ctx = {
        get,
        post,
        readBody,
        sendJson,
        writable,
        store,
        scoring,
        getContent: () => content,
        findQuestion,
        gradeChoice,
        displayQ,
        readTeaching,
        readPastTeaching,
        readReadings,
        getPriority: () => priorityDoc && priorityDoc.available ? priorityDoc.data : null,
        getAnalytics: () => analyticsDoc && analyticsDoc.available ? analyticsDoc.data : null,
        dailyQueue,
        contentForReport,
        passProbability: () => cachedPassProbability(),
        // 11-26 階段 2 回測：只用某個時間點之前的作答，算當時的練習預估（同一套 passProbability，不改公式）
        practiceEstimateBefore: (t) => {
          const a = collectRecordAnalysis();
          return diagnosis.passProbability({ analysis: Object.assign({}, a, { rows: (a.rows || []).filter((r) => String(r.t || "") < String(t || "")) }), scoring });
        },
        lookupZh: (w) => wordbook.lookupZh(w),
        // v2.2：111–112 年歷屆真題（只取已雙軌核對、可正式作答的題；作答仍寫在獨立的 past_exam 紀錄）
        pastQuestions: () => {
          const out = [];
          for (const paper of readPastExam().papers) for (const q of paper.questions || []) {
            const m = peAsMain(q.id);
            if (m) out.push(m);
          }
          return out;
        },
        peAsMain: (id) => peAsMain(id),
        getPeStore: (create) => getPeStore(!!create),
        // v2.2：改寫題（content_variant.json，唯讀）：講義例句與錯題補救用；作答寫 variant_answers，不進計分與排程
        getVariants: () => variantBank.questions || [],
        findVariantQuestion: (id) => findVariantQuestion(id),
        variantGrade: (q, pick) => variantGrade(q, pick),
        // v2.3：單詞本訓練（只用 WordbookStore 既有的 list／setMastered／recordQuiz／quiz，不改 wordbook.js）
        wordbook
      };
      var v2path = require_path().register(v2ctx);
      v2ctx.buildChapter = (id) => v2path.buildChapter(id);
      require_ai().register(v2ctx);
      function serveStatic(req, res, urlPath) {
        let rel = urlPath === "/" ? "app/index.html" : decodeURIComponent(urlPath.replace(/^\/+/, ""));
        const safe = path.normalize(rel).replace(/^([\\/])+/, "");
        if (/^(紀錄|授權|config)([\\/]|$)/.test(safe)) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("404 Not Found");
          return;
        }
        const fp = path.join(rootDir, safe);
        if (!fp.startsWith(rootDir) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("404 Not Found");
          return;
        }
        const ext = path.extname(fp).toLowerCase();
        if (ext === ".js" || ext === ".html") {
          let t = null;
          try {
            t = track.staticText(safe, fs.readFileSync(fp, "utf8"));
          } catch (e) {
            t = null;
          }
          if (t !== null) {
            res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-store" });
            res.end(t);
            return;
          }
        }
        if (ext === ".mp3" || ext === ".m4a") {
          const size = fs.statSync(fp).size;
          const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ""));
          if (m && (m[1] || m[2])) {
            let start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
            let end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
            if (start >= size || start > end) {
              res.writeHead(416, { "Content-Range": "bytes */" + size });
              res.end();
              return;
            }
            res.writeHead(206, { "Content-Type": MIME[ext], "Accept-Ranges": "bytes", "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
            fs.createReadStream(fp, { start, end }).pipe(res);
            return;
          }
          res.writeHead(200, { "Content-Type": MIME[ext], "Accept-Ranges": "bytes", "Content-Length": size });
          fs.createReadStream(fp).pipe(res);
          return;
        }
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        fs.createReadStream(fp).pipe(res);
      }
      var PORT_BASE = Number(import_process.default.env.TLE_PORT) || 13579;
      var PORT_FIXED = import_process.default.env.TLE_PORT !== void 0 && String(import_process.default.env.TLE_PORT).trim() !== "";
      var LAN_PORT = 13580;
      var lanFile = () => path.join(store.recordDir, "lan.json");
      function lanConfig() {
        try {
          const c = JSON.parse(fs.readFileSync(lanFile(), "utf8"));
          return { enabled: c.enabled === true, code: /^\d{6}$/.test(c.code) ? c.code : null };
        } catch (e) {
          return { enabled: false, code: null };
        }
      }
      var VIRTUAL_NIC = /vEthernet|WSL|Hyper-V|Docker|VirtualBox|VMware|Loopback|Bluetooth/i;
      function lanAddresses() {
        const out = [];
        const virt = [];
        for (const [name, list] of Object.entries(os.networkInterfaces())) for (const n of list || []) {
          if (n.family !== "IPv4" || n.internal) continue;
          if (VIRTUAL_NIC.test(name) && !isTailscaleIp(n.address)) virt.push(n.address);
          else out.push(n.address);
        }
        return out.length ? out : virt;
      }
      var isLoopback = (req) => {
        const a = req.socket && req.socket.remoteAddress || "";
        return a === "127.0.0.1" || a === "::1" || a === "::ffff:127.0.0.1";
      };
      var lanFails = /* @__PURE__ */ new Map();
      var LAN_LOCAL_ONLY = /^\/api\/(lan|package|progress|license|enrich|audit|verifications)(\/|$)/;
      function lanLoginPage(msg) {
        return `<!DOCTYPE html><html lang="zh-Hant"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>考必過</title>
<body style="margin:0;font-family:system-ui,'Noto Sans TC',sans-serif;background:#F4F3EF;display:grid;place-items:center;min-height:100vh">
<form method="POST" action="/lan-login" style="background:#fff;border:1px solid #E4E1DA;border-radius:18px;padding:28px 24px;width:min(88vw,340px);text-align:center">
<h2 style="margin:0 0 6px;color:#17120F">考必過</h2><p style="color:#59636B;font-size:14px;margin:0 0 18px">請輸入電腦版「設定」頁顯示的 6 位數連線碼</p>
<input name="code" inputmode="numeric" pattern="\\d{6}" maxlength="6" autofocus required style="font-size:26px;letter-spacing:8px;text-align:center;width:100%;box-sizing:border-box;padding:12px;border:1px solid #E4E1DA;border-radius:12px">
${msg ? `<p style="color:#C8322B;font-size:14px">${msg}</p>` : ""}
<button style="margin-top:16px;width:100%;padding:13px;font-size:16px;font-weight:700;color:#fff;background:#0E6B63;border:0;border-radius:12px">連線</button></form></body></html>`;
      }
      async function lanGate(req, res, url) {
        if (isLoopback(req)) return false;
        const cfg = lanConfig();
        if (!cfg.enabled || !cfg.code) {
          res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("手機連線未開啟");
          return true;
        }
        const ip = req.socket.remoteAddress || "?";
        const f = lanFails.get(ip);
        if (f && f.n >= 10 && Date.now() - f.t < 6e5) {
          res.writeHead(429, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("嘗試次數過多，請 10 分鐘後再試");
          return true;
        }
        if (req.method === "POST" && url.pathname === "/lan-login") {
          const body = String(await readBody(req, 4096) || "");
          const m = body.match(/code=(\d{6})/);
          if (m && m[1] === cfg.code) {
            lanFails.delete(ip);
            res.writeHead(302, { "Set-Cookie": `tle_lan=${cfg.code}; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000`, Location: "/" });
            res.end();
            return true;
          }
          lanFails.set(ip, { n: (f && Date.now() - f.t < 6e5 ? f.n : 0) + 1, t: Date.now() });
          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
          res.end(lanLoginPage("連線碼不正確"));
          return true;
        }
        const ok = (req.headers.cookie || "").split(/;\s*/).includes("tle_lan=" + cfg.code);
        if (!ok) {
          if (url.pathname.startsWith("/api/")) {
            sendJson(res, 401, { error: "需要連線碼" });
          } else {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
            res.end(lanLoginPage(""));
          }
          return true;
        }
        if (LAN_LOCAL_ONLY.test(url.pathname)) {
          sendJson(res, 403, { error: "這項功能只能在電腦上使用" });
          return true;
        }
        return false;
      }
      var isTailscaleIp = (a) => {
        const p2 = String(a).split(".").map(Number);
        return p2[0] === 100 && p2[1] >= 64 && p2[1] <= 127;
      };
      function tailscaleInstalled() {
        if (import_process.default.platform !== "win32") return null;
        return [import_process.default.env.ProgramFiles, import_process.default.env["ProgramFiles(x86)"], "C:\\Program Files"].filter(Boolean).some((d) => fs.existsSync(path.join(d, "Tailscale", "tailscale-ipn.exe")) || fs.existsSync(path.join(d, "Tailscale", "tailscale.exe")));
      }
      get("/api/lan", async (req, res) => {
        const c = lanConfig();
        const addrs = lanAddresses();
        const url = (a) => `http://${a}:${LAN_PORT}/`;
        const remote = addrs.filter(isTailscaleIp).map(url);
        sendJson(res, 200, { enabled: c.enabled, code: c.enabled ? c.code : null, port: LAN_PORT, urls: addrs.map(url), lan_urls: addrs.filter((a) => !isTailscaleIp(a)).map(url), remote_urls: remote, tailscale: { installed: tailscaleInstalled(), connected: remote.length > 0 }, listening: !!(lanServer && lanServer.listening) });
      });
      post("/api/lan", async (req, res) => {
        const b = JSON.parse(await readBody(req) || "{}");
        const cur = lanConfig();
        const next = { enabled: b.enabled === true, code: b.enabled === true ? cur.code && !b.newCode ? cur.code : String(require_crypto().randomInt(0, 1e6)).padStart(6, "0") : null };
        fs.mkdirSync(store.recordDir, { recursive: true });
        fs.writeFileSync(lanFile(), JSON.stringify(next));
        applyLan();
        sendJson(res, 200, { ok: true, enabled: next.enabled, code: next.code });
      });
      var lanServer = null;
      function applyLan() {
        const cfg = lanConfig();
        if (cfg.enabled && !lanServer) {
          lanServer = http2.createServer(handleRequest);
          lanServer.on("error", (e) => {
            console.error("[考必過] 手機連線埠啟動失敗：" + e.message);
            lanServer = null;
          });
          lanServer.listen(LAN_PORT, "0.0.0.0", () => console.log(`[考必過] 手機連線已開啟：埠 ${LAN_PORT}`));
        } else if (!cfg.enabled && lanServer) {
          try {
            lanServer.close();
            if (lanServer.closeAllConnections) lanServer.closeAllConnections();
          } catch (e) {
          }
          lanServer = null;
        }
      }
      var ERR_KEEP = 300;
      var errBudget = { min: 0, n: 0 };
      function logError(entry) {
        try {
          const m = Math.floor(Date.now() / 6e4);
          if (errBudget.min !== m) errBudget = { min: m, n: 0 };
          if (++errBudget.n > 30) return;
          const f = path.join(store.recordDir, "error_log.jsonl");
          if (!fs.existsSync(store.recordDir)) fs.mkdirSync(store.recordDir, { recursive: true });
          const clip = (x, n) => String(x == null ? "" : x).slice(0, n);
          const line = JSON.stringify({ t: (/* @__PURE__ */ new Date()).toISOString(), kind: clip(entry.kind, 20), msg: clip(entry.msg, 400), where: clip(entry.where, 200), stack: clip(entry.stack, 1500), view: clip(entry.view, 60) });
          fs.appendFileSync(f, line + "\n", "utf8");
          const st = fs.statSync(f);
          if (st.size > 600 * 1024) {
            const lines = fs.readFileSync(f, "utf8").trim().split("\n");
            fs.writeFileSync(f, lines.slice(-ERR_KEEP).join("\n") + "\n", "utf8");
          }
        } catch (e) {
        }
      }
      import_process.default.on("uncaughtExceptionMonitor", (e) => logError({ kind: "server", msg: e && e.message, stack: e && e.stack }));
      import_process.default.on("unhandledRejection", (e) => logError({ kind: "server-promise", msg: e && e.message, stack: e && e.stack }));
      var isLocal = (req) => {
        const a = String(req.socket && req.socket.remoteAddress || "");
        return a === "127.0.0.1" || a === "::1" || a === "::ffff:127.0.0.1";
      };
      post("/api/v2/log", async (req, res) => {
        if (!isLocal(req)) return sendJson(res, 403, { ok: false });
        let b = {};
        try {
          b = JSON.parse(await readBody(req, 16 * 1024) || "{}");
        } catch (e) {
          return sendJson(res, 400, { ok: false });
        }
        logError({ kind: "client", msg: b.msg, where: b.where, stack: b.stack, view: b.view });
        sendJson(res, 200, { ok: true });
      });
      get("/api/v2/log", async (req, res) => {
        if (!isLocal(req)) return sendJson(res, 403, { ok: false });
        const f = path.join(store.recordDir, "error_log.jsonl");
        const body = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
        const d = /* @__PURE__ */ new Date();
        const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent("錯誤紀錄-" + stamp + ".txt")}` });
        res.end("考必過 錯誤紀錄（" + (body ? body.trim().split("\n").length : 0) + " 筆，只含錯誤訊息，不含作答內容）\n" + (body || "目前沒有錯誤紀錄。\n"));
      });
      var member = require_member().create({ rootDir, recordDir: () => store.recordDir, license });
      member.register({ get, post, sendJson, readBody, isLocal });
      var handleRequest = async (req, res) => {
        const url = new URL(req.url, "http://127.0.0.1");
        try {
          if (await lanGate(req, res, url)) return;
          if (member.blocks(url.pathname)) return sendJson(res, 402, member.lockedBody());
          for (const r of routes) {
            if (r.method !== req.method) continue;
            const m = match(r.pattern, url.pathname);
            if (m) {
              return await r.handler(req, res, url, m);
            }
          }
          if (req.method === "GET") return serveStatic(req, res, url.pathname);
          sendJson(res, 404, { error: "找不到端點", path: url.pathname });
        } catch (e) {
          console.error("[server]", e);
          logError({ kind: "server", msg: e && e.message, where: req.method + " " + url.pathname, stack: e && e.stack });
          sendJson(res, 500, { error: e.message });
        }
      };
      var server = http2.createServer(handleRequest);
      function listenTry(port, cb) {
        server.once("error", (err) => {
          if (err.code === "EADDRINUSE" && !PORT_FIXED && port < PORT_BASE + 30) listenTry(port + 1, cb);
          else if (err.code === "EADDRINUSE" && PORT_FIXED) {
            console.error(`[server] 固定埠 ${port} 已被占用；請先關閉舊的考必過程式再啟動，避免 origin 改變造成進度遺失。`);
            import_process.default.exit(1);
          } else {
            console.error("[server] 啟動失敗：" + err.message);
            import_process.default.exit(1);
          }
        });
        server.listen(port, "127.0.0.1", () => {
          applyLan();
          cb(port);
          warmEstimates();
        });
      }
      async function main() {
        await store.initScheduler();
        const sch = store.schedulerStatus();
        console.log(`[考必過] 排程引擎：${sch.engine}${sch.note ? "（" + sch.note + "）" : ""}`);
        listenTry(PORT_BASE, (port) => {
          const url = `http://127.0.0.1:${port}/`;
          console.log(`[考必過] 本機服務已就緒：${url}（內容來源：${contentSource}）`);
          if (!import_process.default.env.TLE_NO_BROWSER) {
            execFile("cmd.exe", ["/c", "start", "", url], { windowsHide: true }, () => {
            });
          }
        });
      }
      main().catch((e) => {
        console.error("[server] 啟動失敗：" + e.message);
        import_process.default.exit(1);
      });
    }
  });

  // src/worker.js
  init_inject();
  var { Buffer: Buffer3 } = require_buffer();
  var vfs = require_fs();
  var http = require_http();
  var idb = require_idb();
  var ROOT = "/kbg";
  var REC = ROOT + "/紀錄/";
  for (const k of ["log", "info", "warn", "error"]) {
    const orig = console[k].bind(console);
    console[k] = (...a) => {
      orig(...a);
      try {
        self.postMessage({ type: "log", level: k === "info" ? "log" : k, text: a.map((x) => x && x.stack ? x.stack : typeof x === "object" ? safeJson(x) : String(x)).join(" ").slice(0, 2e3) });
      } catch (e) {
      }
    };
  }
  function safeJson(x) {
    try {
      return JSON.stringify(x);
    } catch (e) {
      return String(x);
    }
  }
  self.addEventListener("error", (e) => console.error("[worker] " + e.message + " @" + e.filename + ":" + e.lineno));
  self.addEventListener("unhandledrejection", (e) => {
    (import_process.default._listeners.unhandledRejection || []).forEach((f) => {
      try {
        f(e.reason);
      } catch (x) {
      }
    });
    console.error("[worker] 未處理的錯誤：", e.reason);
  });
  var dirty = /* @__PURE__ */ new Map();
  var flushing = Promise.resolve();
  var flushTimer = null;
  vfs._setOnWrite((op, p2, v) => {
    if (!p2.startsWith(REC)) return;
    if (/\.tmp$/i.test(p2)) {
      dirty.delete(p2);
      return;
    }
    dirty.set(p2, op === "delete" ? null : v);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => flush(), 400);
  });
  function flush() {
    if (!dirty.size) return flushing;
    const items = [...dirty];
    dirty.clear();
    flushing = flushing.then(() => idb.batch("records", items)).catch((e) => {
      console.error("[worker] 存紀錄失敗", e);
      for (const [k, v] of items) if (!dirty.has(k)) dirty.set(k, v);
    });
    return flushing;
  }
  var { gunzipSync } = require_browser();
  async function deriveKey(passphrase, saltB64, iter) {
    const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, base, 256));
  }
  async function openPack(buf, rawKey) {
    const u8 = new Uint8Array(buf);
    if (String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== "KBG1") throw new Error("題庫檔格式不對");
    const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["decrypt"]);
    let plain;
    try {
      plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u8.slice(4, 16) }, key, u8.slice(16)));
    } catch (e) {
      const x = new Error("金鑰不對");
      x.badKey = true;
      throw x;
    }
    const obj = JSON.parse(new TextDecoder().decode(gunzipSync(plain)));
    if (!obj || !obj.files) throw new Error("題庫檔內容不對");
    return obj;
  }
  var handler = null;
  var build = null;
  var started = false;
  async function boot(pack) {
    if (started) throw new Error("伺服器已經啟動過");
    started = true;
    const t0 = performance.now();
    for (const rel of pack.stubs || []) vfs._put(ROOT + "/" + rel, "");
    for (const [rel, text] of Object.entries(pack.files)) vfs._put(ROOT + "/" + rel, text);
    for (const [k, v] of await idb.entries("records")) if (typeof k === "string" && k.startsWith(REC)) vfs._put(k, v);
    const listening = new Promise((ok) => http._onListen((s2) => ok(s2)));
    require_server();
    const s = await Promise.race([listening, new Promise((_, no) => setTimeout(() => no(new Error("伺服器 20 秒內沒有就緒")), 2e4))]);
    handler = s.handler;
    return { boot_ms: Math.round(performance.now() - t0), files: Object.keys(pack.files).length, pack: pack.hash };
  }
  var readyOk;
  var readyNo;
  var ready = new Promise((a, b) => {
    readyOk = a;
    readyNo = b;
  });
  ready.catch(() => {
  });
  async function bootAndReport(pack) {
    try {
      const info = await boot(pack);
      readyOk();
      self.postMessage({ type: "booted", info });
    } catch (err) {
      readyNo(err);
      self.postMessage({ type: "boot-error", error: String(err && err.stack || err) });
    }
  }
  async function onStart(m) {
    build = m.build;
    globalThis.__KBG_BASE__ = m.base;
    const key = await idb.get("meta", "key");
    if (!key) return self.postMessage({ type: "need-key" });
    const pack = await idb.get("pack", "current");
    if (!pack || pack.hash !== build.pack.hash) return self.postMessage({ type: "need-pack" });
    return bootAndReport(pack);
  }
  async function onPack(m) {
    if (m.buf) {
      try {
        const key = await idb.get("meta", "key");
        const pack = await openPack(m.buf, key);
        pack.hash = build.pack.hash;
        await idb.put("pack", "current", pack);
        return bootAndReport(pack);
      } catch (err) {
        if (err.badKey) {
          await idb.del("meta", "key");
          return self.postMessage({ type: "need-key", reason: "changed" });
        }
        console.error("[worker] 新題庫解不開，先用舊的", err);
      }
    }
    const old = await idb.get("pack", "current");
    if (!old) return self.postMessage({ type: "boot-error", error: "第一次使用需要網路下載題庫，請連上網路後重新打開。" });
    return bootAndReport(old);
  }
  async function onUnlock(m) {
    let pack;
    try {
      const key = await deriveKey(m.passphrase, build.pack.salt, build.pack.iter);
      pack = await openPack(m.buf, key);
      pack.hash = build.pack.hash;
      await idb.put("meta", "key", key);
      await idb.put("pack", "current", pack);
    } catch (err) {
      if (err.badKey) return self.postMessage({ type: "bad-key" });
      return self.postMessage({ type: "boot-error", error: String(err && err.message || err) });
    }
    return bootAndReport(pack);
  }
  function call(method, url, headers, body) {
    return new Promise((resolve) => {
      const ev = {};
      let fed = false;
      const feed = () => {
        if (fed) return;
        fed = true;
        queueMicrotask(() => {
          if (body && body.byteLength) (ev.data || []).forEach((f) => f(Buffer3.from(body)));
          (ev.end || []).forEach((f) => f());
        });
      };
      const req = {
        method,
        url,
        headers: headers || {},
        httpVersion: "1.1",
        socket: { remoteAddress: "127.0.0.1" },
        connection: { remoteAddress: "127.0.0.1" },
        on(e, fn) {
          (ev[e] = ev[e] || []).push(fn);
          if (e === "end") feed();
          return req;
        },
        once(e, fn) {
          return req.on(e, fn);
        },
        destroy() {
        },
        pause() {
        },
        resume() {
        },
        setEncoding() {
        }
      };
      const chunks = [];
      let finished = false;
      const res = {
        statusCode: 200,
        _h: {},
        headersSent: false,
        writableEnded: false,
        writeHead(code, a, b) {
          res.statusCode = code;
          const h = typeof a === "object" && a || b || {};
          for (const k in h) res._h[k.toLowerCase()] = String(h[k]);
          res.headersSent = true;
          return res;
        },
        setHeader(k, v) {
          res._h[k.toLowerCase()] = String(v);
          return res;
        },
        getHeader(k) {
          return res._h[k.toLowerCase()];
        },
        removeHeader(k) {
          delete res._h[k.toLowerCase()];
        },
        write(c) {
          if (c != null) chunks.push(Buffer3.from(c));
          return true;
        },
        end(c) {
          if (finished) return res;
          finished = true;
          res.writableEnded = true;
          if (c != null && typeof c !== "function") res.write(c);
          const buf = Buffer3.concat(chunks);
          flush().then(() => resolve({ status: res.statusCode, headers: res._h, body: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length) }));
          return res;
        },
        on() {
          return res;
        },
        once() {
          return res;
        },
        emit() {
          return false;
        },
        flushHeaders() {
        }
      };
      Promise.resolve().then(() => handler(req, res)).catch((e) => {
        if (!finished) {
          finished = true;
          const b = Buffer3.from(JSON.stringify({ error: String(e && e.message || e) }));
          resolve({ status: 500, headers: { "content-type": "application/json; charset=utf-8" }, body: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) });
        }
      });
    });
  }
  self.onmessage = async (e) => {
    const m = e.data || {};
    try {
      if (m.type === "start") return await onStart(m);
      if (m.type === "pack") return await onPack(m);
      if (m.type === "unlock") return await onUnlock(m);
      if (m.type === "flush") {
        await flush();
        return self.postMessage({ type: "flushed", id: m.id });
      }
      if (m.type === "req") {
        try {
          await ready;
        } catch (err) {
          const b = Buffer3.from(JSON.stringify({ error: "伺服器沒有啟動：" + err.message }));
          return self.postMessage({ type: "res", id: m.id, status: 503, headers: { "content-type": "application/json; charset=utf-8" }, body: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) });
        }
        const out = await call(m.method, m.url, m.headers, m.body);
        return self.postMessage({ type: "res", id: m.id, ...out }, [out.body]);
      }
    } catch (err) {
      console.error("[worker] 處理訊息失敗", m.type, err);
      if (m.type !== "req") self.postMessage({ type: "boot-error", error: String(err && err.message || err) });
    }
  };
})();
