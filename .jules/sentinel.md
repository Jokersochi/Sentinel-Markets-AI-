## 2024-11-08 - Fix sensitive data leakage in OkHttp logs
**Vulnerability:** OkHttp `HttpLoggingInterceptor` was unconditionally set to `Level.BODY`, exposing full request/response bodies in logs.
**Learning:** This could leak sensitive data like API keys (e.g., `BuildConfig.GEMINI_API_KEY`) to any application with logcat access or in production environments if logs are collected.
**Prevention:** Always conditionally configure `HttpLoggingInterceptor` to use `Level.BODY` only in `BuildConfig.DEBUG` environments and `Level.NONE` in production to prevent sensitive data leakage.
