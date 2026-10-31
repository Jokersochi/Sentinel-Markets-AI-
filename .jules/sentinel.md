## 2024-10-31 - [CRITICAL] Fix API key leakage in OkHttp logs
**Vulnerability:** HttpLoggingInterceptor was configured with Level.BODY unconditionally, exposing sensitive Gemini API keys and request bodies in production Logcat.
**Learning:** Network interceptors logging full request/response bodies can leak secrets if not explicitly tied to debug build variants.
**Prevention:** Always conditionally configure HttpLoggingInterceptor to use Level.BODY only in BuildConfig.DEBUG environments and Level.NONE in production.
