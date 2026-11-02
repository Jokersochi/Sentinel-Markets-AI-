## 2024-11-02 - [Logcat Data Leakage]
**Vulnerability:** OkHttp `HttpLoggingInterceptor` was hardcoded to `Level.BODY`, leaking full API request and response data (including potential API keys/secrets) into Android Logcat output, which can be read by other apps or exposed via crash reports.
**Learning:** Hardcoding log levels for networking libraries is a common anti-pattern. Developers often leave debug configurations enabled, assuming Logcat is safe, but it poses a severe risk in production environments.
**Prevention:** Always conditionally configure network logging levels (e.g., using `BuildConfig.DEBUG` in Android) to ensure detailed logs (`Level.BODY`) are strictly disabled (`Level.NONE`) in production release builds.
