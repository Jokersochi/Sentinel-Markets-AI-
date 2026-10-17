## 2026-10-17 - Prevent API Key Leakage in Logcat
**Vulnerability:** HttpLoggingInterceptor was unconditionally set to `Level.BODY`, which logs all HTTP request and response payloads, potentially exposing sensitive data like API keys in Logcat.
**Learning:** Hardcoded logging configurations in production environments pose a severe risk of information disclosure, especially for network interceptors capturing full body contents.
**Prevention:** Always conditionally configure `HttpLoggingInterceptor` to use `Level.BODY` only in debug environments (e.g., checking `BuildConfig.DEBUG`) and fallback to `Level.NONE` or `Level.BASIC` for production builds to avoid exposing sensitive network traffic.
