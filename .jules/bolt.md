## 2024-10-27 - LazyColumn Recomposition Bottleneck
**Learning:** In Jetpack Compose, missing `key` parameters in `items()` calls within `LazyColumn` or `LazyRow` leads to unnecessary full-list recompositions when underlying data changes or reorders. This is especially impactful on performance when lists contain complex items like `TrustLedgerSignalCard` or `MarketMetricsCard`.
**Action:** Always provide a stable, unique `key` parameter (like `id` or `symbol`) to `items()` calls to allow Compose to track items individually and optimize rendering.
