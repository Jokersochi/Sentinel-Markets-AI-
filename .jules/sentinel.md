## 2026-10-09 - Prevent Sensitive Data Leakage in OkHttp Logs
**Vulnerability:** HttpLoggingInterceptor was unconditionally set to Level.BODY, causing all request and response bodies (including API keys and sensitive payloads) to be logged to Logcat in production builds.
**Learning:** OkHttp logging defaults or hardcoded debug levels are often left in production configurations, exposing sensitive API keys to anyone with device log access.
**Prevention:** Always conditionally configure HttpLoggingInterceptor to use Level.BODY only in BuildConfig.DEBUG environments and Level.NONE in production.
