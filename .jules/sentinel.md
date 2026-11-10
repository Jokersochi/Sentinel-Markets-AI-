## 2024-06-25 - Prevent Sensitive Data Leakage in Network Logs
**Vulnerability:** HttpLoggingInterceptor was configured with Level.BODY globally, risking sensitive data exposure (like API keys) in production logs.
**Learning:** Defaulting to Level.BODY without environment checks is a common pattern that leaks secrets in production builds.
**Prevention:** Always conditionally configure HttpLoggingInterceptor using `BuildConfig.DEBUG` to ensure Level.BODY is only active during development.
