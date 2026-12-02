const WEB_DEFAULT_API = "http://localhost:3000/api/v1";
const WEB_HOST = "";
const WEB_PLAUSIBLE_HOST = "";
const _env = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  WEB_DEFAULT_API,
  WEB_HOST,
  WEB_PLAUSIBLE_HOST
}, Symbol.toStringTag, { value: "Module" }));
const getEnv = (_key) => {
  const env = _env;
  const key = `WEB_${_key}`;
  if (key in env) {
    return env[key];
  }
};
const getEnvBool = (key) => {
  const value = getEnv(key);
  return Boolean(value && ["1", "true"].includes(value.toLowerCase()));
};
const variables = {
  HOST: getEnv("HOST") || "w8n.pw",
  ENABLE_WEBCODECS: getEnvBool("ENABLE_WEBCODECS"),
  COMPANY_NAME: getEnv("COMPANY_NAME") || "Phireox Technologies Pvt Ltd",
  COMPANY_EMAIL: getEnv("COMPANY_EMAIL") || "support@w8n.pw",
  COMPANY_ADDRESS: getEnv("COMPANY_ADDRESS") || "Registered office on file with Phireox Technologies Pvt Ltd",
  COMPANY_GRIEVANCE: getEnv("COMPANY_GRIEVANCE") || "grievance@w8n.pw"
};
export {
  variables as v
};
