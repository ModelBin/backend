// This will read the config

export function parseEnvVarsInConfig<T>(config: T): T {
    // Recursively find all strings / literals in config
    function rewriteStringsRecursive<T>(obj: T | any): T {
        for (const entry of Object.keys(obj)) {
        if (typeof obj[entry] === "string") {
            // Found literal
            const literal = obj[entry];
            if (literal.startsWith("${") && literal.endsWith("}")) {
            // Replace with env var
            const VAR_NAME = literal.substring(2, literal.length - 1);
            obj[entry] = process.env[VAR_NAME];
            }
            // if not ${} syntax, leave untouched
        } else if (obj[entry] instanceof Object) {
            // Array or object, call this function again
            obj[entry] = rewriteStringsRecursive<any>(obj[entry]);
        }
        // else: leave untouched
        }
        return obj;
    }

    // Return config
    return rewriteStringsRecursive(config);
}

import config_raw from "../config.yml";
const config = parseEnvVarsInConfig(config_raw);

export default config;
