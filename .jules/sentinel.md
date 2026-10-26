## 2024-10-26 - OkHttp Logging Exposing API Keys
**Vulnerability:** OkHttp's `HttpLoggingInterceptor` was hardcoded to `Level.BODY` for all builds in `GeminiService.kt`.
**Learning:** This exposes sensitive information, including API keys and request bodies, in the Logcat output of production builds, allowing any app with log-reading permissions or users with adb access to steal the Gemini API key.
**Prevention:** Always conditionally configure `HttpLoggingInterceptor` based on the build type (e.g., `if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BODY else HttpLoggingInterceptor.Level.NONE`).
