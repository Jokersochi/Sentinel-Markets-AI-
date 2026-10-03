## 2024-06-25 - Prevent Data Leakage via HTTP Logging
**Vulnerability:** HTTP requests, responses, and headers (including Gemini API Keys and AI Prompts) were being unconditionally logged to Logcat because `HttpLoggingInterceptor.Level` was hardcoded to `BODY`.
**Learning:** Retrofit interceptors that log raw HTTP traffic must always be conditioned by build type, as system logs can be exported or read by other processes under certain conditions in production environments.
**Prevention:** Always wrap `HttpLoggingInterceptor` configurations with `if (BuildConfig.DEBUG)` checks, setting the level to `NONE` for release builds.
