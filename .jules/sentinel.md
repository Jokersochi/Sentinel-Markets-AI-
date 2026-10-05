## 2024-05-24 - [Logcat Information Leakage]
**Vulnerability:** HttpLoggingInterceptor was configured with Level.BODY globally, which exposes full HTTP requests, including the API Key passed as a query parameter, and sensitive payload to Logcat in production.
**Learning:** OkHttp's HttpLoggingInterceptor defaults to logging everything if set to Level.BODY. In production, this can leak secrets and PII to anyone with physical access or apps with log reading permissions.
**Prevention:** Always conditionally configure HttpLoggingInterceptor to only use Level.BODY in `BuildConfig.DEBUG` environments, and `Level.NONE` otherwise.
