## 2024-05-15 - Unconditional Network Logging
**Vulnerability:** Found `HttpLoggingInterceptor` statically configured to log at `Level.BODY` for all builds, including release.
**Learning:** This exposes the entire request and response body, which can include sensitive data (like the Gemini API key, user data, or tokens), directly to the Android Logcat system making it easily accessible to other apps with log read permissions or visible in bug reports.
**Prevention:** Ensure network logging interceptors are strictly disabled (`Level.NONE`) in production builds. Utilize `BuildConfig.DEBUG` to conditionally enable logging only for development environments.
