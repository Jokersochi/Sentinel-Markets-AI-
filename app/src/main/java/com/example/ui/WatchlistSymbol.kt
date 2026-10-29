package com.example.ui

import java.util.Locale

// Only market identifier syntax may enter model prompts, never arbitrary text.
internal fun normalizeWatchlistSymbol(value: String): String? {
    if (value.length > 32) return null
    val normalized = value.trim().uppercase(Locale.ROOT)
    return normalized.takeIf {
        Regex("[A-Z0-9]{1,12}(?:[./-][A-Z0-9]{1,12})?").matches(it)
    }
}

