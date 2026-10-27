## 2025-02-20 - Prevent API Key Leakage via OkHttp Logger
**Vulnerability:** The OkHttp `HttpLoggingInterceptor` was configured with `Level.BODY` for all environments, which exposes sensitive data (such as API keys and request bodies) in production logs (Logcat).
**Learning:** Hardcoding log levels without environmental checks causes security risks, particularly for network interceptors that log raw HTTP data.
**Prevention:** Always conditionally configure network loggers to use `Level.BODY` only in `BuildConfig.DEBUG` environments and `Level.NONE` in production to prevent sensitive data leakage.
