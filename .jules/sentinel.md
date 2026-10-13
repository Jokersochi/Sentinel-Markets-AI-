## 2024-10-13 - Prevent Sensitive Data Leakage in OkHttp Interceptors
**Vulnerability:** OkHttp's `HttpLoggingInterceptor` was permanently set to `Level.BODY` in the Retrofit client setup, which logs all HTTP request/response data (including API keys and payloads) to Android's Logcat. This poses a significant data leakage risk in production builds.
**Learning:** Network interceptors must be strictly environment-aware in Android. Exposing sensitive data to logs is a common oversight that can lead to credential theft if logs are captured.
**Prevention:** Always conditionally configure network logging (like `HttpLoggingInterceptor`) to rely on `BuildConfig.DEBUG`, enabling verbose logging only during development and disabling it (`Level.NONE`) in production builds.
