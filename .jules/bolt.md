## 2024-10-05 - Compose LazyColumn Performance Bottleneck
**Learning:** By default, Compose lists created with `items()` in `LazyColumn` use list position to manage recomposition. Without explicit keys, items reordering or inserting causes unnecessary recompositions in all items.
**Action:** Always verify `items()` calls in `LazyColumn` or `LazyRow` have a unique `key` parameter (like `it.id` or `it.symbol`) for efficient item tracking across state changes.
