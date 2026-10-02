## 2024-10-02 - Sensitive Data Leakage via HTTP Logger
**Vulnerability:** The OkHttp `HttpLoggingInterceptor` was hardcoded to `Level.BODY` globally, causing sensitive data (like the Gemini API key passed as a query parameter) to be logged in plain text in production environments.
**Learning:** Hardcoding logger levels in production setups exposes sensitive HTTP traffic. Conditional application using `BuildConfig.DEBUG` ensures safe degradation in release builds.
**Prevention:** Always scope verbose debug interceptors (like `HttpLoggingInterceptor.Level.BODY`) strictly to debug builds.
