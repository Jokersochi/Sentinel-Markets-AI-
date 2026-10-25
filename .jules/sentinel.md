## 2024-05-18 - Prevent API Key Leakage via HTTP Logging
**Vulnerability:** OkHttp's HttpLoggingInterceptor was configured with Level.BODY unconditionally, exposing sensitive API keys and request bodies in production Logcat.
**Learning:** OkHttp network logging needs to be strictly constrained by environment.
**Prevention:** Always conditionally configure HttpLoggingInterceptor to use Level.BODY only in BuildConfig.DEBUG environments and Level.NONE in production.
