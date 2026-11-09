## 2024-03-24 - Sensitive Data Leakage in Logcat
**Vulnerability:** HttpLoggingInterceptor was configured unconditionally to log request/response bodies in Retrofit, exposing the Gemini API key to Logcat in production environments.
**Learning:** Hardcoding logging levels in production apps risks exposing sensitive tokens or PII to malicious actors with physical device access or other apps with READ_LOGS permissions (historically).
**Prevention:** Always conditionally configure HttpLoggingInterceptor logging levels using `BuildConfig.DEBUG` so sensitive data is only logged in development/debug environments and is strictly set to `Level.NONE` in release.
