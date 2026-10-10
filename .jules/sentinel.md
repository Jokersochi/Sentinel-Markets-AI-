## 2024-05-30 - Fix network log leakage

**Vulnerability:** The OkHttp `HttpLoggingInterceptor` was hardcoded to `Level.BODY` in `GeminiService.kt`, which would log all request and response payloads, including sensitive information like API keys, to Logcat in production environments.
**Learning:** Hardcoding logging levels in network interceptors can inadvertently leak sensitive data in production. Network traffic logging must be disabled or severely restricted in non-debug builds.
**Prevention:** Always conditionally configure network loggers (e.g., using `BuildConfig.DEBUG` in Android) to use `Level.BODY` only in development and `Level.NONE` or a less verbose level in production.
