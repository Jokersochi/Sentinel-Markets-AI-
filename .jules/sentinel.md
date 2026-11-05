## 2024-05-31 - [API Key Leakage in Logs]
**Vulnerability:** HttpLoggingInterceptor was configured with Level.BODY globally, which exposes sensitive information such as API keys in the logs in production.
**Learning:** OkHttp logging can unintentionally leak credentials (e.g., API keys, auth tokens) to Logcat in production if the logging level is not restricted based on the build environment.
**Prevention:** Conditionally configure the `HttpLoggingInterceptor` level using `BuildConfig.DEBUG`. Use `Level.BODY` or `Level.BASIC` for debug builds and `Level.NONE` for production builds to ensure no sensitive data is leaked in production environments.
