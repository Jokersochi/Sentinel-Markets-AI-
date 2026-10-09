## 2024-05-18 - Gradle Build Files Should Be Excluded from Small PRs
**Learning:** When generating a debug keystore or running Gradle tasks (e.g. wrapper updates) that generate build artifacts (like `gradle-wrapper.jar`, `gradlew`), do not commit these files in PRs meant for single, small (<50 lines) optimizations. They violate the constraint and pollute the repository history when unnecessary.
**Action:** Always check `git status` carefully and unstage/delete any environment-specific or generated build files before committing, focusing purely on the code logic optimized.
