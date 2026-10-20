## 2023-11-20 - [Fix HttpLoggingInterceptor leakage]
**Vulnerability:** OkHttp's HttpLoggingInterceptor was configured to unconditionally log request and response bodies in production.
**Learning:** This exposes sensitive data like API keys (e.g. Gemini API key) in logs.
**Prevention:** Conditionally configure HttpLoggingInterceptor using BuildConfig.DEBUG.
