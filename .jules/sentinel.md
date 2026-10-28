## 2024-05-15 - [Exposed Network Logging]
**Vulnerability:** Found `HttpLoggingInterceptor` statically set to `Level.BODY`, exposing all HTTP traffic, including sensitive headers like API keys and raw payload data, in production Logcat.
**Learning:** Hardcoded logging configurations are a direct path to information disclosure. The API keys passed to Gemini were visible in logs.
**Prevention:** Always conditionally configure `HttpLoggingInterceptor` (e.g., `if (BuildConfig.DEBUG) Level.BODY else Level.NONE`) to ensure verbose logging never reaches production builds.
