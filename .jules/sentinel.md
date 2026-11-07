## 2024-05-24 - [HIGH] Prevent Sensitive Data Leakage in OkHttp Logs
**Vulnerability:** OkHttp's `HttpLoggingInterceptor` was hardcoded to `Level.BODY` in `GeminiService.kt`, causing all HTTP request and response bodies (including sensitive payloads and headers like API keys) to be leaked to Logcat in production builds.
**Learning:** Hardcoding debug logging levels for network clients can expose sensitive data in release builds, making it accessible to any process on the device with read logs permission or physical access via ADB.
**Prevention:** Always conditionally configure network logging interceptors using `BuildConfig.DEBUG` or a similar environment flag to ensure detailed logging is strictly limited to development environments, and disabled (`Level.NONE`) in production.
