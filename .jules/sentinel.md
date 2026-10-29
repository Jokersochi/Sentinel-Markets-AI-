## 2025-02-14 - Fix exposed sensitive data in HTTP logs
**Vulnerability:** OkHttp `HttpLoggingInterceptor` was hardcoded to use `Level.BODY` in all environments, which exposes all request and response bodies (including sensitive data like Gemini API keys) to Logcat in production.
**Learning:** Developers often set network loggers to trace level during active development and forget to conditionally disable them for release builds, leading to unintentional data leakage.
**Prevention:** Always wrap `HttpLoggingInterceptor` level configuration in a `BuildConfig.DEBUG` check. Use `Level.BODY` for debugging only and `Level.NONE` (or at most `Level.BASIC`) for production.
