## 2024-11-03 - OkHttp HttpLoggingInterceptor leaking sensitive data
**Vulnerability:** The HttpLoggingInterceptor in OkHttp was configured to unconditionally use Level.BODY, which logs all request and response bodies. This leaks sensitive data like API keys (GEMINI_API_KEY) in Logcat in production environments.
**Learning:** OkHttp's HttpLoggingInterceptor is very useful for debugging but highly dangerous in production. We must be very careful to only log at Level.BODY in debug builds.
**Prevention:** Conditionally configure the HttpLoggingInterceptor based on BuildConfig.DEBUG. Use Level.BODY for debug and Level.NONE for release/production builds.
