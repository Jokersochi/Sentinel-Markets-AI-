## 2024-05-24 - Sensitive Data Exposure in HTTP Logging
**Vulnerability:** HttpLoggingInterceptor was configured with Level.BODY in production, exposing Gemini API keys and sensitive payload data in Logcat.
**Learning:** Hardcoding logging levels is dangerous as production logs can be read by other apps or physical access.
**Prevention:** Always conditionally configure HttpLoggingInterceptor to use Level.BODY only in BuildConfig.DEBUG environments and Level.NONE in production.
