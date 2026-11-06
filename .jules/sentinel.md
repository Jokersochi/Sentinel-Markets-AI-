## 2024-05-24 - OkHttp Logging Interceptor Data Leakage
**Vulnerability:** HttpLoggingInterceptor was hardcoded to Level.BODY for all builds, exposing the Gemini API key and prompt contents in production Logcat.
**Learning:** Defaulting to verbose logging levels during development is common but easily forgotten when deploying to production, posing a serious risk of secret leakage.
**Prevention:** Always conditionally configure HttpLoggingInterceptor (e.g., using `BuildConfig.DEBUG`) to use `Level.BODY` only in debug environments and `Level.NONE` in production.
