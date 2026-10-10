## 2024-05-24 - Do not commit gradlew
**Learning:** Adding the gradlew wrapper binary to test code changes locally introduces broken artifacts into PRs and inflates the line count changes unnecessarily.
**Action:** Always clean up `gradlew`, `gradlew.bat`, and `gradle/wrapper/` after local testing if they were not already present in the codebase.
