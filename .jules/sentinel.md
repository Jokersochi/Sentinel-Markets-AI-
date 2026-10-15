## 2024-06-25 - Prevent API Key Leakage via OkHttp Network Logging
**Vulnerability:** The OkHttp `HttpLoggingInterceptor` was hardcoded to `Level.BODY` in all environments, meaning the raw Gemini API key and prompt payloads were being leaked to Logcat in production builds.
**Learning:** Hardcoding network loggers to trace/body levels exposes applications to significant data leakage risks. Interceptors should always be environment-aware.
**Prevention:** Always conditionally configure `HttpLoggingInterceptor` using `BuildConfig.DEBUG` to ensure it only activates in development environments, and set to `Level.NONE` in production.
