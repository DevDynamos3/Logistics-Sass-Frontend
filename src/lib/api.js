import Cookies from "js-cookie";

export const DEFAULT_BASE_URL = "http://fleet-api.runasp.net";
export const API_ORIGIN = (process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/api\/?$/, "").replace(/\/$/, "");
export const API_BASE_URL = `${API_ORIGIN}/api`;

export const SESSION_COOKIE = "fleetra_session";
export const ACCESS_TOKEN_COOKIE = "fleetra_access_token";
export const REFRESH_TOKEN_COOKIE = "fleetra_refresh_token";

export class ApiProblemError extends Error {
    constructor(problem, response) {
        const validation = flattenValidationErrors(problem?.errors);
        super(validation.length ? validation.join(" | ") : problem?.detail || problem?.title || problem?.message || response?.statusText || "Request failed");
        this.name = "ApiProblemError";
        this.problem = problem;
        this.status = problem?.status || response?.status;
        this.response = response;
    }
}

const flattenValidationErrors = (errors) => {
    if (!errors || typeof errors !== "object") return [];
    return Object.entries(errors).flatMap(([field, messages]) =>
        (Array.isArray(messages) ? messages : [messages]).filter(Boolean).map((message) => `${field}: ${message}`),
    );
};

const parseBody = async (response) => {
    if (response.status === 204) return null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) return response.json();
    const text = await response.text();
    return text ? { title: text, message: text } : null;
};

const getStoredSession = () => {
    try {
        return JSON.parse(Cookies.get(SESSION_COOKIE) || "null");
    } catch {
        return null;
    }
};

const storeTokenPair = (tokens) => {
    if (!tokens?.accessToken) return null;
    const previous = getStoredSession() || {};
    const session = {
        ...previous,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        accessTokenExpiresAtUtc: tokens.accessTokenExpiresAtUtc,
        refreshTokenExpiresAtUtc: tokens.refreshTokenExpiresAtUtc,
    };
    Cookies.set(SESSION_COOKIE, JSON.stringify(session), { expires: 7 });
    Cookies.set(ACCESS_TOKEN_COOKIE, tokens.accessToken, { expires: 7 });
    if (tokens.refreshToken) Cookies.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken, { expires: 14 });
    return session;
};

let refreshPromise = null;

const refreshAccessToken = async () => {
    if (refreshPromise) return refreshPromise;
    const refreshToken = Cookies.get(REFRESH_TOKEN_COOKIE) || getStoredSession()?.refreshToken;
    if (!refreshToken) return null;

    refreshPromise = fetch(`${API_BASE_URL}/account/refresh-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
    })
        .then(async (response) => {
            const body = await parseBody(response);
            if (!response.ok) throw new ApiProblemError(body, response);
            return storeTokenPair(body);
        })
        .finally(() => {
            refreshPromise = null;
        });

    return refreshPromise;
};

const request = async (endpoint, options = {}) => {
    const { token, headers, retry = true, signal, ...rest } = options;
    const accessToken = token || Cookies.get(ACCESS_TOKEN_COOKIE) || getStoredSession()?.accessToken;
    const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;
    const fetchOnce = () => fetch(url, {
        ...rest,
        signal,
        headers: {
            "Content-Type": "application/json",
            ...(headers || {}),
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
    });

    let response;
    try {
        response = await fetchOnce();
    } catch (error) {
        if (rest.method === "GET" && retry && !signal?.aborted) {
            response = await fetchOnce();
        } else {
            throw error;
        }
    }

    const body = await parseBody(response);

    if (response.status === 401 && retry) {
        const refreshed = await refreshAccessToken().catch(() => null);
        if (refreshed?.accessToken) {
            return request(endpoint, { ...options, token: refreshed.accessToken, retry: false });
        }
        Cookies.remove(SESSION_COOKIE);
        Cookies.remove(ACCESS_TOKEN_COOKIE);
        Cookies.remove(REFRESH_TOKEN_COOKIE);
    }

    if (!response.ok) throw new ApiProblemError(body, response);
    return body;
};

const withQuery = (endpoint, params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") query.set(key, value);
    });
    const qs = query.toString();
    return qs ? `${endpoint}?${qs}` : endpoint;
};

export const api = {
    get: (endpoint, options = {}) => request(endpoint, { method: "GET", ...options }),
    post: (endpoint, data, options = {}) => request(endpoint, { method: "POST", body: data === undefined ? undefined : JSON.stringify(data), ...options }),
    put: (endpoint, data, options = {}) => request(endpoint, { method: "PUT", body: JSON.stringify(data), ...options }),
    delete: (endpoint, options = {}) => request(endpoint, { method: "DELETE", ...options }),
    withQuery,
    storeTokenPair,
};
