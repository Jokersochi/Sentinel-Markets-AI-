## 2024-10-02 - LazyColumn Recomposition Bottleneck
**Learning:** In Jetpack Compose, missing `key` definitions inside `items` block of a `LazyColumn` forces the entire list to be structurally re-rendered/recomposed whenever a single element is added or removed, instead of selectively updating the changed rows. This is a massive hidden performance bottleneck in lists like reports or signals.
**Action:** Always map unique stable identifiers (like `.id` or `.symbol`) to `key` properties in dynamic Jetpack Compose `LazyColumn` calls to optimize render phases.
