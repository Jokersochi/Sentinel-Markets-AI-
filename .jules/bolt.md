## 2026-10-24 - External Dependency Issue
**Learning:** Attempting to modify KSP versions to fix external environment issues during gradle build will cause plugin resolution failures due to missing matching versions and should be avoided.
**Prevention:** Do not attempt to fix external environment issues by making out-of-scope changes to project build files.
