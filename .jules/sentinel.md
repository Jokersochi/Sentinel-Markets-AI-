## 2024-05-24 - Conditionally configure HttpLoggingInterceptor
**Vulnerability:** Exposed sensitive data (like API keys and request bodies) in Logcat due to unconditional HttpLoggingInterceptor level BODY.
**Learning:** HttpLoggingInterceptor was configured with Level.BODY globally, which leaks sensitive information like API keys in production builds.
**Prevention:** Always conditionally configure HttpLoggingInterceptor to use Level.BODY only in BuildConfig.DEBUG environments and Level.NONE in production.
