import { w as writable, g as get, d as derived } from "./index.js";
import { l as languages$1 } from "./i18n_languages.json.js";
var B$1 = Object.defineProperty, G$1 = Object.defineProperties;
var J$1 = Object.getOwnPropertyDescriptors;
var $$1 = Object.getOwnPropertySymbols;
var V$1 = Object.prototype.hasOwnProperty, E$1 = Object.prototype.propertyIsEnumerable;
var A$1 = (r, t3, e) => t3 in r ? B$1(r, t3, { enumerable: true, configurable: true, writable: true, value: e }) : r[t3] = e, l$1 = (r, t3) => {
  for (var e in t3 || (t3 = {})) V$1.call(t3, e) && A$1(r, e, t3[e]);
  if ($$1) for (var e of $$1(t3)) E$1.call(t3, e) && A$1(r, e, t3[e]);
  return r;
}, g$1 = (r, t3) => G$1(r, J$1(t3));
var L$1 = (r, t3) => {
  var e = {};
  for (var a in r) V$1.call(r, a) && t3.indexOf(a) < 0 && (e[a] = r[a]);
  if (r != null && $$1) for (var a of $$1(r)) t3.indexOf(a) < 0 && E$1.call(r, a) && (e[a] = r[a]);
  return e;
};
var S$1 = ["error", "warn", "debug"], O$1 = ({ logger: r = console, level: t3 = S$1[1], prefix: e = "[i18n]: " }) => {
  let a = S$1.includes(t3) ? S$1.indexOf(t3) : S$1.indexOf("warn");
  return S$1.reduce((n2, s2, i2) => g$1(l$1({}, n2), { [s2]: (o) => {
    if (!(a < i2) && typeof r[s2] == "function") return r[s2](`${e}${o}`);
  } }), {});
}, c$1 = O$1({}), W$1 = (r) => {
  c$1 = r;
};
var C$1 = (r, t3) => r != null && Object.prototype.hasOwnProperty.call(r, t3), h$1 = (r, t3) => C$1(r, t3) ? r[t3] : void 0, F$1 = (o) => {
  var f2 = o, { parser: r, key: t3, params: e, translations: a, locale: n2, fallbackLocale: s2 } = f2, i2 = L$1(f2, ["parser", "key", "params", "translations", "locale", "fallbackLocale"]);
  if (!t3) return c$1.warn(`No translation key provided ('${n2}' locale). Skipping translation...`), "";
  if (!n2) return c$1.warn(`No locale provided for '${t3}' key. Skipping translation...`), "";
  let T2 = h$1(a, n2), u2 = h$1(T2, t3);
  if (s2 && u2 === void 0) {
    c$1.debug(`No translation provided for '${t3}' key in locale '${n2}'. Trying fallback '${s2}'`);
    let x2 = h$1(a, s2);
    u2 = h$1(x2, t3);
  }
  if (u2 === void 0) {
    if (c$1.debug(`No translation provided for '${t3}' key in fallback '${s2}'.`), C$1(i2, "fallbackValue")) return i2.fallbackValue;
    c$1.warn(`No translation nor fallback found for '${t3}' .`);
  }
  return !r || typeof r.parse != "function" ? (c$1.debug(`No parser configured. Returning raw value for '${t3}' key.`), u2 === void 0 ? t3 : u2) : r.parse(u2, e, n2, t3);
}, b = (...r) => r.length ? r.filter((t3) => !!t3).map((t3) => {
  let e = `${t3}`.toLowerCase();
  try {
    let [a] = Intl.Collator.supportedLocalesOf(t3);
    if (!a) throw new Error();
    e = a;
  } catch (a) {
    c$1.warn(`'${t3}' locale is non-standard.`);
  }
  return e;
}) : [], R$1 = (r, t3, e) => {
  if (t3 && Array.isArray(r)) return r.map((a) => R$1(a, t3));
  if (r && typeof r == "object") {
    let a = Object.keys(r).reduce((n2, s2) => {
      let i2 = r[s2], o = e ? `${e}.${s2}` : `${s2}`;
      return i2 && typeof i2 == "object" && !(t3 && Array.isArray(i2)) ? l$1(l$1({}, n2), R$1(i2, t3, o)) : g$1(l$1({}, n2), { [o]: R$1(i2, t3) });
    }, {});
    return Object.keys(a).length ? a : null;
  }
  return r;
}, M$1 = (r) => r.reduce((t3, { key: e, data: a, locale: n2 }) => {
  if (!a) return t3;
  let [s2] = b(n2), i2 = g$1(l$1({}, t3[s2] || {}), { [e]: a });
  return g$1(l$1({}, t3), { [s2]: i2 });
}, {}), D$2 = async (r) => {
  let t3 = await Promise.all(r.map(async (n2) => {
    var s2 = n2, { loader: e } = s2, a = L$1(s2, ["loader"]);
    let i2;
    try {
      i2 = await e();
    } catch (o) {
      c$1.error(`Failed to load translation. Verify your '${a.locale}' > '${a.key}' Loader.`), c$1.error(o);
    }
    return g$1(l$1({ loader: e }, a), { data: i2 });
  }));
  return M$1(t3);
}, I = (r) => (t3) => {
  try {
    if (typeof t3 == "string") return t3 === r;
    if (typeof t3 == "object") return t3.test(r);
  } catch (e) {
    c$1.error("Invalid route config!");
  }
  return false;
}, K = (r, t3) => {
  let e = true;
  try {
    e = Object.keys(r).filter((a) => r[a] !== void 0).every((a) => r[a] === t3[a]);
  } catch (a) {
  }
  return e;
};
var H$1 = 1e3 * 60 * 60 * 24, N$1 = class N {
  constructor(t3) {
    this.cachedAt = 0;
    this.loadedKeys = {};
    this.currentRoute = writable();
    this.config = writable();
    this.isLoading = writable(false);
    this.promises = /* @__PURE__ */ new Set();
    this.loading = { subscribe: this.isLoading.subscribe, toPromise: (t4, e) => {
      let { fallbackLocale: a } = get(this.config), n2 = Array.from(this.promises).filter((s2) => {
        let i2 = K({ locale: b(t4)[0], route: e }, s2);
        return a && (i2 = i2 || K({ locale: b(a)[0], route: e }, s2)), i2;
      }).map(({ promise: s2 }) => s2);
      return Promise.all(n2);
    }, get: () => get(this.isLoading) };
    this.privateRawTranslations = writable({});
    this.rawTranslations = { subscribe: this.privateRawTranslations.subscribe, get: () => get(this.rawTranslations) };
    this.privateTranslations = writable({});
    this.translations = { subscribe: this.privateTranslations.subscribe, get: () => get(this.translations) };
    this.locales = g$1(l$1({}, derived([this.config, this.privateTranslations], ([t4, e]) => {
      if (!t4) return [];
      let { loaders: a = [] } = t4, n2 = a.map(({ locale: i2 }) => i2), s2 = Object.keys(e).map((i2) => i2);
      return Array.from(/* @__PURE__ */ new Set([...b(...n2), ...b(...s2)]));
    }, [])), { get: () => get(this.locales) });
    this.internalLocale = writable();
    this.loaderTrigger = derived([this.internalLocale, this.currentRoute], ([t4, e], a) => {
      var n2, s2;
      t4 !== void 0 && e !== void 0 && !(t4 === ((n2 = get(this.loaderTrigger)) == null ? void 0 : n2[0]) && e === ((s2 = get(this.loaderTrigger)) == null ? void 0 : s2[1])) && (c$1.debug("Triggering translation load..."), a([t4, e]));
    }, []);
    this.localeHelper = writable();
    this.locale = { subscribe: this.localeHelper.subscribe, forceSet: this.localeHelper.set, set: this.internalLocale.set, update: this.internalLocale.update, get: () => get(this.locale) };
    this.initialized = derived([this.locale, this.currentRoute, this.privateTranslations], ([t4, e, a], n2) => {
      get(this.initialized) || n2(t4 !== void 0 && e !== void 0 && !!Object.keys(a).length);
    });
    this.translation = derived([this.privateTranslations, this.locale, this.isLoading], ([t4, e, a], n2) => {
      let s2 = h$1(t4, e);
      s2 && Object.keys(s2).length && !a && n2(s2);
    }, {});
    this.t = g$1(l$1({}, derived([this.config, this.translation], (n2) => {
      var [s2 = {}] = n2, i2 = s2, { parser: t4, fallbackLocale: e } = i2, a = L$1(i2, ["parser", "fallbackLocale"]);
      return (o, ...f2) => F$1(l$1({ parser: t4, key: o, params: f2, translations: this.translations.get(), locale: this.locale.get(), fallbackLocale: e }, C$1(a, "fallbackValue") ? { fallbackValue: a.fallbackValue } : {}));
    })), { get: (t4, ...e) => get(this.t)(t4, ...e) });
    this.l = g$1(l$1({}, derived([this.config, this.translations], (s2) => {
      var [i2 = {}, ...o] = s2, f2 = i2, { parser: t4, fallbackLocale: e } = f2, a = L$1(f2, ["parser", "fallbackLocale"]), [n2] = o;
      return (T2, u2, ...x2) => F$1(l$1({ parser: t4, key: u2, params: x2, translations: n2, locale: T2, fallbackLocale: e }, C$1(a, "fallbackValue") ? { fallbackValue: a.fallbackValue } : {}));
    })), { get: (t4, e, ...a) => get(this.l)(t4, e, ...a) });
    this.getLocale = (t4) => {
      let { fallbackLocale: e } = get(this.config) || {}, a = t4 || e;
      if (!a) return;
      let n2 = this.locales.get();
      return n2.find((i2) => b(a).includes(i2)) || n2.find((i2) => b(e).includes(i2));
    };
    this.setLocale = (t4) => {
      if (t4 && t4 !== get(this.internalLocale)) return c$1.debug(`Setting '${t4}' locale.`), this.internalLocale.set(t4), this.loading.toPromise(t4, get(this.currentRoute));
    };
    this.setRoute = (t4) => {
      if (t4 !== get(this.currentRoute)) {
        c$1.debug(`Setting '${t4}' route.`), this.currentRoute.set(t4);
        let e = get(this.internalLocale);
        return this.loading.toPromise(e, t4);
      }
    };
    this.loadConfig = async (t4) => {
      await this.configLoader(t4);
    };
    this.getTranslationProps = async (t4 = this.locale.get(), e = get(this.currentRoute)) => {
      let a = get(this.config);
      if (!a || !t4) return [];
      let n2 = this.translations.get(), { loaders: s2, fallbackLocale: i2 = "", cache: o = H$1 } = a || {}, f2 = Number.isNaN(+o) ? H$1 : +o;
      this.cachedAt ? Date.now() > f2 + this.cachedAt && (c$1.debug("Refreshing cache."), this.loadedKeys = {}, this.cachedAt = 0) : (c$1.debug("Setting cache timestamp."), this.cachedAt = Date.now());
      let [T2, u2] = b(t4, i2), x2 = h$1(n2, T2), q = h$1(n2, u2), z2 = (s2 || []).map((j2) => {
        var y = j2, { locale: p2 } = y, P2 = L$1(y, ["locale"]);
        return g$1(l$1({}, P2), { locale: b(p2)[0] });
      }).filter(({ routes: p2 }) => !p2 || (p2 || []).some(I(e))).filter(({ key: p2, locale: P2 }) => P2 === T2 && (!x2 || !(h$1(this.loadedKeys, T2) || []).includes(p2)) || i2 && P2 === u2 && (!q || !(h$1(this.loadedKeys, u2) || []).includes(p2)));
      if (z2.length) {
        this.isLoading.set(true), c$1.debug("Fetching translations...");
        let p2;
        try {
          p2 = await D$2(z2);
        } finally {
          this.isLoading.set(false);
        }
        let P2 = Object.keys(p2).reduce((y, v2) => g$1(l$1({}, y), { [v2]: Object.keys(p2[v2]) }), {}), j2 = z2.filter(({ key: y, locale: v2 }) => (h$1(P2, v2) || []).some((k) => `${k}`.startsWith(y))).reduce((y, { key: v2, locale: k }) => g$1(l$1({}, y), { [k]: [...y[k] || [], v2] }), {});
        return [p2, j2];
      }
      return [];
    };
    this.addTranslations = (t4, e) => {
      if (!t4) return;
      let a = get(this.config), { preprocess: n2 } = a || {};
      c$1.debug("Adding translations...");
      let s2 = Object.keys(t4 || {});
      this.privateRawTranslations.update((i2) => s2.reduce((o, f2) => g$1(l$1({}, o), { [f2]: l$1(l$1({}, o[f2] || {}), t4[f2]) }), i2)), this.privateTranslations.update((i2) => s2.reduce((o, f2) => {
        let T2 = true, u2 = t4[f2];
        return typeof n2 == "function" && (u2 = n2(u2)), (typeof n2 == "function" || n2 === "none") && (T2 = false), g$1(l$1({}, o), { [f2]: l$1(l$1({}, o[f2] || {}), T2 ? R$1(u2, n2 === "preserveArrays") : u2) });
      }, i2)), s2.forEach((i2) => {
        let o = Object.keys(t4[i2]).map((f2) => `${f2}`.split(".")[0]);
        e && (o = h$1(e, i2)), this.loadedKeys[i2] = Array.from(/* @__PURE__ */ new Set([...h$1(this.loadedKeys, i2) || [], ...o || []]));
      });
    };
    this.loader = async ([t4, e]) => {
      let a = this.getLocale(t4) || void 0;
      c$1.debug(`Adding loader promise for '${a}' locale and '${e}' route.`);
      let n2 = (async () => {
        let s2 = await this.getTranslationProps(a, e);
        s2.length && this.addTranslations(...s2);
      })();
      this.promises.add({ locale: a, route: e, promise: n2 }), n2.then(() => {
        a && this.locale.get() !== a && this.locale.forceSet(a);
      });
    };
    this.loadTranslations = (t4, e = get(this.currentRoute) || "") => {
      let a = this.getLocale(t4);
      if (a) return this.setRoute(e), this.setLocale(a), this.loading.toPromise(a, e);
    };
    this.loaderTrigger.subscribe(this.loader), this.isLoading.subscribe(async (e) => {
      e && this.promises.size && (await this.loading.toPromise(), this.promises.clear(), c$1.debug("Loader promises have been purged."));
    }), t3 && this.loadConfig(t3);
  }
  async configLoader(t3) {
    if (!t3) return c$1.error("No config provided!");
    let o = t3, { initLocale: e, fallbackLocale: a, translations: n2, log: s2 } = o, i2 = L$1(o, ["initLocale", "fallbackLocale", "translations", "log"]);
    s2 && W$1(O$1(s2)), [e] = b(e), [a] = b(a), c$1.debug("Setting config."), this.config.set(l$1({ initLocale: e, fallbackLocale: a, translations: n2 }, i2)), n2 && this.addTranslations(n2), e && await this.loadTranslations(e);
  }
};
var R = Object.defineProperty, A = Object.defineProperties;
var E = Object.getOwnPropertyDescriptors;
var x = Object.getOwnPropertySymbols;
var C = Object.prototype.hasOwnProperty, O = Object.prototype.propertyIsEnumerable;
var p$1 = (t3, e, r) => e in t3 ? R(t3, e, { enumerable: true, configurable: true, writable: true, value: r }) : t3[e] = r, u$1 = (t3, e) => {
  for (var r in e || (e = {})) C.call(e, r) && p$1(t3, r, e[r]);
  if (x) for (var r of x(e)) O.call(e, r) && p$1(t3, r, e[r]);
  return t3;
}, T = (t3, e) => A(t3, E(e));
var c = (t3, e) => {
  var r = {};
  for (var i2 in t3) C.call(t3, i2) && e.indexOf(i2) < 0 && (r[i2] = t3[i2]);
  if (t3 != null && x) for (var i2 of x(t3)) e.indexOf(i2) < 0 && O.call(t3, i2) && (r[i2] = t3[i2]);
  return r;
};
var j = (t3, e) => {
  for (var r in e) R(t3, r, { get: e[r], enumerable: true });
};
var h = {};
j(h, { ago: () => Q, currency: () => W, date: () => G, eq: () => $, gt: () => L, gte: () => z, lt: () => V, lte: () => v, ne: () => S, number: () => B });
var g = (t3, e) => {
  let { modifierDefaults: r } = e || {}, { [t3]: i2 } = r || {};
  return i2 || {};
};
var $ = ({ value: t3, options: e = [], defaultValue: r = "" }) => (e.find(({ key: i2 }) => `${i2}`.toLowerCase() === `${t3}`.toLowerCase()) || {}).value || r, S = ({ value: t3, options: e = [], defaultValue: r = "" }) => (e.find(({ key: i2 }) => `${i2}`.toLowerCase() !== `${t3}`.toLowerCase()) || {}).value || r, V = ({ value: t3, options: e = [], defaultValue: r = "" }) => (e.sort((o, n2) => +o.key - +n2.key).find(({ key: o }) => +t3 < +o) || {}).value || r, L = ({ value: t3, options: e = [], defaultValue: r = "" }) => (e.sort((o, n2) => +n2.key - +o.key).find(({ key: o }) => +t3 > +o) || {}).value || r, v = ({ value: t3, options: e = [], defaultValue: r = "" }) => $({ value: t3, options: e, defaultValue: V({ value: t3, options: e, defaultValue: r }) }), z = ({ value: t3, options: e = [], defaultValue: r = "" }) => $({ value: t3, options: e, defaultValue: L({ value: t3, options: e, defaultValue: r }) }), B = ({ value: t3, props: e, defaultValue: r = "", locale: i2 = "", parserOptions: o }) => {
  if (!i2) return "";
  let s2 = g("number", o), { maximumFractionDigits: n2 } = s2, m2 = c(s2, ["maximumFractionDigits"]), d2 = (e == null ? void 0 : e.number) || {}, { maximumFractionDigits: f2 = n2 || 2 } = d2, a = c(d2, ["maximumFractionDigits"]);
  return new Intl.NumberFormat(i2, u$1(T(u$1({}, m2), { maximumFractionDigits: f2 }), a)).format(+t3 || +r);
}, G = ({ value: t3, props: e, defaultValue: r = "", locale: i2 = "", parserOptions: o }) => {
  if (!i2) return "";
  let n2 = c(g("date", o), []), m2 = c((e == null ? void 0 : e.date) || {}, []);
  return new Intl.DateTimeFormat(i2, u$1(u$1({}, n2), m2)).format(+t3 || +r);
}, D$1 = [{ key: "second", multiplier: 1e3 }, { key: "minute", multiplier: 60 }, { key: "hour", multiplier: 60 }, { key: "day", multiplier: 24 }, { key: "week", multiplier: 7 }, { key: "month", multiplier: 13 / 3 }, { key: "year", multiplier: 12 }], N2 = (t3 = "", e = "") => new RegExp(`^${t3}s?$`).test(e), H = (t3) => D$1.indexOf(D$1.find(({ key: e }) => N2(e, t3))), J = (t3, e) => D$1.reduce(([r, i2], { key: o, multiplier: n2 }, m2) => {
  if (N2(i2, e)) return [r, i2];
  if (!i2 || m2 === H(i2) + 1) {
    let f2 = Math.round(r / n2);
    if (!i2 || Math.abs(f2) >= 1 || e !== "auto") return [f2, o];
  }
  return [r, i2];
}, [t3, ""]), Q = ({ value: t3, defaultValue: e = "", locale: r = "", props: i2, parserOptions: o }) => {
  if (!r) return "";
  let k = g("ago", o), { format: n2, numeric: m2 } = k, f2 = c(k, ["format", "numeric"]), y = (i2 == null ? void 0 : i2.ago) || {}, { format: a = n2 || "auto", numeric: s2 = m2 || "auto" } = y, d2 = c(y, ["format", "numeric"]), M2 = +t3 || +e, l2 = J(M2, a);
  return new Intl.RelativeTimeFormat(r, u$1(T(u$1({}, f2), { numeric: s2 }), d2)).format(...l2);
}, W = ({ value: t3, defaultValue: e = "", locale: r = "", props: i2, parserOptions: o }) => {
  if (!r) return "";
  let M2 = g("currency", o), { ratio: n2, currency: m2 } = M2, f2 = c(M2, ["ratio", "currency"]), l2 = (i2 == null ? void 0 : i2.currency) || {}, { ratio: a = n2 || 1, currency: s2 = m2 } = l2, d2 = c(l2, ["ratio", "currency"]);
  return new Intl.NumberFormat(r, u$1(T(u$1({}, f2), { style: "currency", currency: s2 }), d2)).format(a * (t3 || e));
};
var X = (t3) => typeof t3 == "string" && /{{(?:(?!{{|}}).)+}}/.test(t3), F = (t3) => typeof t3 == "string" ? t3.replace(/\\(?=:|;|{|})/g, "") : t3, Y = ({ value: t3, props: e, payload: r, parserOptions: i2, locale: o }) => `${t3}`.replace(/{{\s*(?:(?!{{|}}).)+\s*}}/g, (n2) => {
  let m2 = F(`${n2.match(/(?!{|\s).+?(?!\\[:;]).(?=\s*(?:[:;]|}}$))/)}`), f2 = r == null ? void 0 : r[m2], [, a = ""] = n2.match(/.+?(?!\\;).;\s*default\s*:\s*([^\s:;].+?(?:\\[:;]|[^;}])*)(?=\s*(?:;|}}$))/i) || [];
  a = a || (r == null ? void 0 : r.default) || "";
  let [, s2 = ""] = n2.match(/{{\s*(?:[^;]|(?:\\;))+\s*(?:(?!\\:).[:])\s*(?!\s)((?:\\;|[^;])+?)(?=\s*(?:[;]|}}$))/i) || [];
  if (f2 === void 0 && s2 !== "ne") return a;
  let d2 = !!s2, { customModifiers: M2 } = i2 || {}, l2 = u$1(u$1({}, h), M2 || {});
  s2 = Object.keys(l2).includes(s2) ? s2 : "eq";
  let k = l2[s2], y = (n2.match(/[^\s:;{](?:[^;]|\\[;])+[^:;}]/gi) || []).reduce((b2, I2, q) => {
    if (q > 0) {
      let P2 = F(`${I2.match(/(?:(?:\\:)|[^:])+/)}`.trim()), w = `${I2.match(/(?:(?:\\:)|[^:])+$/)}`.trimStart();
      if (P2 && P2 !== "default" && w) return [...b2, { key: P2, value: w }];
    }
    return b2;
  }, []);
  return !d2 && !y.length ? f2 : k({ value: f2, options: y, props: e, defaultValue: a, locale: o, parserOptions: i2 });
}), U = ({ value: t3, props: e, payload: r, parserOptions: i2, locale: o }) => {
  if (X(t3)) {
    let n2 = Y({ value: t3, payload: r, props: e, parserOptions: i2, locale: o });
    return U({ value: n2, payload: r, props: e, parserOptions: i2, locale: o });
  } else return F(t3);
}, Z = (t3) => ({ parse: (e, [r, i2], o, n2) => (r != null && r.default && e === void 0 && (e = r.default), e === void 0 && (e = n2), U({ value: e, payload: r, props: i2, parserOptions: t3, locale: o })) }), rt = Z;
var n = Object.defineProperty, M = Object.defineProperties;
var u = Object.getOwnPropertyDescriptors;
var s = Object.getOwnPropertySymbols;
var f = Object.prototype.hasOwnProperty, P = Object.prototype.propertyIsEnumerable;
var i = (r, o, e) => o in r ? n(r, o, { enumerable: true, configurable: true, writable: true, value: e }) : r[o] = e, p = (r, o) => {
  for (var e in o || (o = {})) f.call(o, e) && i(r, e, o[e]);
  if (s) for (var e of s(o)) P.call(o, e) && i(r, e, o[e]);
  return r;
}, d = (r, o) => M(r, u(o));
var l = (r, o) => {
  var e = {};
  for (var a in r) f.call(r, a) && o.indexOf(a) < 0 && (e[a] = r[a]);
  if (r != null && s) for (var a of s(r)) o.indexOf(a) < 0 && P.call(r, a) && (e[a] = r[a]);
  return e;
};
var m = (e) => {
  var a = e, { parserOptions: r = {} } = a, o = l(a, ["parserOptions"]);
  return d(p({}, o), { parser: rt(r) });
}, t$1 = class t extends N$1 {
  constructor(e) {
    super(e && m(e));
    this.loadConfig = (e2) => super.configLoader(m(e2));
  }
}, D = t$1;
const locFiles = /* @__PURE__ */ Object.assign({ "/i18n/en/a11y/dialog.json": () => import("./i18n_en.js").then((n2) => n2.d), "/i18n/en/a11y/donate.json": () => import("./i18n_en.js").then((n2) => n2.a), "/i18n/en/a11y/general.json": () => import("./i18n_en.js").then((n2) => n2.g), "/i18n/en/a11y/queue.json": () => import("./i18n_en.js").then((n2) => n2.q), "/i18n/en/a11y/save.json": () => import("./i18n_en.js").then((n2) => n2.s), "/i18n/en/a11y/tabs.json": () => import("./i18n_en.js").then((n2) => n2.t), "/i18n/en/about.json": () => import("./i18n_en.js").then((n2) => n2.b), "/i18n/en/button.json": () => import("./i18n_en.js").then((n2) => n2.c), "/i18n/en/dialog.json": () => import("./i18n_en.js").then((n2) => n2.e), "/i18n/en/donate.json": () => import("./i18n_en.js").then((n2) => n2.f), "/i18n/en/error.json": () => import("./i18n_en.js").then((n2) => n2.h), "/i18n/en/error/api.json": () => import("./i18n_en.js").then((n2) => n2.i), "/i18n/en/error/queue.json": () => import("./i18n_en.js").then((n2) => n2.j), "/i18n/en/general.json": () => import("./i18n_en.js").then((n2) => n2.k), "/i18n/en/notification.json": () => import("./i18n_en.js").then((n2) => n2.n), "/i18n/en/queue.json": () => import("./i18n_en.js").then((n2) => n2.l), "/i18n/en/receiver.json": () => import("./i18n_en.js").then((n2) => n2.r), "/i18n/en/remux.json": () => import("./i18n_en.js").then((n2) => n2.m), "/i18n/en/save.json": () => import("./i18n_en.js").then((n2) => n2.o), "/i18n/en/settings.json": () => import("./i18n_en.js").then((n2) => n2.p), "/i18n/en/tabs.json": () => import("./i18n_en.js").then((n2) => n2.u), "/i18n/en/updates.json": () => import("./i18n_en.js").then((n2) => n2.v), "/i18n/ru/a11y/dialog.json": () => import("./i18n_ru.js").then((n2) => n2.d), "/i18n/ru/a11y/donate.json": () => import("./i18n_ru.js").then((n2) => n2.a), "/i18n/ru/a11y/general.json": () => import("./i18n_ru.js").then((n2) => n2.g), "/i18n/ru/a11y/queue.json": () => import("./i18n_ru.js").then((n2) => n2.q), "/i18n/ru/a11y/save.json": () => import("./i18n_ru.js").then((n2) => n2.s), "/i18n/ru/a11y/tabs.json": () => import("./i18n_ru.js").then((n2) => n2.t), "/i18n/ru/about.json": () => import("./i18n_ru.js").then((n2) => n2.b), "/i18n/ru/button.json": () => import("./i18n_ru.js").then((n2) => n2.c), "/i18n/ru/dialog.json": () => import("./i18n_ru.js").then((n2) => n2.e), "/i18n/ru/donate.json": () => import("./i18n_ru.js").then((n2) => n2.f), "/i18n/ru/error.json": () => import("./i18n_ru.js").then((n2) => n2.h), "/i18n/ru/error/api.json": () => import("./i18n_ru.js").then((n2) => n2.i), "/i18n/ru/error/queue.json": () => import("./i18n_ru.js").then((n2) => n2.j), "/i18n/ru/general.json": () => import("./i18n_ru.js").then((n2) => n2.k), "/i18n/ru/notification.json": () => import("./i18n_ru.js").then((n2) => n2.n), "/i18n/ru/queue.json": () => import("./i18n_ru.js").then((n2) => n2.l), "/i18n/ru/receiver.json": () => import("./i18n_ru.js").then((n2) => n2.r), "/i18n/ru/remux.json": () => import("./i18n_ru.js").then((n2) => n2.m), "/i18n/ru/save.json": () => import("./i18n_ru.js").then((n2) => n2.o), "/i18n/ru/settings.json": () => import("./i18n_ru.js").then((n2) => n2.p), "/i18n/ru/tabs.json": () => import("./i18n_ru.js").then((n2) => n2.u), "/i18n/ru/updates.json": () => import("./i18n_ru.js").then((n2) => n2.v) });
const parsedLocfiles = {};
for (const [path, loader] of Object.entries(locFiles)) {
  const [, , lang, ...keyComponents] = path.split("/");
  const key = keyComponents.map((k) => k.replace(".json", "")).join(".");
  parsedLocfiles[lang] = {
    ...parsedLocfiles[lang],
    [key]: loader
  };
}
const defaultLocale = "en";
const languages = languages$1;
const config = {
  fallbackLocale: defaultLocale,
  translations: Object.keys(parsedLocfiles).reduce((obj, lang) => {
    languages[lang] ??= `${lang} (missing name)`;
    return {
      ...obj,
      [lang]: { languages }
    };
  }, {}),
  loaders: Object.entries(parsedLocfiles).map(([lang, keys]) => {
    return Object.entries(keys).map(([key, importer]) => {
      return {
        locale: lang,
        key,
        loader: () => importer().then(
          (l2) => l2.default
        )
      };
    });
  }).flat()
};
const {
  t: t2,
  loading,
  locales,
  locale: INTERNAL_locale,
  translations,
  loadTranslations,
  addTranslations,
  setLocale,
  setRoute
} = new D(config);
export {
  INTERNAL_locale as I,
  locales as a,
  defaultLocale as d,
  loadTranslations as l,
  t2 as t
};
//# sourceMappingURL=translations.js.map
