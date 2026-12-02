// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import * as _env from "$env/static/public";

const getEnv = (_key: string) => {
    const env = _env as Record<string, string | undefined>;
    const key = `WEB_${_key}`;

    if (key in env) {
        return env[key];
    }
};

const getEnvBool = (key: string) => {
    const value = getEnv(key);
    return Boolean(value && ['1', 'true'].includes(value.toLowerCase()));
};

const variables = {
    HOST: getEnv('HOST') || 'w8n.pw',
    PLAUSIBLE_HOST: '',
    PLAUSIBLE_ENABLED: false,
    DEFAULT_API: getEnv('DEFAULT_API') || '/api/v1',
    ENABLE_WEBCODECS: getEnvBool('ENABLE_WEBCODECS'),
    COMPANY_NAME: getEnv('COMPANY_NAME') || 'Phireox Technologies Pvt Ltd',
    COMPANY_EMAIL: getEnv('COMPANY_EMAIL') || 'support@w8n.pw',
    COMPANY_ADDRESS: getEnv('COMPANY_ADDRESS') || 'Registered office on file with Phireox Technologies Pvt Ltd',
    COMPANY_GRIEVANCE: getEnv('COMPANY_GRIEVANCE') || 'grievance@w8n.pw',
};

const officialApiURL = variables.DEFAULT_API;

export { officialApiURL };
export default variables;
