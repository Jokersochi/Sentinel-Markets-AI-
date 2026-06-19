package com.example.data.database

import android.content.Context
import androidx.room.*
import kotlinx.coroutines.flow.Flow

// --- Room Entities ---

@Entity(tableName = "watchlist")
data class WatchlistItem(
    @PrimaryKey val symbol: String,
    val name: String,
    val category: String, // e.g., "CRYPTO", "STOCK", "COMMODITY", "FOREX"
    val addedAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "analysis_reports")
data class AnalysisReport(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val symbol: String,
    val timestamp: Long = System.currentTimeMillis(),
    val verdict: String, // BULLISH, BEARISH, NEUTRAL
    val confidence: Double, // 0.0 to 1.0 (e.g. 0.85)
    val riskScore: String, // LOW, MEDIUM, HIGH
    val priceAtAnalysis: String,
    val priceAgentOutput: String, // details from Technical Price Agent
    val newsAgentOutput: String,  // details from Sentiment/News Agent
    val macroAgentOutput: String, // details from Macro Agent
    val riskAgentOutput: String,  // details from Risk/Safety Agent
    val synthesisText: String,    // compiled final comprehensive report
    val honestyNote: String,      // AI self-criticism / blindspot disclaimer
    val signalQualityRating: String, // e.g., "A-", "A", "B+", "C"
    val isVerified: Boolean = true
)

@Entity(tableName = "signal_outcomes")
data class SignalOutcome(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val symbol: String,
    val type: String, // BUY, SELL, NONE
    val timestamp: Long = System.currentTimeMillis(),
    val entryPrice: String,
    val targetPrice: String,
    val stopLossValue: String,
    val status: String, // PENDING, COMPLETED, VOID
    val actualPnL: String, // e.g., "+15.2%", "-4.5%"
    val outcomeStatus: String, // WIN, LOSS, BREAKEVEN, ACTIVE
    val postmortemReason: String, // Verification of what actually happened
    val resolutionTimestamp: Long = 0L
)

// --- DAOs ---

@Dao
interface WatchlistDao {
    @Query("SELECT * FROM watchlist ORDER BY addedAt DESC")
    fun getAllWatchlist(): Flow<List<WatchlistItem>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertWatchlist(item: WatchlistItem)

    @Delete
    suspend fun deleteWatchlist(item: WatchlistItem)

    @Query("SELECT EXISTS(SELECT 1 FROM watchlist WHERE symbol = :symbol LIMIT 1)")
    suspend fun isSymbolWatched(symbol: String): Boolean
}

@Dao
interface AnalysisReportDao {
    @Query("SELECT * FROM analysis_reports ORDER BY timestamp DESC")
    fun getAllReports(): Flow<List<AnalysisReport>>

    @Query("SELECT * FROM analysis_reports WHERE symbol = :symbol ORDER BY timestamp DESC")
    fun getReportsForSymbol(symbol: String): Flow<List<AnalysisReport>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertReport(report: AnalysisReport): Long

    @Query("DELETE FROM analysis_reports WHERE id = :id")
    suspend fun deleteReportById(id: Int)
}

@Dao
interface SignalOutcomeDao {
    @Query("SELECT * FROM signal_outcomes ORDER BY timestamp DESC")
    fun getAllSignals(): Flow<List<SignalOutcome>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSignal(signal: SignalOutcome)

    @Update
    suspend fun updateSignal(signal: SignalOutcome)
}

// --- App Database ---

@Database(
    entities = [WatchlistItem::class, AnalysisReport::class, SignalOutcome::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun watchlistDao(): WatchlistDao
    abstract fun analysisReportDao(): AnalysisReportDao
    abstract fun signalOutcomeDao(): SignalOutcomeDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "sentinel_ai_db"
                )
                .fallbackToDestructiveMigration()
                .build()
                INSTANCE = instance
                instance
            }
        }
    }
}

// --- Unified Repository Pattern ---

class SentinelRepository(private val db: AppDatabase) {
    val watchlist = db.watchlistDao().getAllWatchlist()
    val allReports = db.analysisReportDao().getAllReports()
    val allSignals = db.signalOutcomeDao().getAllSignals()

    suspend fun addToWatchlist(symbol: String, name: String, category: String) {
        db.watchlistDao().insertWatchlist(WatchlistItem(symbol.uppercase(), name, category))
    }

    suspend fun removeFromWatchlist(symbol: String) {
        val upper = symbol.uppercase()
        db.watchlistDao().deleteWatchlist(WatchlistItem(upper, "", ""))
    }

    suspend fun isWatched(symbol: String): Boolean {
        return db.watchlistDao().isSymbolWatched(symbol.uppercase())
    }

    suspend fun saveReport(report: AnalysisReport): Long {
        return db.analysisReportDao().insertReport(report)
    }

    suspend fun deleteReport(id: Int) {
        db.analysisReportDao().deleteReportById(id)
    }

    suspend fun appendSignal(signal: SignalOutcome) {
        db.signalOutcomeDao().insertSignal(signal)
    }

    suspend fun updateSignal(signal: SignalOutcome) {
        db.signalOutcomeDao().updateSignal(signal)
    }
}
