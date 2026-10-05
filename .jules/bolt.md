## 2024-06-25 - Jetpack Compose List Recomposition Keys
**Learning:** By default, Jetpack Compose `items` loops rely on item index. If a list of objects reorders or items are inserted/removed, Compose does a full recomposition. Keys bind the items to their underlying identifiers, completely eliminating this bottleneck.
**Action:** Always provide a stable `key` parameter (like `key = { it.id }` or `key = { it.symbol }`) whenever using `items` inside a `LazyColumn` or `LazyRow` to prevent UI jank.
