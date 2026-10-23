## 2024-05-15 - Hardcoded HTTP Logging Interceptor exposes Sensitive Data
**Vulnerability:** HttpLoggingInterceptor was configured with Level.BODY unconditionally in GeminiService.kt, which can expose sensitive data like API keys in Logcat in production builds.
**Learning:** OkHttp logging can expose sensitive data in production environments. It is crucial to conditionally configure logging levels based on the build type.
**Prevention:** Always conditionally configure HttpLoggingInterceptor to use Level.NONE in production environments and Level.BODY only in debug environments.
