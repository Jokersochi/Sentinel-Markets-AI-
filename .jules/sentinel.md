## 2024-10-19 - Fix OkHttp Interceptor API Key Leakage
**Vulnerability:** Hardcoded API keys and sensitive payload data could be logged to Logcat via OkHttp's HttpLoggingInterceptor if left in `Level.BODY`.
**Learning:** OkHttp's `HttpLoggingInterceptor` dumps request headers, body, and URLs to Android Logcat. If a project sets this to `Level.BODY` indiscriminately, any malicious app with READ_LOGS or a compromised device can extract the API keys and sensitive payloads.
**Prevention:** Conditionally enable `HttpLoggingInterceptor.Level.BODY` using `if (BuildConfig.DEBUG)` and fall back to `Level.NONE` in production builds.
