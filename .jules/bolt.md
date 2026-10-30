## 2024-10-30 - LazyColumn Unnecessary Recompositions
**Learning:** In Jetpack Compose, missing `key` parameters in `LazyColumn`/`LazyRow` items can cause severe performance issues due to full-list recompositions when items are updated, added, or removed. This is a common performance bottleneck in lists.
**Action:** Always verify if `LazyColumn` or `LazyRow` loops have stable, unique `key` parameters to optimize rendering performance.
