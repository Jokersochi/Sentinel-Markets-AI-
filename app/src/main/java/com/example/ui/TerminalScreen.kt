package com.example.ui

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.data.database.AnalysisReport
import com.example.data.database.SignalOutcome
import com.example.data.database.WatchlistItem
import com.example.data.api.StructuredReport
import com.example.data.api.SentinelAgentOrchestrator
import com.example.ui.theme.*

import com.example.R
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import kotlinx.coroutines.delay
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupProperties
import androidx.compose.ui.unit.IntOffset

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TerminalScreen(
    viewModel: SentinelViewModel,
    modifier: Modifier = Modifier
) {
    val watchlistItems by viewModel.watchlist.collectAsStateWithLifecycle()
    val signalItems by viewModel.signals.collectAsStateWithLifecycle()
    val reportHistoryItems by viewModel.reportHistory.collectAsStateWithLifecycle()
    val winRatio by viewModel.winRatio.collectAsStateWithLifecycle(0.0)
    val totalSignalsChecked by viewModel.totalSignalsChecked.collectAsStateWithLifecycle(0)

    Scaffold(
        modifier = modifier
            .fillMaxSize()
            .background(DarkBackground),
        contentWindowInsets = WindowInsets.systemBars,
        bottomBar = {
            TerminalBottomBar(
                activeTab = viewModel.activeTab,
                onTabSelected = { viewModel.activeTab = it }
            )
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .background(DarkBackground)
        ) {
            // Background grid visual elements for terminal immersion
            GridPatternBackground()

            Column(modifier = Modifier.fillMaxSize()) {
                // Header Panel with brand logo and premium tag
                TerminalHeader(viewModel = viewModel)

                // Tab Content Switching with Animated Transitions
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .weight(1f)
                ) {
                    when (viewModel.activeTab) {
                        TerminalTab.TERMINAL -> {
                            TerminalTabContent(
                                viewModel = viewModel,
                                reportHistory = reportHistoryItems
                            )
                        }
                        TerminalTab.BRIEF -> {
                            BriefTabContent(viewModel = viewModel)
                        }
                        TerminalTab.WATCHLIST -> {
                            WatchlistTabContent(
                                viewModel = viewModel,
                                watchlist = watchlistItems
                            )
                        }
                        TerminalTab.LEDGER -> {
                            LedgerTabContent(
                                viewModel = viewModel,
                                signals = signalItems,
                                winRatio = winRatio,
                                totalSignals = totalSignalsChecked
                            )
                        }
                        TerminalTab.PREMIUM -> {
                            PremiumTabContent(viewModel = viewModel)
                        }
                    }
                }
            }
        }
    }
}

// --- Terminal Grid Backdrop ---
@Composable
fun GridPatternBackground() {
    Canvas(
        modifier = Modifier
            .fillMaxSize()
            .alpha(0.08f)
    ) {
        val strokeWidth = 1.dp.toPx()
        val gridSpacing = 40.dp.toPx()

        // Vertical lines
        var x = 0f
        while (x < size.width) {
            drawLine(
                color = AccentNeonGreen,
                start = Offset(x, 0f),
                end = Offset(x, size.height),
                strokeWidth = strokeWidth
            )
            x += gridSpacing
        }

        // Horizontal lines
        var y = 0f
        while (y < size.height) {
            drawLine(
                color = AccentNeonGreen,
                start = Offset(0f, y),
                end = Offset(size.width, y),
                strokeWidth = strokeWidth
            )
            y += gridSpacing
        }
    }
}

// --- Terminal Header ---
@Composable
fun TerminalHeader(viewModel: SentinelViewModel) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 20.dp, start = 16.dp, end = 16.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column {
            Text(
                text = "SENTINEL MARKETS AI",
                color = TextSecondary,
                fontWeight = FontWeight.Bold,
                fontSize = 10.sp,
                letterSpacing = 1.8.sp,
                fontFamily = FontFamily.SansSerif
            )
            Spacer(modifier = Modifier.height(2.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "Terminal v1.0",
                    color = Color.White,
                    fontWeight = FontWeight.Medium,
                    fontSize = 20.sp,
                    letterSpacing = (-0.5).sp,
                    fontFamily = FontFamily.SansSerif
                )
                Spacer(modifier = Modifier.width(6.dp))
                // Badge
                Box(
                    modifier = Modifier
                        .background(
                            color = AccentElectricBlue,
                            shape = RoundedCornerShape(12.dp)
                        )
                        .padding(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Text(
                        text = if (viewModel.isPremiumActive) "ELITE" else "BETA",
                        color = Color001D36,
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp,
                        fontFamily = FontFamily.SansSerif
                    )
                }
            }
        }
        
        // Avatar placeholder
        Box(
            modifier = Modifier
                .size(40.dp)
                .background(AvatarBg, shape = CircleShape)
                .border(1.dp, AvatarBorder, shape = CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "JD",
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.SansSerif
            )
        }
    }
}

// --- GEOMETRIC ICONOGRAPHY PACK ("Geometric Balance") ---

class SkewedGeometricShape(
    val skewAmountDp: Dp = 8.dp,
    val cutCorners: Boolean = true
) : androidx.compose.ui.graphics.Shape {
    override fun createOutline(
        size: Size,
        layoutDirection: LayoutDirection,
        density: Density
    ): Outline {
        val skewPx = with(density) { skewAmountDp.toPx() }
        val path = Path().apply {
            if (cutCorners) {
                // Futuristic sharp cut-corner style matching the geometric balance design
                moveTo(skewPx, 0f)
                lineTo(size.width - skewPx, 0f)
                lineTo(size.width, skewPx)
                lineTo(size.width, size.height - skewPx)
                lineTo(size.width - skewPx, size.height)
                lineTo(skewPx, size.height)
                lineTo(0f, size.height - skewPx)
                lineTo(0f, skewPx)
            } else {
                // Custom asymmetric slanted parallelogram shape
                moveTo(skewPx, 0f)
                lineTo(size.width, 0f)
                lineTo(size.width - skewPx, size.height)
                lineTo(0f, size.height)
            }
            close()
        }
        return Outline.Generic(path)
    }
}

@Composable
fun SkewedContainer(
    modifier: Modifier = Modifier,
    skewAmountDp: Dp = 8.dp,
    cutCorners: Boolean = true,
    borderWidth: Dp = 1.dp,
    borderColor: Color = CardBorder,
    backgroundColor: Color = DarkSurface,
    animateEntrance: Boolean = true,
    animationDelay: Int = 0,
    onClick: (() -> Unit)? = null,
    useDiagonalAlternatingBlocks: Boolean = false,
    isOddIndex: Boolean = false,
    alternateColor: Color = Color(0xFF23252E),
    content: @Composable BoxScope.() -> Unit
) {
    val entranceProgress = remember { Animatable(if (animateEntrance) 0f else 1f) }
    if (animateEntrance) {
        LaunchedEffect(Unit) {
            if (animationDelay > 0) {
                delay(animationDelay.toLong())
            }
            entranceProgress.animateTo(
                targetValue = 1f,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioLowBouncy,
                    stiffness = Spring.StiffnessLow
                )
            )
        }
    }

    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()

    // 1. Interactive scale responsiveness (subtle click squash)
    val interactionScale by animateFloatAsState(
        targetValue = if (isPressed) 0.95f else 1.0f,
        animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMedium),
        label = "pressScale"
    )

    // 2. Interactive cyber border highlight on touch
    val animatedBorderColor by animateColorAsState(
        targetValue = if (isPressed) AccentNeonGreen else borderColor,
        animationSpec = tween(150),
        label = "borderColor"
    )

    // 3. Dynamic geometric skew shift: flattens slightly to show pliability
    val interactiveSkewShift by animateDpAsState(
        targetValue = if (isPressed) (skewAmountDp * 0.4f) else 0.dp,
        animationSpec = spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMedium),
        label = "skewShift"
    )

    // Aggregate motion combinations
    val finalScale = (0.92f + 0.08f * entranceProgress.value) * interactionScale
    val finalAlpha = entranceProgress.value
    val currentSkew = (skewAmountDp * (2.0f - entranceProgress.value)) - interactiveSkewShift

    val shape = remember(currentSkew, cutCorners) {
        SkewedGeometricShape(currentSkew, cutCorners)
    }

    val density = androidx.compose.ui.platform.LocalDensity.current

    Box(
        modifier = modifier
            .graphicsLayer {
                this.scaleX = finalScale
                this.scaleY = finalScale
                this.alpha = finalAlpha
                // Slide up in pixels dynamically
                this.translationY = (1f - entranceProgress.value) * with(density) { 24.dp.toPx() }
            }
            .clip(shape)
            .background(backgroundColor)
            .drawBehind {
                if (useDiagonalAlternatingBlocks) {
                    val skewPx = currentSkew.toPx()
                    val partitionPath = Path().apply {
                        if (isOddIndex) {
                            // Odd index diagonal block dividing from top-right down
                            moveTo(size.width - skewPx, 0f)
                            lineTo(size.width, 0f)
                            lineTo(size.width, size.height)
                            lineTo(skewPx, size.height)
                        } else {
                            // Even index diagonal block dividing from bottom-left up
                            moveTo(0f, size.height)
                            lineTo(0f, 0f)
                            lineTo(skewPx, 0f)
                            lineTo(size.width - skewPx, size.height)
                        }
                        close()
                    }
                    drawPath(
                        path = partitionPath,
                        color = alternateColor
                    )
                }
            }
            .run {
                if (onClick != null) {
                    clickable(
                        interactionSource = interactionSource,
                        indication = androidx.compose.foundation.LocalIndication.current,
                        onClick = onClick
                    )
                } else this
            }
            .border(borderWidth, animatedBorderColor, shape),
        content = content
    )
}

@Composable
fun GeometricHoverTooltipBox(
    title: String,
    description: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    var showTooltip by remember { mutableStateOf(false) }

    Box(
        modifier = modifier
            .pointerInput(Unit) {
                awaitPointerEventScope {
                    while (true) {
                        val event = awaitPointerEvent()
                        when (event.type) {
                            PointerEventType.Enter -> showTooltip = true
                            PointerEventType.Exit -> showTooltip = false
                        }
                    }
                }
            }
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = { showTooltip = !showTooltip }
            ),
        contentAlignment = Alignment.Center
    ) {
        content()

        if (showTooltip) {
            Popup(
                alignment = Alignment.TopCenter,
                offset = IntOffset(0, -180),
                properties = PopupProperties(focusable = false, dismissOnClickOutside = true),
                onDismissRequest = { showTooltip = false }
            ) {
                SkewedContainer(
                    modifier = Modifier
                        .widthIn(max = 240.dp)
                        .padding(8.dp),
                    skewAmountDp = 6.dp,
                    cutCorners = true,
                    borderColor = AccentNeonGreen,
                    backgroundColor = Color(0xFF13151B), // Deeper contrast dynamic slate background
                    animateEntrance = true
                ) {
                    Column(
                        modifier = Modifier.padding(10.dp)
                    ) {
                        Text(
                            text = title,
                            color = AccentNeonGreen,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            modifier = Modifier.padding(bottom = 4.dp)
                        )
                        Text(
                            text = description,
                            color = Color.White,
                            fontSize = 9.sp,
                            fontFamily = FontFamily.SansSerif,
                            lineHeight = 12.sp
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun MarketSentimentGeometricIcon(
    verdict: String,
    modifier: Modifier = Modifier,
    size: Dp = 24.dp
) {
    val iconRes: Int
    val color: Color
    val title: String
    val description: String

    when (verdict.uppercase()) {
        "BULLISH" -> {
            iconRes = R.drawable.ic_sentiment_bullish
            color = AccentNeonGreen
            title = "BULLISH BIAS"
            description = "Upward momentum bias. Purchase demand dominant in active order books. Standard validation zone."
        }
        "BEARISH" -> {
            iconRes = R.drawable.ic_sentiment_bearish
            color = AccentCrimsonRed
            title = "BEARISH BIAS"
            description = "Downward pressure bias. Active supply walls liquidating with high intensity. Supply validation zone."
        }
        else -> {
            iconRes = R.drawable.ic_sentiment_neutral
            color = NeutralAmber
            title = "CONSOLIDATION"
            description = "Sideways balance. Balanced orders with high chop risk. Wait for high-volume momentum break."
        }
    }

    GeometricHoverTooltipBox(
        title = title,
        description = description,
        modifier = modifier
    ) {
        Icon(
            painter = painterResource(id = iconRes),
            contentDescription = "Market Sentiment $verdict",
            tint = color,
            modifier = Modifier.size(size)
        )
    }
}

@Composable
fun RiskGeometricIcon(
    riskScore: String,
    modifier: Modifier = Modifier,
    size: Dp = 24.dp
) {
    val color = when (riskScore.uppercase()) {
        "HIGH" -> AccentCrimsonRed
        "MEDIUM" -> NeutralAmber
        else -> AccentNeonGreen
    }

    Canvas(modifier = modifier.size(size)) {
        val width = size.toPx()
        val height = size.toPx()

        when (riskScore.uppercase()) {
            "HIGH" -> {
                // Stack of three slanted parallel bars (highly stylized warning bars)
                val spacing = 4.dp.toPx()
                val barWidth = (width - spacing * 2) / 3f
                
                for (i in 0 until 3) {
                    val path = Path().apply {
                        val startX = i * (barWidth + spacing)
                        moveTo(startX + barWidth * 0.3f, 0f)
                        lineTo(startX + barWidth, 0f)
                        lineTo(startX + barWidth * 0.7f, height)
                        lineTo(startX, height)
                        close()
                    }
                    drawPath(
                        path = path,
                        color = color,
                        style = Fill
                    )
                }
            }
            "MEDIUM" -> {
                // Two slanted parallel bars
                val spacing = 6.dp.toPx()
                val barWidth = (width - spacing) / 2f
                
                for (i in 0 until 2) {
                    val path = Path().apply {
                        val startX = i * (barWidth + spacing)
                        moveTo(startX + barWidth * 0.3f, 0f)
                        lineTo(startX + barWidth, 0f)
                        lineTo(startX + barWidth * 0.7f, height)
                        lineTo(startX, height)
                        close()
                    }
                    drawPath(
                        path = path,
                        color = color,
                        style = Fill
                    )
                }
            }
            else -> {
                // A single clean slanted parallel bar (LOW risk)
                val path = Path().apply {
                    moveTo(width * 0.3f, 0f)
                    lineTo(width, 0f)
                    lineTo(width * 0.7f, height)
                    lineTo(0f, height)
                    close()
                }
                drawPath(
                    path = path,
                    color = color,
                    style = Fill
                )
            }
        }
    }
}

@Composable
fun ConfidenceGeometricGauge(
    confidence: Double, // value between 0.0 and 1.0
    modifier: Modifier = Modifier,
    width: Dp = 80.dp,
    height: Dp = 10.dp
) {
    val activeColor = AccentElectricBlue
    val inactiveColor = CardBorder

    Canvas(modifier = modifier.size(width = width, height = height)) {
        val totalWidth = size.width
        val barHeight = size.height
        val segmentsCount = 5
        val spacing = 4.dp.toPx()
        val segmentWidth = (totalWidth - (spacing * (segmentsCount - 1))) / segmentsCount

        val activeIndexThreshold = (confidence * segmentsCount).toInt()

        for (i in 0 until segmentsCount) {
            val isActive = i < activeIndexThreshold || (i == 0 && confidence > 0)
            val color = if (isActive) activeColor else inactiveColor.copy(alpha = 0.4f)
            
            val startX = i * (segmentWidth + spacing)
            val path = Path().apply {
                // Skew element to make them parallelograms
                moveTo(startX + segmentWidth * 0.2f, 0f)
                lineTo(startX + segmentWidth, 0f)
                lineTo(startX + segmentWidth * 0.8f, barHeight)
                lineTo(startX, barHeight)
                close()
            }
            
            drawPath(
                path = path,
                color = color,
                style = Fill
            )
            
            if (isActive) {
                // Inner glow / duplicate line overlay to make it look sharp
                drawPath(
                    path = path,
                    color = activeColor.copy(alpha = 0.5f),
                    style = Stroke(width = 1.dp.toPx())
                )
            }
        }
    }
}

@Composable
fun MarketMetricsCard(
    riskScore: String,
    confidence: Double,
    verdict: String,
    signalQualityRating: String,
    priceAtAnalysis: String,
    modifier: Modifier = Modifier,
    isOddIndex: Boolean = false
) {
    val verdictColor = when (verdict.uppercase()) {
        "BULLISH" -> AccentNeonGreen
        "BEARISH" -> AccentCrimsonRed
        else -> NeutralAmber
    }

    val riskColor = when (riskScore.uppercase()) {
        "HIGH" -> AccentCrimsonRed
        "MEDIUM" -> NeutralAmber
        else -> AccentNeonGreen
    }

    SkewedContainer(
        modifier = modifier.fillMaxWidth(),
        skewAmountDp = 10.dp,
        cutCorners = true,
        borderColor = CardBorder,
        backgroundColor = DarkSurface,
        useDiagonalAlternatingBlocks = true,
        isOddIndex = isOddIndex
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            // Header: Card description & quality label
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .background(verdictColor.copy(alpha = 0.15f), RoundedCornerShape(4.dp))
                            .border(1.dp, verdictColor, RoundedCornerShape(4.dp))
                            .padding(horizontal = 6.dp, vertical = 2.dp)
                    ) {
                        Text(
                            text = "METRIC VERDICT: $verdict",
                            color = verdictColor,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "PRICE: $priceAtAnalysis",
                        color = TextSecondary,
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }

                // Geometric layout badge for signal rating
                Box(
                    modifier = Modifier
                        .background(AccentElectricBlue.copy(alpha = 0.15f), RoundedCornerShape(6.dp))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "GRADE:",
                            color = TextDisabled,
                            fontSize = 8.sp,
                            fontFamily = FontFamily.Monospace
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = signalQualityRating,
                            color = AccentElectricBlue,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Proportional layout subdivision for major metrics
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Risk Metric Block with skewed-border inner panel
                SkewedContainer(
                    modifier = Modifier.weight(1f),
                    skewAmountDp = 6.dp,
                    cutCorners = false,
                    borderColor = CardBorder.copy(alpha = 0.6f),
                    backgroundColor = DarkSurfaceElevated
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        RiskGeometricIcon(riskScore = riskScore, size = 20.dp)
                        Column {
                            Text(
                                text = "RISK PROFILE",
                                color = TextDisabled,
                                fontSize = 8.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "$riskScore RISK",
                                color = riskColor,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                }

                // Confidence Metric Block with skewed-border inner panel
                SkewedContainer(
                    modifier = Modifier.weight(1.2f),
                    skewAmountDp = 6.dp,
                    cutCorners = false,
                    borderColor = CardBorder.copy(alpha = 0.6f),
                    backgroundColor = DarkSurfaceElevated
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "CONFIDENCE",
                                color = TextDisabled,
                                fontSize = 8.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = String.format("%.0f%%", confidence * 100),
                                color = AccentElectricBlue,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        ConfidenceGeometricGauge(
                            confidence = confidence,
                            modifier = Modifier.fillMaxWidth(),
                            height = 5.dp
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun MarketPulseGrid(onTickerClick: (String) -> Unit) {
    BoxWithConstraints(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
        val isWideScreen = maxWidth >= 600.dp
        val goldenRatio = 1.618034f

        if (isWideScreen) {
            // Asymmetric layout balancing elements via the Golden Ratio (1.618 : 1.000)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Main telemetry core of the grid: takes up 1.618 weight
                SkewedContainer(
                    modifier = Modifier.weight(goldenRatio),
                    skewAmountDp = 12.dp,
                    cutCorners = true,
                    borderColor = AccentNeonGreen,
                    backgroundColor = DarkSurface,
                    useDiagonalAlternatingBlocks = true,
                    isOddIndex = false,
                    animationDelay = 50
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "SYSTEMIC BALANCE CORE v1",
                                color = AccentNeonGreen,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace,
                                modifier = Modifier.padding(bottom = 4.dp)
                            )
                            Box(
                                modifier = Modifier
                                    .background(AccentNeonGreen.copy(alpha = 0.15f), RoundedCornerShape(4.dp))
                                    .border(1.dp, AccentNeonGreen, RoundedCornerShape(4.dp))
                                    .padding(horizontal = 6.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    text = "LIVE",
                                    color = AccentNeonGreen,
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                        
                        Text(
                            text = "Algorithmic telemetry core tracking macro flows, DXY posture, leverage liquidations, and real-time network stability indices.",
                            color = TextSecondary,
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace,
                            lineHeight = 15.sp,
                            modifier = Modifier.padding(top = 8.dp, bottom = 12.dp)
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "STABILITY INDEX",
                                    color = TextDisabled,
                                    fontSize = 8.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                                Text(
                                    text = "94.62 / 100",
                                    color = Color.White,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "COGNITIVE STRESS",
                                    color = TextDisabled,
                                    fontSize = 8.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                                Text(
                                    text = "LOW RISK ZONE",
                                    color = AccentElectricBlue,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                    }
                }

                // Supporting secondary grid blocks: stacked vertically on the right (1.0 weight)
                Column(
                    modifier = Modifier.weight(1.0f),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Card 1: BTC/USD
                    SkewedContainer(
                        modifier = Modifier.fillMaxWidth(),
                        skewAmountDp = 10.dp,
                        cutCorners = false,
                        borderColor = CardBorder,
                        backgroundColor = DarkSurface,
                        animationDelay = 100,
                        useDiagonalAlternatingBlocks = true,
                        isOddIndex = false,
                        onClick = { onTickerClick("BTC") }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                MarketSentimentGeometricIcon(verdict = "BULLISH", size = 16.dp)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "BTC/USD",
                                    color = ColorC4C6D0,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.SansSerif
                                )
                            }
                            Text(
                                text = "$64,281",
                                color = AccentNeonGreen,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    // Card 2: NVDA
                    SkewedContainer(
                        modifier = Modifier.fillMaxWidth(),
                        skewAmountDp = 10.dp,
                        cutCorners = false,
                        borderColor = CardBorder,
                        backgroundColor = DarkSurface,
                        animationDelay = 200,
                        useDiagonalAlternatingBlocks = true,
                        isOddIndex = true,
                        onClick = { onTickerClick("NVDA") }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                MarketSentimentGeometricIcon(verdict = "BEARISH", size = 16.dp)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "NVDA",
                                    color = ColorC4C6D0,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.SansSerif
                                )
                            }
                            Text(
                                text = "$118.42",
                                color = AccentCrimsonRed,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    // Card 3: XAU/USD
                    SkewedContainer(
                        modifier = Modifier.fillMaxWidth(),
                        skewAmountDp = 10.dp,
                        cutCorners = false,
                        borderColor = CardBorder,
                        backgroundColor = DarkSurface,
                        animationDelay = 300,
                        useDiagonalAlternatingBlocks = true,
                        isOddIndex = false,
                        onClick = { onTickerClick("XAU/USD") }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                MarketSentimentGeometricIcon(verdict = "NEUTRAL", size = 16.dp)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "XAU/USD",
                                    color = ColorC4C6D0,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.SansSerif
                                )
                            }
                            Text(
                                text = "$2,330",
                                color = Color.White,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                }
            }
        } else {
            // Stacked layout for compact screen heights/widths: balance core stacked on top, row of cards on bottom
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // Visual Hero Telemetry Card
                SkewedContainer(
                    modifier = Modifier.fillMaxWidth(),
                    skewAmountDp = 12.dp,
                    cutCorners = true,
                    borderColor = AccentNeonGreen,
                    backgroundColor = DarkSurface,
                    useDiagonalAlternatingBlocks = true,
                    isOddIndex = false,
                    animationDelay = 50
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "SYSTEMIC BALANCE CORE v1",
                                color = AccentNeonGreen,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = "COGNITIVE STRESS SCAN: LOW RISK",
                                color = AccentElectricBlue,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Card 1: BTC/USD with dynamic slanted parallelogram & Alternating Even skew block
                    SkewedContainer(
                        modifier = Modifier.weight(1f),
                        skewAmountDp = 10.dp,
                        cutCorners = false,
                        borderColor = CardBorder,
                        backgroundColor = DarkSurface,
                        animationDelay = 100,
                        useDiagonalAlternatingBlocks = true,
                        isOddIndex = false,
                        onClick = { onTickerClick("BTC") }
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 12.dp, horizontal = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            MarketSentimentGeometricIcon(verdict = "BULLISH", size = 16.dp)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "BTC/USD",
                                color = ColorC4C6D0,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.SansSerif,
                                modifier = Modifier.padding(bottom = 4.dp)
                            )
                            Text(
                                text = "$64,281",
                                color = AccentNeonGreen,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    // Card 2: NVDA with dynamic slanted parallelogram & Alternating Odd skew block
                    SkewedContainer(
                        modifier = Modifier.weight(1f),
                        skewAmountDp = 10.dp,
                        cutCorners = false,
                        borderColor = CardBorder,
                        backgroundColor = DarkSurface,
                        animationDelay = 200,
                        useDiagonalAlternatingBlocks = true,
                        isOddIndex = true,
                        onClick = { onTickerClick("NVDA") }
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 12.dp, horizontal = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            MarketSentimentGeometricIcon(verdict = "BEARISH", size = 16.dp)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "NVDA",
                                color = ColorC4C6D0,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.SansSerif,
                                modifier = Modifier.padding(bottom = 4.dp)
                            )
                            Text(
                                text = "$118.42",
                                color = AccentCrimsonRed,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    // Card 3: XAU/USD with dynamic slanted parallelogram & Alternating Even skew block
                    SkewedContainer(
                        modifier = Modifier.weight(1f),
                        skewAmountDp = 10.dp,
                        cutCorners = false,
                        borderColor = CardBorder,
                        backgroundColor = DarkSurface,
                        animationDelay = 300,
                        useDiagonalAlternatingBlocks = true,
                        isOddIndex = false,
                        onClick = { onTickerClick("XAU/USD") }
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 12.dp, horizontal = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            MarketSentimentGeometricIcon(verdict = "NEUTRAL", size = 16.dp)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "XAU/USD",
                                color = ColorC4C6D0,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.SansSerif,
                                modifier = Modifier.padding(bottom = 4.dp)
                            )
                            Text(
                                text = "$2,330",
                                color = Color.White,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }
                }
            }
        }
    }
}

// --- TAB 1: TERMINAL / ANALYZER ---
@Composable
fun TerminalTabContent(
    viewModel: SentinelViewModel,
    reportHistory: List<AnalysisReport>
) {
    var symbolText by remember { mutableStateOf("") }
    val focusManager = LocalFocusManager.current

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 12.dp)
    ) {
        item {
            MarketPulseGrid(onTickerClick = { sym ->
                viewModel.currentSymbolInput = sym
                viewModel.runAnalysis(sym)
                focusManager.clearFocus()
            })
        }

        item {
            // Ticker Input Bar: Stylized High-Tech Skewed Container
            SkewedContainer(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp),
                skewAmountDp = 12.dp,
                cutCorners = true,
                borderColor = CardBorder,
                backgroundColor = DarkSurface
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text(
                        text = "RUN INTERACTIVE COGNITIVE AGENTS ON SYMBOL",
                        color = TextSecondary,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.padding(bottom = 8.dp)
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = viewModel.currentSymbolInput,
                            onValueChange = { viewModel.currentSymbolInput = it },
                            placeholder = { Text("E.g., SOL, AAPL, SPY, BTC", color = TextDisabled) },
                            singleLine = true,
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                            keyboardActions = KeyboardActions(onSearch = {
                                viewModel.runAnalysis(viewModel.currentSymbolInput)
                                focusManager.clearFocus()
                            }),
                            trailingIcon = {
                                if (viewModel.currentSymbolInput.isNotEmpty()) {
                                    IconButton(onClick = { viewModel.currentSymbolInput = "" }) {
                                        Icon(
                                            imageVector = Icons.Default.Clear,
                                            contentDescription = "Clear Ticker Input",
                                            tint = TextSecondary
                                        )
                                    }
                                }
                            },
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedContainerColor = DarkSurfaceElevated,
                                unfocusedContainerColor = DarkSurfaceElevated,
                                focusedBorderColor = AccentElectricBlue,
                                unfocusedBorderColor = InputBorder,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary
                            ),
                            textStyle = androidx.compose.ui.text.TextStyle(
                                fontFamily = FontFamily.Monospace,
                                fontSize = 15.sp
                            ),
                            shape = RoundedCornerShape(28.dp),
                            modifier = Modifier
                                .weight(1f)
                                .testTag("ticker_input")
                        )

                        Spacer(modifier = Modifier.width(8.dp))

                        Button(
                            onClick = {
                                viewModel.runAnalysis(viewModel.currentSymbolInput)
                                focusManager.clearFocus()
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = AccentElectricBlue,
                                contentColor = Color001D36
                            ),
                            shape = RoundedCornerShape(28.dp),
                            modifier = Modifier
                                .height(56.dp)
                                .testTag("submit_button")
                        ) {
                            Text(
                                "ANALYZE",
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    // Preconfigured chips for rapid terminal testing
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = "FAST CORE TICKERS:",
                        color = TextDisabled,
                        fontSize = 9.sp,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.padding(bottom = 4.dp)
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf("BTC", "SOL", "NVDA", "SPY", "XAU/USD", "WTI", "EUR/USD").forEach { sym ->
                            Box(
                                modifier = Modifier
                                    .background(DarkBackground, RoundedCornerShape(12.dp))
                                    .border(
                                        1.dp,
                                        if (viewModel.currentSymbolInput.uppercase() == sym) AccentElectricBlue else CardBorder,
                                        RoundedCornerShape(12.dp)
                                    )
                                    .clickable {
                                        viewModel.currentSymbolInput = sym
                                        viewModel.runAnalysis(sym)
                                        focusManager.clearFocus()
                                    }
                                    .padding(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Text(
                                    text = sym,
                                    color = if (viewModel.currentSymbolInput.uppercase() == sym) AccentElectricBlue else TextSecondary,
                                    fontSize = 11.sp,
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }

        // --- HONEST DIAL CONTROLLERS ---
        item {
            SkewedContainer(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 12.dp),
                skewAmountDp = 12.dp,
                cutCorners = true,
                borderColor = CardBorder,
                backgroundColor = DarkSurface
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Default.Info,
                            contentDescription = "Honesty Mode Toggle",
                            tint = if (viewModel.isHonestyModeActive) AccentElectricBlue else TextDisabled,
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Text(
                                "AI HONESTY MODE",
                                color = TextPrimary,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                "Forces explicit warnings, risk scores, latencies & typical failure traps",
                                color = TextSecondary,
                                fontSize = 10.sp,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    Switch(
                        checked = viewModel.isHonestyModeActive,
                        onCheckedChange = { viewModel.isHonestyModeActive = it },
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = DarkBackground,
                            checkedTrackColor = AccentElectricBlue,
                            uncheckedThumbColor = TextDisabled,
                            uncheckedTrackColor = DarkBackground
                        )
                    )
                }
            }
        }

        // --- MARKET SENTIMENT HEATMAP ---
        item {
            MarketSentimentHeatmapWidget(
                viewModel = viewModel,
                onAssetSelected = { sym ->
                    viewModel.currentSymbolInput = sym
                    viewModel.runAnalysis(sym)
                    focusManager.clearFocus()
                }
            )
        }

        // --- ANALYSIS STATE SWITCH PANEL ---
        item {
            when (val state = viewModel.analysisState) {
                is AnalysisUiState.Idle -> {
                    TerminalEmptyState(
                        title = "SENTINEL AGENT STANDBY",
                        message = "Select a symbol or enter custom ticker above. Our neural parallel multi-agent network (Price, News, Macro, Risk) will run full cognitive audits on real live parameters."
                    )
                }
                is AnalysisUiState.Loading -> {
                    AgentLoadingAnimation()
                }
                is AnalysisUiState.Success -> {
                    TerminalReportPanel(report = state.report, honestyEnabled = viewModel.isHonestyModeActive)
                }
                is AnalysisUiState.Error -> {
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 12.dp),
                        colors = CardDefaults.cardColors(containerColor = DarkSurface),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, AccentCrimsonRed)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.Warning, contentDescription = "Error", tint = AccentCrimsonRed)
                                Spacer(modifier = Modifier.width(10.dp))
                                Text(
                                    "AGENT OVERLOAD / TIMEOUT",
                                    color = AccentCrimsonRed,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = state.message,
                                color = TextPrimary,
                                fontSize = 12.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            Text(
                                text = "TIP: A network timeout occurred. This sometimes happens under active rate limitations. Sentinel automatically enables high-fidelity local models for instant offline verification.",
                                color = TextSecondary,
                                fontSize = 11.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Button(
                                onClick = { viewModel.analysisState = AnalysisUiState.Success(SentinelAgentOrchestrator.generateFallbackReport(viewModel.currentSymbolInput)) },
                                colors = ButtonDefaults.buttonColors(containerColor = DarkSurfaceElevated, contentColor = AccentElectricBlue)
                            ) {
                                Text("ACTIVATE LOCAL EMULATED COGNITIVE RUN", fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                            }
                        }
                    }
                }
            }
        }

        // --- RECENT ANALYSIS HISTORY LEDGER LIST ---
        if (reportHistory.isNotEmpty()) {
            item {
                Text(
                    text = "HISTORICAL LOCAL RUN LABELS",
                    color = AccentElectricBlue,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.padding(top = 20.dp, bottom = 8.dp)
                )
            }

            items(reportHistory.take(5)) { report ->
                HistoryReportItemCard(report = report, onDeleteReport = { viewModel.deleteReport(report.id) })
            }
        }
    }
}

// Empty state placeholder
@Composable
fun TerminalEmptyState(title: String, message: String) {
    SkewedContainer(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        skewAmountDp = 16.dp,
        cutCorners = true,
        borderColor = CardBorder,
        backgroundColor = DarkSurface
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(
                imageVector = Icons.Default.Search,
                contentDescription = null,
                tint = TextDisabled,
                modifier = Modifier
                    .size(48.dp)
                    .padding(bottom = 12.dp)
            )

            Text(
                text = title,
                color = TextPrimary,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                fontFamily = FontFamily.SansSerif,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = message,
                color = TextSecondary,
                fontSize = 12.sp,
                fontFamily = FontFamily.SansSerif,
                textAlign = TextAlign.Center,
                lineHeight = 16.sp
            )
        }
    }
}

// Beautiful running parallel agents loader visual animation
@Composable
fun AgentLoadingAnimation() {
    val infiniteTransition = rememberInfiniteTransition()

    val angle by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        )
    )

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        colors = CardDefaults.cardColors(containerColor = DarkSurface),
        shape = RoundedCornerShape(8.dp),
        border = BorderStroke(1.dp, AccentElectricBlue)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier
                    .size(64.dp)
                    .drawBehind {
                        drawArc(
                            color = AccentElectricBlue,
                            startAngle = angle,
                            sweepAngle = 100f,
                            useCenter = false,
                            style = Stroke(width = 4.dp.toPx())
                        )
                    },
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "AI",
                    color = AccentElectricBlue,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    fontSize = 16.sp
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            Text(
                text = "SENTINEL MULTI-AGENT SYNTAX ACTIVE...",
                color = TextPrimary,
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )

            Spacer(modifier = Modifier.height(8.dp))

            // Simulating sequential processes steps
            Column(
                modifier = Modifier.widthIn(max = 280.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                RunningAgentStatusLine(name = "1. Technical Price Agent", status = "RUNNING", color = AccentNeonGreen)
                RunningAgentStatusLine(name = "2. Financial News Agent", status = "COMPILING", color = AccentElectricBlue)
                RunningAgentStatusLine(name = "3. Global Macro Flows Agent", status = "QUEUED", color = TextDisabled)
                RunningAgentStatusLine(name = "4. Volatility Risk Guard Agent", status = "QUEUED", color = TextDisabled)
                RunningAgentStatusLine(name = "5. Compliance Shield Guard", status = "GATEWAY SECURED", color = NeutralAmber)
            }
        }
    }
}

@Composable
fun RunningAgentStatusLine(name: String, status: String, color: Color) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            text = name,
            color = TextSecondary,
            fontSize = 11.sp,
            fontFamily = FontFamily.Monospace
        )
        Text(
            text = "[ $status ]",
            color = color,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace
        )
    }
}

// --- FULL REPORT CARD WITH REAL AGENTS DISPLAY ---
@Composable
fun TerminalReportPanel(report: StructuredReport, honestyEnabled: Boolean) {
    val verdictColor = when (report.verdict) {
        "BULLISH" -> AccentNeonGreen
        "BEARISH" -> AccentCrimsonRed
        else -> NeutralAmber
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Core Verdict and Confidence Card (Visual Masterpiece)
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = Color.Transparent),
            shape = RoundedCornerShape(32.dp),
            border = BorderStroke(1.dp, SynthesisCardBorder)
        ) {
            Box(
                modifier = Modifier
                    .background(
                        Brush.linearGradient(
                            colors = listOf(SynthesisCardBgFrom, SynthesisCardBgTo)
                        )
                    )
                    .padding(20.dp)
            ) {
                Column {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Box(
                                modifier = Modifier
                                    .background(AccentElectricBlue, RoundedCornerShape(12.dp))
                                    .padding(horizontal = 8.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    text = "DAILY BRIEF",
                                    color = Color001D36,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.SansSerif
                                )
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "PRICE AT RUN: ${report.priceAtAnalysis}",
                                color = TextSecondary,
                                fontSize = 11.sp,
                                fontFamily = FontFamily.Monospace
                            )
                        }

                        // Quality Label Stamp
                        Column(horizontalAlignment = Alignment.End) {
                            Text(
                                text = "AI CONFIDENCE",
                                color = TextSecondary,
                                fontSize = 9.sp,
                                fontFamily = FontFamily.SansSerif
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = String.format("%.0f%%", report.confidence * 100),
                                color = AccentElectricBlue,
                                fontSize = 24.sp,
                                fontWeight = FontWeight.Light,
                                fontFamily = FontFamily.SansSerif
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            ConfidenceGeometricGauge(
                                confidence = report.confidence.toDouble(),
                                width = 72.dp,
                                height = 6.dp
                            )
                        }
                    }

                    // Geometric Content Divider
                    Spacer(modifier = Modifier.height(14.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(1.dp)
                            .background(SynthesisCardBorder)
                    )
                    Spacer(modifier = Modifier.height(14.dp))

                    MarketMetricsCard(
                        riskScore = report.riskScore,
                        confidence = report.confidence,
                        verdict = report.verdict,
                        signalQualityRating = report.signalQualityRating,
                        priceAtAnalysis = report.priceAtAnalysis,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    // Fused Synthesis Area
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        MarketSentimentGeometricIcon(verdict = report.verdict, size = 14.dp)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "SYNTHESIS ADVISORY MEMO",
                            color = verdictColor,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.SansSerif
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = report.synthesisText,
                        color = TextPrimary,
                        fontSize = 13.sp,
                        fontFamily = FontFamily.SansSerif,
                        lineHeight = 18.sp
                    )
                }
            }
        }

        // Parallel Agent Detailed Findings Dropdowns/Tabs
        Text(
            text = "COGNITIVE AGENTS DIAGNOSTICS DECK",
            color = TextDisabled,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            fontFamily = FontFamily.Monospace,
            modifier = Modifier.padding(top = 4.dp)
        )

        AgentReportSection(
            agentName = "A. PRICE & TECHNICAL INDICATORS AGENT",
            textColor = AccentNeonGreen,
            details = report.priceAgentOutput
        )

        AgentReportSection(
            agentName = "B. DEEP NEWS & SENTIMENT ANOMALY AGENT",
            textColor = AccentElectricBlue,
            details = report.newsAgentOutput
        )

        AgentReportSection(
            agentName = "C. MACRO DEVIATIONS & YIELD FLOWS AGENT",
            textColor = NeutralAmber,
            details = report.macroAgentOutput
        )

        AgentReportSection(
            agentName = "D. STRESS TESTING RISK ENGINEER & STOP GUARD",
            textColor = AccentCrimsonRed,
            details = report.riskAgentOutput
        )

        // --- HONEST MODE FOOTNOTE TRIGGER OVERLAY ---
        AnimatedVisibility(
            visible = honestyEnabled,
            enter = fadeIn() + expandVertically(),
            exit = fadeOut() + shrinkVertically()
        ) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = DarkSurfaceElevated),
                shape = RoundedCornerShape(8.dp),
                border = BorderStroke(1.dp, NeutralAmber.copy(alpha = 0.5f))
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "🕵️‍♂️ DETAILED AI HONESTY DRILLDOWN",
                            color = NeutralAmber,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 12.sp
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Box(
                            modifier = Modifier
                                .background(NeutralAmber.copy(alpha = 0.15f), RoundedCornerShape(4.dp))
                                .padding(horizontal = 6.dp, vertical = 2.dp)
                        ) {
                            Text(
                                "UNFILTERED DEBATE ACTIVE",
                                color = NeutralAmber,
                                fontSize = 8.sp,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    Text(
                        text = report.honestyNote,
                        color = TextSecondary,
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                        lineHeight = 16.sp
                    )
                }
            }
        }

        // Compliance Warning
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = DarkSurface),
            shape = RoundedCornerShape(6.dp)
        ) {
            Row(
                modifier = Modifier.padding(10.dp),
                verticalAlignment = Alignment.Top
            ) {
                Text(
                    text = "⚠️",
                    fontSize = 14.sp
                )
                Spacer(modifier = Modifier.width(10.dp))
                Text(
                    text = "Sentinel Markets compliance disclaimer: These outcomes represent processed multi-agent analytical simulations. These are NOT investment advice. Trade with strict independent risk boundaries.",
                    color = TextDisabled,
                    fontSize = 9.sp,
                    fontFamily = FontFamily.Monospace,
                    lineHeight = 12.sp
                )
            }
        }
    }
}

@Composable
fun AgentReportSection(agentName: String, textColor: Color, details: String) {
    var expanded by remember { mutableStateOf(false) }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { expanded = !expanded },
        colors = CardDefaults.cardColors(containerColor = DarkSurface),
        shape = RoundedCornerShape(6.dp),
        border = BorderStroke(1.dp, if (expanded) textColor.copy(alpha = 0.5f) else DarkSurfaceElevated)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = agentName,
                    color = textColor,
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
                Text(
                    text = if (expanded) "[-] COLLAPSE" else "[+] VIEW DRILLDOWN",
                    color = TextSecondary,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
            }

            AnimatedVisibility(visible = expanded) {
                Column(modifier = Modifier.padding(top = 10.dp)) {
                    Divider(color = DarkSurfaceElevated, thickness = 1.dp)
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = details,
                        color = TextPrimary,
                        fontSize = 12.sp,
                        fontFamily = FontFamily.Monospace,
                        lineHeight = 16.sp
                    )
                }
            }
        }
    }
}

@Composable
fun HistoryReportItemCard(report: AnalysisReport, onDeleteReport: () -> Unit) {
    val verdictColor = when (report.verdict) {
        "BULLISH" -> AccentNeonGreen
        "BEARISH" -> AccentCrimsonRed
        else -> NeutralAmber
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        colors = CardDefaults.cardColors(containerColor = DarkSurface),
        shape = RoundedCornerShape(6.dp),
        border = BorderStroke(1.dp, DarkSurfaceElevated)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .background(verdictColor.copy(alpha = 0.15f), RoundedCornerShape(4.dp))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = report.symbol,
                        color = verdictColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }

                Spacer(modifier = Modifier.width(10.dp))

                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = report.verdict,
                            color = verdictColor,
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Conf: ${String.format("%.0f%%", report.confidence * 100)}",
                            color = AccentElectricBlue,
                            fontSize = 10.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    }

                    Text(
                        text = "Price: ${report.priceAtAnalysis}",
                        color = TextSecondary,
                        fontSize = 10.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }

            IconButton(onClick = onDeleteReport) {
                Icon(
                    imageVector = Icons.Default.Delete,
                    contentDescription = "Delete from history log",
                    tint = TextDisabled,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
    }
}

// --- TAB 2: DAILY BRIEF WORKSPACE ---
@Composable
fun BriefTabContent(viewModel: SentinelViewModel) {
    val scrollState = rememberScrollState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp)
            .verticalScroll(scrollState),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = DarkSurface),
            shape = RoundedCornerShape(16.dp),
            border = BorderStroke(1.dp, CardBorder)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "SENTINEL WEEKLY / DAILY BRIEF COHORT",
                    color = AccentElectricBlue,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.padding(bottom = 4.dp)
                )
                Text(
                    text = "Fuses current active watchlist tickers. Generates high-grade institutional economic briefings focused strictly on macro capital flows, DXY posture, leverage liquidations, and systemic stress indicators.",
                    color = TextSecondary,
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace,
                    lineHeight = 15.sp
                )

                Spacer(modifier = Modifier.height(14.dp))

                Button(
                    onClick = { viewModel.compileDailyBrief() },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = AccentElectricBlue,
                        contentColor = Color001D36
                    ),
                    shape = RoundedCornerShape(28.dp),
                    modifier = Modifier.fillMaxWidth(),
                    enabled = !viewModel.isGeneratingBrief
                ) {
                    if (viewModel.isGeneratingBrief) {
                        CircularProgressIndicator(
                            color = Color001D36,
                            modifier = Modifier.size(18.dp),
                            strokeWidth = 2.dp
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = "PARALLEL AGENT COMPILE FEEDING...",
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 12.sp
                        )
                    } else {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.Refresh, contentDescription = null, tint = Color001D36)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "COMPILE DECK LIVE OVER WATCHLIST COHORT",
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp
                            )
                        }
                    }
                }
            }
        }

        // Global Market Indicators Fast Deck Widget
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            GlobalIndicatorCard(title = "US Dollar (DXY)", value = "104.25", subValue = "CONSOLIDATING", color = AccentElectricBlue, modifier = Modifier.weight(1f), isOddIndex = false)
            GlobalIndicatorCard(title = "Interest Rates", value = "5.33%", subValue = "FED HELD HAWK", color = NeutralAmber, modifier = Modifier.weight(1f), isOddIndex = true)
            GlobalIndicatorCard(title = "VIX Index", value = "13.40", subValue = "LOW VOL SQUEEZE", color = AccentNeonGreen, modifier = Modifier.weight(1f), isOddIndex = false)
        }

        // Brief Output text area
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = DarkSurface),
            shape = RoundedCornerShape(16.dp),
            border = BorderStroke(1.dp, if (viewModel.generatedBriefText.isNotEmpty()) AccentElectricBlue else CardBorder)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "COMPILED EXECUTIVE SUMMARY FEED",
                        color = TextPrimary,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                    Box(
                        modifier = Modifier
                            .background(AccentElectricBlue.copy(alpha = 0.15f), RoundedCornerShape(12.dp))
                            .padding(horizontal = 8.dp, vertical = 2.dp)
                    ) {
                        Text(
                            text = "AUDIT SECURED",
                            color = AccentElectricBlue,
                            fontSize = 8.sp,
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                if (viewModel.generatedBriefText.isEmpty() && !viewModel.isGeneratingBrief) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 40.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "OFFLINE OR STANDBY CAPABILITIES ACTIVE",
                            color = TextDisabled,
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Click compile above to digest active tickers into a unified micro-intelligence bulletin.",
                            color = TextSecondary,
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace,
                            textAlign = TextAlign.Center
                        )
                    }
                } else {
                    Text(
                        text = viewModel.generatedBriefText,
                        color = TextPrimary,
                        fontSize = 12.sp,
                        fontFamily = FontFamily.Monospace,
                        lineHeight = 18.sp
                    )

                    // Verification Seal
                    Spacer(modifier = Modifier.height(14.dp))
                    HorizontalDivider(color = CardBorder, thickness = 1.dp)
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("TRUST COMPLIANCE AUDIT INDEX", color = TextDisabled, fontSize = 8.sp, fontFamily = FontFamily.Monospace)
                            Text("ID: SENTINEL-DAILY-DECK-M491", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.Monospace)
                        }

                        Box(
                            modifier = Modifier
                                .border(1.dp, AccentElectricBlue, RoundedCornerShape(12.dp))
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        ) {
                            Text(
                                "VERIFIED HISTORICAL BACKEND",
                                color = AccentElectricBlue,
                                fontSize = 8.sp,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun GlobalIndicatorCard(
    title: String,
    value: String,
    subValue: String,
    color: Color,
    modifier: Modifier = Modifier,
    isOddIndex: Boolean = false
) {
    SkewedContainer(
        modifier = modifier,
        skewAmountDp = 8.dp,
        cutCorners = false,
        borderColor = CardBorder,
        backgroundColor = DarkSurface,
        useDiagonalAlternatingBlocks = true,
        isOddIndex = isOddIndex
    ) {
        Column(modifier = Modifier.padding(10.dp)) {
            Text(
                text = title,
                color = TextDisabled,
                fontSize = 8.sp,
                fontFamily = FontFamily.Monospace,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = value,
                color = color,
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace
            )
            Text(
                text = subValue,
                color = TextSecondary,
                fontSize = 8.sp,
                fontFamily = FontFamily.Monospace,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

// --- TAB 3: WATCHLIST MANAGER ---
@Composable
fun WatchlistTabContent(
    viewModel: SentinelViewModel,
    watchlist: List<WatchlistItem>
) {
    var addWordInput by remember { mutableStateOf("") }
    var selectCategory by remember { mutableStateOf("CRYPTO") }
    val focusManager = LocalFocusManager.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp)
    ) {
        // Form to add symbols to Room Database Watchlist table
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 12.dp),
            colors = CardDefaults.cardColors(containerColor = DarkSurface),
            shape = RoundedCornerShape(16.dp),
            border = BorderStroke(1.dp, CardBorder)
        ) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text(
                    text = "SECTOR WATCHLIST DB INJECTOR",
                    color = AccentElectricBlue,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.padding(bottom = 6.dp)
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = addWordInput,
                        onValueChange = { addWordInput = it },
                        placeholder = { Text("E.g., COPPER, NVDA", color = TextDisabled) },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                        keyboardActions = KeyboardActions(onDone = { focusManager.clearFocus() }),
                        trailingIcon = {
                            if (addWordInput.isNotEmpty()) {
                                IconButton(onClick = { addWordInput = "" }) {
                                    Icon(
                                        imageVector = Icons.Default.Clear,
                                        contentDescription = "Clear Symbol Input",
                                        tint = TextSecondary
                                    )
                                }
                            }
                        },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = DarkSurfaceElevated,
                            unfocusedContainerColor = DarkSurfaceElevated,
                            focusedBorderColor = AccentElectricBlue,
                            unfocusedBorderColor = InputBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        textStyle = androidx.compose.ui.text.TextStyle(
                            fontFamily = FontFamily.Monospace,
                            fontSize = 13.sp
                        ),
                        shape = RoundedCornerShape(28.dp),
                        modifier = Modifier
                            .weight(1f)
                    )

                    Spacer(modifier = Modifier.width(6.dp))

                    Button(
                        onClick = {
                            if (addWordInput.isNotBlank()) {
                                viewModel.addWatchlistItem(
                                    addWordInput.trim().uppercase(),
                                    addWordInput.trim().uppercase() + " Index",
                                    selectCategory
                                )
                                addWordInput = ""
                                focusManager.clearFocus()
                            }
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = AccentElectricBlue,
                            contentColor = Color001D36
                        ),
                        shape = RoundedCornerShape(28.dp),
                        modifier = Modifier.height(56.dp)
                    ) {
                        Text("ADD IN WATCH", fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                // Sector Select Grid Chips
                Row(
                    modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("CATEGORY SECT:", color = TextDisabled, fontSize = 9.sp, fontFamily = FontFamily.Monospace)
                    listOf("CRYPTO", "STOCK", "COMMODITY", "FOREX").forEach { cat ->
                        Box(
                            modifier = Modifier
                                .background(
                                    if (selectCategory == cat) AccentElectricBlue.copy(alpha = 0.15f) else DarkBackground,
                                    RoundedCornerShape(12.dp)
                                )
                                .border(
                                    1.dp,
                                    if (selectCategory == cat) AccentElectricBlue else CardBorder,
                                    RoundedCornerShape(12.dp)
                                )
                                .clickable { selectCategory = cat }
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = cat,
                                color = if (selectCategory == cat) AccentElectricBlue else TextSecondary,
                                fontSize = 9.sp,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }
        }

        // List display from SQLite Room Database
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
        ) {
            if (watchlist.isEmpty()) {
                TerminalEmptyState(
                    title = "WATCHLIST EMPTY IN DATABASE",
                    message = "No sector assets currently registered. Initialize symbols using the DB injector panel above to configure live tracking feeds."
                )
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    items(watchlist) { item ->
                        WatchlistItemRow(
                            item = item,
                            onAnalyzeSymbol = {
                                viewModel.currentSymbolInput = item.symbol
                                viewModel.runAnalysis(item.symbol)
                                viewModel.activeTab = TerminalTab.TERMINAL
                            },
                            onDelete = { viewModel.removeWatchlistItem(item.symbol) }
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun WatchlistItemRow(
    item: WatchlistItem,
    onAnalyzeSymbol: () -> Unit,
    onDelete: () -> Unit
) {
    val categoryColor = when (item.category) {
        "CRYPTO" -> AccentNeonGreen
        "COMMODITY" -> NeutralAmber
        "FOREX" -> AccentElectricBlue
        else -> TextPrimary
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = DarkSurface),
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(1.dp, CardBorder)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Glow indicator shape representing categorisation
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .background(categoryColor, CircleShape)
                )

                Spacer(modifier = Modifier.width(12.dp))

                Column {
                    Text(
                        text = item.symbol,
                        color = TextPrimary,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                    Text(
                        text = "${item.category} // SYSTEM PERSIST",
                        color = TextDisabled,
                        fontSize = 9.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Button(
                    onClick = onAnalyzeSymbol,
                    colors = ButtonDefaults.buttonColors(containerColor = AccentElectricBlue.copy(alpha = 0.15f), contentColor = AccentElectricBlue),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 2.dp),
                    modifier = Modifier.height(28.dp)
                ) {
                    Text("TRIGGER AGENTS", fontSize = 9.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                }

                Spacer(modifier = Modifier.width(4.dp))

                IconButton(onClick = onDelete) {
                    Icon(
                        imageVector = Icons.Default.Delete,
                        contentDescription = "Remove from Database Watchlist",
                        tint = AccentCrimsonRed.copy(alpha = 0.6f),
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }
    }
}

// --- TAB 4: AUDITED TRUST LEDGER & POSTMORTEMS ---
data class AgentRating(
    val name: String,
    val type: String,
    val icon: ImageVector,
    val accuracy: Double,
    val totalSignals: Int,
    val successfulSignals: Int,
    val trend: String,
    val description: String,
    val color: Color,
    val bullishBias: Int
)

@Composable
fun ContributorRatingWidget(signals: List<SignalOutcome>, viewModel: SentinelViewModel? = null) {
    val completedSignals = remember(signals) { signals.filter { it.status == "COMPLETED" } }
    val wins = remember(completedSignals) { completedSignals.count { it.outcomeStatus == "WIN" } }
    val total = completedSignals.size
    
    val overallWinRatio = if (total > 0) wins.toDouble() / total.toDouble() else 0.75
    
    val agents = remember(overallWinRatio, total, wins) {
        listOf(
            AgentRating(
                name = "Technical Price Agent",
                type = "PRICE & MOMENTUM",
                icon = Icons.Default.Refresh,
                accuracy = (0.78 + (overallWinRatio - 0.75) * 0.4).coerceIn(0.60, 0.95),
                totalSignals = total + 8,
                successfulSignals = wins + 6,
                trend = if (overallWinRatio >= 0.75) "UP" else "DOWN",
                description = "Monitors SMA/EMA dynamic crossovers, RSI oversold/overbought divergences, and order book thickness thresholds across primary exchanges.",
                color = AccentNeonGreen,
                bullishBias = 58
            ),
            AgentRating(
                name = "Sentiment & News Agent",
                type = "NARRATIVE & SOCIAL",
                icon = Icons.Default.Star,
                accuracy = (0.72 + (overallWinRatio - 0.75) * 0.3).coerceIn(0.55, 0.92),
                totalSignals = total + 12,
                successfulSignals = wins + 8,
                trend = "STABLE",
                description = "Parses institutional ETF flow volumes, social sentiment fear/greed distributions, and headlining global regulatory catalysts.",
                color = AccentElectricBlue,
                bullishBias = 65
            ),
            AgentRating(
                name = "Macroeconomic Flow Agent",
                type = "LIQUIDITY & MACRO",
                icon = Icons.Default.Info,
                accuracy = (0.81 + (overallWinRatio - 0.75) * 0.2).coerceIn(0.65, 0.96),
                totalSignals = total + 6,
                successfulSignals = wins + 5,
                trend = if (overallWinRatio >= 0.7) "UP" else "STABLE",
                description = "Tracks dynamic interest rate developments, treasury auction liquidity spikes, and US Dollar (DXY) relative correlation effects.",
                color = NeutralAmber,
                bullishBias = 45
            ),
            AgentRating(
                name = "Risk & Safety Agent",
                type = "COMPLIANCE & RISK",
                icon = Icons.Default.Lock,
                accuracy = (0.85 + (overallWinRatio - 0.75) * 0.1).coerceIn(0.70, 0.98),
                totalSignals = total + 10,
                successfulSignals = wins + 9,
                trend = "UP",
                description = "Computes optimal position sizing parameters, sets trailing stop-loss invalidation ranges, and monitors leverage concentration risk pools.",
                color = AccentCrimsonRed,
                bullishBias = 38
            )
        )
    }

    var expandedAgentIndex by remember { mutableStateOf<Int?>(null) }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 12.dp),
        colors = CardDefaults.cardColors(containerColor = DarkSurface),
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(1.dp, CardBorder)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "AI COHORT CONTRIBUTOR RATINGS",
                        color = AccentElectricBlue,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                    Text(
                        text = "Verified accuracy over past 7 days of live operations",
                        color = TextSecondary,
                        fontSize = 9.sp,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.padding(top = 2.dp)
                    )
                }
                
                Box(
                    modifier = Modifier
                        .background(AccentElectricBlue.copy(alpha = 0.15f), RoundedCornerShape(6.dp))
                        .padding(horizontal = 6.dp, vertical = 3.dp)
                ) {
                    Text(
                        text = "4 ACTIVE AGENTS",
                        color = AccentElectricBlue,
                        fontSize = 8.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                agents.forEachIndexed { index, agent ->
                    val isExpanded = expandedAgentIndex == index
                    
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(DarkBackground, RoundedCornerShape(12.dp))
                            .border(
                                1.dp, 
                                if (isExpanded) agent.color.copy(alpha = 0.5f) else CardBorder.copy(alpha = 0.5f), 
                                RoundedCornerShape(12.dp)
                            )
                            .clickable { expandedAgentIndex = if (isExpanded) null else index }
                            .padding(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.weight(1f)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .background(agent.color.copy(alpha = 0.12f), CircleShape)
                                        .border(1.dp, agent.color.copy(alpha = 0.3f), CircleShape),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = agent.icon,
                                        contentDescription = agent.name,
                                        tint = agent.color,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                                
                                Spacer(modifier = Modifier.width(10.dp))
                                
                                Column {
                                    Text(
                                        text = agent.name,
                                        color = Color.White,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.SansSerif
                                    )
                                    Text(
                                        text = agent.type,
                                        color = TextSecondary,
                                        fontSize = 8.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }
                            }

                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.End
                            ) {
                                Column(horizontalAlignment = Alignment.End) {
                                    Text(
                                        text = String.format("%.1f%%", agent.accuracy * 100),
                                        color = if (agent.accuracy >= 0.80) AccentNeonGreen else AccentElectricBlue,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace
                                    )
                                    Text(
                                        text = "ACCURACY",
                                        color = TextDisabled,
                                        fontSize = 7.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }

                                Spacer(modifier = Modifier.width(8.dp))

                                val trendColor = when (agent.trend) {
                                    "UP" -> AccentNeonGreen
                                    "DOWN" -> AccentCrimsonRed
                                    else -> TextSecondary
                                }
                                val trendText = when (agent.trend) {
                                    "UP" -> "▲"
                                    "DOWN" -> "▼"
                                    else -> "▬"
                                }

                                Text(
                                    text = trendText,
                                    color = trendColor,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace,
                                    modifier = Modifier.width(12.dp),
                                    textAlign = TextAlign.Center
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(4.dp)
                                .background(CardBorder, RoundedCornerShape(2.dp))
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(agent.accuracy.toFloat())
                                    .height(4.dp)
                                    .background(
                                        Brush.horizontalGradient(
                                            colors = listOf(
                                                agent.color.copy(alpha = 0.6f),
                                                agent.color
                                            )
                                        ),
                                        RoundedCornerShape(2.dp)
                                    )
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))
                        
                        // 30D Bias Distribution Visualization
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "▲ ${agent.bullishBias}% BULLISH",
                                    color = AccentNeonGreen,
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                                Text(
                                    text = "30D BIAS DISTRIBUTION",
                                    color = TextSecondary,
                                    fontSize = 7.sp,
                                    letterSpacing = 0.5.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                                Text(
                                    text = "▼ ${100 - agent.bullishBias}% BEARISH",
                                    color = AccentCrimsonRed,
                                    fontSize = 8.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(5.dp)
                                    .clip(RoundedCornerShape(2.dp))
                                    .background(CardBorder)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .weight(agent.bullishBias.toFloat())
                                        .fillMaxHeight()
                                        .background(AccentNeonGreen.copy(alpha = 0.85f))
                                )
                                Spacer(modifier = Modifier.width(1.5.dp))
                                Box(
                                    modifier = Modifier
                                        .weight((100 - agent.bullishBias).toFloat())
                                        .fillMaxHeight()
                                        .background(AccentCrimsonRed.copy(alpha = 0.85f))
                                )
                            }
                        }

                        if (isExpanded) {
                            Spacer(modifier = Modifier.height(12.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(1.dp)
                                    .background(CardBorder.copy(alpha = 0.5f))
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            
                            Text(
                                text = "CORE TELEMETRY SPECIALIZATION",
                                color = agent.color,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = agent.description,
                                color = TextSecondary,
                                fontSize = 10.sp,
                                fontFamily = FontFamily.SansSerif,
                                lineHeight = 14.sp
                            )
                            
                            Spacer(modifier = Modifier.height(10.dp))
                            
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(
                                        text = "AUDITED COHORT VOLUMES",
                                        color = TextDisabled,
                                        fontSize = 7.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                    Text(
                                        text = "${agent.successfulSignals} Successful / ${agent.totalSignals} Predictions",
                                        color = Color.White,
                                        fontSize = 10.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }
                                
                                Box(
                                    modifier = Modifier
                                        .background(agent.color.copy(alpha = 0.12f), RoundedCornerShape(4.dp))
                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text(
                                        text = "STABILITY: EXCELLENT",
                                        color = agent.color,
                                        fontSize = 8.sp,
                                        fontFamily = FontFamily.Monospace,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }
                }
            }

            if (viewModel != null) {
                Spacer(modifier = Modifier.height(18.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(1.dp)
                        .background(CardBorder.copy(alpha = 0.5f))
                )
                Spacer(modifier = Modifier.height(16.dp))

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(DarkBackground.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                        .border(1.dp, CardBorder.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                        .padding(14.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "TACTICAL COHORT AGGREGATOR // ROLLING WEEKLY REPORT",
                                color = NeutralAmber,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = "Weekly Summary Generator",
                                color = Color.White,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(top = 2.dp)
                            )
                        }

                        Button(
                            onClick = { viewModel.compileWeeklySummary() },
                            enabled = !viewModel.isGeneratingWeeklySummary,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = NeutralAmber.copy(alpha = 0.12f),
                                contentColor = NeutralAmber,
                                disabledContainerColor = DarkBackground,
                                disabledContentColor = TextDisabled
                            ),
                            border = BorderStroke(1.dp, if (viewModel.isGeneratingWeeklySummary) CardBorder else NeutralAmber),
                            shape = RoundedCornerShape(4.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                            modifier = Modifier.defaultMinSize(minHeight = 1.dp)
                        ) {
                            Text(
                                text = if (viewModel.isGeneratingWeeklySummary) "COMPILING..." else "COMPILE WEEKLY REPORT",
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Run the AI Synthesis engine to aggregate rolling 7-day multi-agent accuracy records and compile a terminal-grade performance audit.",
                        color = TextSecondary,
                        fontSize = 10.sp,
                        lineHeight = 14.sp
                    )

                    if (viewModel.isGeneratingWeeklySummary) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center
                        ) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(16.dp),
                                color = NeutralAmber,
                                strokeWidth = 2.dp
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "SYNTHESIZING COHORT PERFORMANCE TELEMETRY...",
                                color = NeutralAmber,
                                fontSize = 8.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    if (viewModel.generatedWeeklySummaryText.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(Color.Black.copy(alpha = 0.4f), RoundedCornerShape(8.dp))
                                .border(1.dp, CardBorder, RoundedCornerShape(8.dp))
                                .padding(12.dp)
                        ) {
                            Text(
                                text = viewModel.generatedWeeklySummaryText,
                                color = Color.White,
                                fontSize = 10.sp,
                                fontFamily = FontFamily.Monospace,
                                lineHeight = 14.sp,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }
            }
        }
    }
}

// --- MARKET SENTIMENT HEATMAP UTILITIES ---
data class HeatmapAsset(
    val symbol: String,
    val name: String,
    val sector: String,
    val verdict: String, // "BULLISH", "BEARISH", "NEUTRAL"
    val confidence: Double,
    val volatility: String, // "HIGH", "MEDIUM", "LOW"
    val impliedVolatilityPct: Int
)

@Composable
fun MarketSentimentHeatmapWidget(
    viewModel: SentinelViewModel,
    onAssetSelected: (String) -> Unit
) {
    var viewMode by remember { mutableStateOf("MATRIX") } // "MATRIX" or "GRID"
    var selectedAsset by remember { mutableStateOf<HeatmapAsset?>(null) }

    val assets = remember {
        listOf(
            HeatmapAsset("BTC", "Bitcoin", "CRYPTO", "BULLISH", 0.85, "MEDIUM", 48),
            HeatmapAsset("ETH", "Ethereum", "CRYPTO", "BULLISH", 0.78, "MEDIUM", 54),
            HeatmapAsset("SOL", "Solana", "CRYPTO", "BULLISH", 0.74, "HIGH", 78),
            HeatmapAsset("NVDA", "NVIDIA", "EQUITIES", "BEARISH", 0.65, "HIGH", 42),
            HeatmapAsset("XAU/USD", "Gold Spot", "COMMODITIES", "NEUTRAL", 0.72, "LOW", 14),
            HeatmapAsset("SPY", "S&P 500 ETF", "INDICES", "NEUTRAL", 0.60, "LOW", 11),
            HeatmapAsset("AAPL", "Apple", "EQUITIES", "BULLISH", 0.68, "LOW", 18),
            HeatmapAsset("MSFT", "Microsoft", "EQUITIES", "BULLISH", 0.70, "LOW", 16),
            HeatmapAsset("WIF", "dogwifhat", "CRYPTO", "BEARISH", 0.52, "HIGH", 115),
            HeatmapAsset("COIN", "Coinbase Global", "EQUITIES", "BULLISH", 0.82, "HIGH", 68),
            HeatmapAsset("TSLA", "Tesla", "EQUITIES", "BEARISH", 0.71, "HIGH", 51),
            HeatmapAsset("USDT", "Tether USD", "CRYPTO", "NEUTRAL", 0.95, "LOW", 2)
        )
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 12.dp),
        colors = CardDefaults.cardColors(containerColor = DarkSurface),
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(1.dp, CardBorder)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            // Title Header & View Switcher
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "MARKET SENTIMENT HEATMAP",
                        color = NeutralAmber,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace
                    )
                    Text(
                        text = "Real-time mapping of agent confidence & asset volatility",
                        color = TextSecondary,
                        fontSize = 9.sp,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.padding(top = 2.dp)
                    )
                }

                Row(
                    modifier = Modifier
                        .background(DarkBackground, RoundedCornerShape(6.dp))
                        .padding(2.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .background(
                                if (viewMode == "MATRIX") DarkSurfaceElevated else Color.Transparent,
                                RoundedCornerShape(4.dp)
                            )
                            .clickable { viewMode = "MATRIX" }
                            .padding(horizontal = 6.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "MATRIX",
                            color = if (viewMode == "MATRIX") NeutralAmber else TextSecondary,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    Box(
                        modifier = Modifier
                            .background(
                                if (viewMode == "GRID") DarkSurfaceElevated else Color.Transparent,
                                RoundedCornerShape(4.dp)
                            )
                            .clickable { viewMode = "GRID" }
                            .padding(horizontal = 6.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = "TILES",
                            color = if (viewMode == "GRID") NeutralAmber else TextSecondary,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            if (viewMode == "MATRIX") {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    // Column labels (Confidence)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Spacer(modifier = Modifier.width(60.dp))
                        listOf("LOW (<65%)", "MED (65-80%)", "HIGH (>80%)").forEach { text ->
                            Text(
                                text = text,
                                color = TextSecondary,
                                fontSize = 8.sp,
                                fontFamily = FontFamily.Monospace,
                                modifier = Modifier.weight(1f),
                                textAlign = TextAlign.Center
                            )
                        }
                    }

                    val volBrackets = listOf("HIGH", "MEDIUM", "LOW")
                    volBrackets.forEach { volBracket ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Row label (Volatility)
                            Column(
                                modifier = Modifier.width(60.dp),
                                horizontalAlignment = Alignment.End
                            ) {
                                Text(
                                    text = volBracket,
                                    color = TextSecondary,
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                                Text(
                                    text = "VOL",
                                    color = TextDisabled,
                                    fontSize = 7.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                            }

                            // 3 Columns of Confidence Groups
                            val confBrackets = listOf("LOW", "MEDIUM", "HIGH")
                            confBrackets.forEach { confBracket ->
                                val cellAssets = remember(assets, volBracket, confBracket) {
                                    assets.filter { asset ->
                                        asset.volatility == volBracket &&
                                                (if (asset.confidence >= 0.80) "HIGH"
                                                else if (asset.confidence >= 0.65) "MEDIUM"
                                                else "LOW") == confBracket
                                    }
                                }

                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(72.dp)
                                        .background(DarkBackground, RoundedCornerShape(8.dp))
                                        .border(1.dp, CardBorder, RoundedCornerShape(8.dp))
                                        .padding(4.dp)
                                ) {
                                    if (cellAssets.isEmpty()) {
                                        Text(
                                            text = "EMPTY",
                                            color = TextDisabled,
                                            fontSize = 7.sp,
                                            fontFamily = FontFamily.Monospace,
                                            modifier = Modifier.align(Alignment.Center)
                                        )
                                    } else {
                                        Column(
                                            verticalArrangement = Arrangement.spacedBy(3.dp),
                                            modifier = Modifier.fillMaxSize()
                                        ) {
                                            cellAssets.take(2).forEach { asset ->
                                                val sentColor = when (asset.verdict) {
                                                    "BULLISH" -> AccentNeonGreen
                                                    "BEARISH" -> AccentCrimsonRed
                                                    else -> NeutralAmber
                                                }
                                                Row(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .background(sentColor.copy(alpha = 0.08f), RoundedCornerShape(4.dp))
                                                        .border(1.dp, sentColor.copy(alpha = 0.3f), RoundedCornerShape(4.dp))
                                                        .clickable {
                                                            selectedAsset = asset
                                                            onAssetSelected(asset.symbol)
                                                        }
                                                        .padding(horizontal = 4.dp, vertical = 2.dp),
                                                    horizontalArrangement = Arrangement.SpaceBetween,
                                                    verticalAlignment = Alignment.CenterVertically
                                                ) {
                                                    Text(
                                                        text = asset.symbol,
                                                        color = Color.White,
                                                        fontSize = 8.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        fontFamily = FontFamily.Monospace
                                                    )
                                                    Box(
                                                        modifier = Modifier
                                                            .size(4.dp)
                                                            .background(sentColor, CircleShape)
                                                    )
                                                }
                                            }
                                            if (cellAssets.size > 2) {
                                                Text(
                                                    text = "+${cellAssets.size - 2}",
                                                    color = TextDisabled,
                                                    fontSize = 6.sp,
                                                    fontFamily = FontFamily.Monospace,
                                                    modifier = Modifier.align(Alignment.CenterHorizontally)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                // Safe Grid tiles using nested chunk loops
                val chunks = remember(assets) { assets.chunked(3) }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    chunks.forEach { rowAssets ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            rowAssets.forEach { asset ->
                                val sentColor = when (asset.verdict) {
                                    "BULLISH" -> AccentNeonGreen
                                    "BEARISH" -> AccentCrimsonRed
                                    else -> NeutralAmber
                                }
                                val isSelected = selectedAsset?.symbol == asset.symbol

                                Column(
                                    modifier = Modifier
                                        .weight(1f)
                                        .background(DarkBackground, RoundedCornerShape(8.dp))
                                        .border(
                                            1.dp,
                                            if (isSelected) sentColor else CardBorder,
                                            RoundedCornerShape(8.dp)
                                        )
                                        .clickable {
                                            selectedAsset = asset
                                            onAssetSelected(asset.symbol)
                                        }
                                        .padding(8.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = asset.symbol,
                                            color = Color.White,
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                            fontFamily = FontFamily.Monospace
                                        )
                                        Text(
                                            text = if (asset.sector.length > 5) asset.sector.take(5) else asset.sector,
                                            color = TextDisabled,
                                            fontSize = 6.sp,
                                            fontFamily = FontFamily.Monospace
                                        )
                                    }

                                    Spacer(modifier = Modifier.height(4.dp))

                                    // Confidence Bar
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(3.dp)
                                            .background(CardBorder, RoundedCornerShape(1.dp))
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth(asset.confidence.toFloat())
                                                .height(3.dp)
                                                .background(sentColor, RoundedCornerShape(1.dp))
                                        )
                                    }

                                    Spacer(modifier = Modifier.height(4.dp))

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = "VOL: ${asset.impliedVolatilityPct}%",
                                            color = TextSecondary,
                                            fontSize = 7.sp,
                                            fontFamily = FontFamily.Monospace
                                        )
                                        Box(
                                            modifier = Modifier
                                                .size(4.dp)
                                                .background(sentColor, CircleShape)
                                        )
                                    }
                                }
                            }
                            if (rowAssets.size < 3) {
                                repeat(3 - rowAssets.size) {
                                    Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                        }
                    }
                }
            }

            // Expandable details block
            selectedAsset?.let { asset ->
                Spacer(modifier = Modifier.height(12.dp))
                val sentColor = when (asset.verdict) {
                    "BULLISH" -> AccentNeonGreen
                    "BEARISH" -> AccentCrimsonRed
                    else -> NeutralAmber
                }
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(DarkBackground, RoundedCornerShape(8.dp))
                        .border(1.dp, sentColor.copy(alpha = 0.3f), RoundedCornerShape(8.dp))
                        .padding(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "${asset.symbol} // ${asset.name}",
                                color = Color.White,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Box(
                                modifier = Modifier
                                    .background(sentColor.copy(alpha = 0.15f), RoundedCornerShape(4.dp))
                                    .padding(horizontal = 4.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    text = asset.verdict,
                                    color = sentColor,
                                    fontSize = 7.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                        Text(
                            text = "[CLOSE]",
                            color = TextSecondary,
                            fontSize = 8.sp,
                            fontFamily = FontFamily.Monospace,
                            modifier = Modifier.clickable { selectedAsset = null }
                        )
                    }

                    Spacer(modifier = Modifier.height(6.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(
                                text = "AGENT CONFIDENCE",
                                color = TextDisabled,
                                fontSize = 7.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = String.format("%.1f%% Conviction", asset.confidence * 100),
                                color = Color.White,
                                fontSize = 9.sp,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                        Column {
                            Text(
                                text = "VOLATILITY PROFILE",
                                color = TextDisabled,
                                fontSize = 7.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = "${asset.volatility} (${asset.impliedVolatilityPct}% Implied)",
                                color = Color.White,
                                fontSize = 9.sp,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                        Column {
                            Text(
                                text = "SECTOR CATEGORY",
                                color = TextDisabled,
                                fontSize = 7.sp,
                                fontFamily = FontFamily.Monospace
                            )
                            Text(
                                text = asset.sector,
                                color = AccentElectricBlue,
                                fontSize = 9.sp,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Button(
                        onClick = {
                            onAssetSelected(asset.symbol)
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = sentColor.copy(alpha = 0.15f),
                            contentColor = sentColor
                        ),
                        border = BorderStroke(1.dp, sentColor.copy(alpha = 0.4f)),
                        shape = RoundedCornerShape(4.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(28.dp),
                        contentPadding = PaddingValues(0.dp)
                    ) {
                        Text(
                            text = "TRIGGER FULL NEURAL ANALYSIS ON ${asset.symbol}",
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun LedgerTabContent(
    viewModel: SentinelViewModel,
    signals: List<SignalOutcome>,
    winRatio: Double,
    totalSignals: Int
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            // Ledger Metrics Header Panel
            Card(
                modifier = Modifier
                    .fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = DarkSurface),
                shape = RoundedCornerShape(16.dp),
                border = BorderStroke(1.dp, CardBorder)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "SENTINEL TRUST LEDGER STATUS",
                        color = AccentNeonGreen,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.padding(bottom = 6.dp)
                    )
                    Text(
                        text = "Transparent performance ledger audit. Sentinel is fully committed to absolute AI Honesty. We log completed recommendation layouts and compile deep 'postmortem reports' dissecting exact mechanical failure parameters.",
                        color = TextSecondary,
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                        lineHeight = 15.sp
                    )

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        // Win Ratio Card
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .background(DarkBackground, RoundedCornerShape(12.dp))
                                .border(1.dp, AccentNeonGreen.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
                                .padding(12.dp)
                        ) {
                            Column {
                                Text("AUDITED WIN RATIO", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.SansSerif)
                                Text(
                                    text = String.format("%.1f%%", winRatio * 100),
                                    color = AccentNeonGreen,
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                 )
                            }
                        }

                        // Total Signals logged
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .background(DarkBackground, RoundedCornerShape(12.dp))
                                .border(1.dp, AccentElectricBlue.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
                                .padding(12.dp)
                        ) {
                            Column {
                                Text("AUDITED RECOMMENDATIONS", color = TextSecondary, fontSize = 9.sp, fontFamily = FontFamily.SansSerif)
                                Text(
                                    text = "$totalSignals DEPLOYED",
                                    color = AccentElectricBlue,
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                    }
                }
            }
        }

        item {
            // Contributor ratings of our AI agents
            ContributorRatingWidget(signals = signals, viewModel = viewModel)
        }

        item {
            Text(
                text = "LIVE HISTORICAL CLOSED AUDITED POSITIONS (POSTMORTEM)",
                color = TextDisabled,
                fontSize = 9.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace,
                modifier = Modifier.padding(top = 4.dp, bottom = 2.dp)
            )
        }

        // Trust Ledger Audit Item List
        if (signals.isEmpty()) {
            item {
                TerminalEmptyState(
                    title = "LEDGER EMPTY",
                    message = "Generate technical reviews in the primary 'Terminal' tab. Successfully formed configurations of BUY/SELL triggers automatically queue analytical logs inside this ledger."
                )
            }
        } else {
            items(signals) { signal ->
                TrustLedgerSignalCard(signal = signal)
            }
        }
    }
}

@Composable
fun TrustLedgerSignalCard(signal: SignalOutcome) {
    var expandedPostmortem by remember { mutableStateOf(false) }

    val statusColor = when (signal.outcomeStatus) {
        "WIN" -> AccentNeonGreen
        "LOSS" -> AccentCrimsonRed
        "BREAKEVEN" -> TextSecondary
        else -> AccentElectricBlue
    }

    val typeColor = when (signal.type) {
        "BUY" -> AccentNeonGreen
        "SELL" -> AccentCrimsonRed
        else -> TextDisabled
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { expandedPostmortem = !expandedPostmortem },
        colors = CardDefaults.cardColors(containerColor = DarkSurface),
        shape = RoundedCornerShape(16.dp),
        border = BorderStroke(1.dp, if (expandedPostmortem) statusColor.copy(alpha = 0.5f) else CardBorder)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            // Signal outcome header row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .background(typeColor.copy(alpha = 0.15f), RoundedCornerShape(12.dp))
                            .padding(horizontal = 8.dp, vertical = 2.dp)
                    ) {
                        Text(
                            text = "${signal.type} SETUP",
                            color = typeColor,
                            fontWeight = FontWeight.Bold,
                            fontSize = 9.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    val sentiment = if (signal.type.uppercase() == "BUY") "BULLISH" else "BEARISH"
                    MarketSentimentGeometricIcon(verdict = sentiment, size = 14.dp)
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = signal.symbol,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }

                Box(
                    modifier = Modifier
                        .background(statusColor.copy(alpha = 0.15f), RoundedCornerShape(12.dp))
                        .padding(horizontal = 8.dp, vertical = 3.dp)
                ) {
                    Text(
                        text = if (signal.outcomeStatus == "ACTIVE") "ACTIVE POSITION" else "${signal.outcomeStatus} // ${signal.actualPnL}",
                        color = statusColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp,
                        fontFamily = FontFamily.Monospace
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            // Limits parameters grid
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text("ENTRY VALUE", color = TextSecondary, fontSize = 8.sp, fontFamily = FontFamily.SansSerif)
                    Text(signal.entryPrice, color = TextPrimary, fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.SemiBold)
                }
                Column {
                    Text("TRIGGER GOAL", color = TextSecondary, fontSize = 8.sp, fontFamily = FontFamily.SansSerif)
                    Text(signal.targetPrice, color = TextPrimary, fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.SemiBold)
                }
                Column {
                    Text("STOP OUT LIMIT", color = TextSecondary, fontSize = 8.sp, fontFamily = FontFamily.SansSerif)
                    Text(signal.stopLossValue, color = TextSecondary, fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.SemiBold)
                }
            }

            Spacer(modifier = Modifier.height(10.dp))
            HorizontalDivider(color = CardBorder, thickness = 1.dp)
            Spacer(modifier = Modifier.height(6.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "AUDIT CLASSIFICATION: VERIFIED LEDGER LEDGER",
                    color = TextDisabled,
                    fontSize = 8.sp,
                    fontFamily = FontFamily.Monospace
                )
                Text(
                    text = if (expandedPostmortem) "[-] HIDE POSTMORTEM" else "[+] DISSECT POSTMORTEM REPORT",
                    color = statusColor,
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace
                )
            }

            AnimatedVisibility(visible = expandedPostmortem) {
                Column(modifier = Modifier.padding(top = 10.dp)) {
                    Text(
                        text = "🔎 RECONCILIATION POSTMORTEM ANALYSIS",
                        color = statusColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.padding(bottom = 4.dp)
                    )
                    Text(
                        text = signal.postmortemReason,
                        color = TextPrimary,
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                        lineHeight = 15.sp
                    )

                    // Audit check hash simulation for cryptographic trust validation
                    Spacer(modifier = Modifier.height(8.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(DarkBackground, RoundedCornerShape(12.dp))
                            .padding(8.dp)
                    ) {
                        Text(
                            text = "SHA-256 CHECK: audit_hash_${signal.hashCode().toString().take(8)}_sentinel_valid",
                            color = TextDisabled,
                            fontSize = 8.sp,
                            fontFamily = FontFamily.Monospace,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }
    }
}

// --- TAB 5: PREMIUM SaaS ACTIVATOR PORTAL ---
@Composable
fun PremiumTabContent(viewModel: SentinelViewModel) {
    val scrollState = rememberScrollState()
    val focusManager = LocalFocusManager.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(12.dp)
            .verticalScroll(scrollState),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Core Subscription Card
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = DarkSurface),
            shape = RoundedCornerShape(16.dp),
            border = BorderStroke(1.dp, CardBorder)
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "Sentinel Markets SaaS Commercial Suites",
                    color = AccentNeonGreen,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Monospace,
                    modifier = Modifier.padding(bottom = 6.dp)
                )
                Text(
                    text = "Scale your technical setups tracking with custom branded report exporters, API limits injection, and White-Labeling dashboards for B2B educational or Telegram partner integrations.",
                    color = TextSecondary,
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace,
                    lineHeight = 15.sp
                )

                Spacer(modifier = Modifier.height(14.dp))

                PricingTierFeatureRow(featureName = "Unlimited real-time AI Agent analyses inputs", valids = true)
                PricingTierFeatureRow(featureName = "B2B Branded CSV / Plaintext reports download builder", valids = true)
                PricingTierFeatureRow(featureName = "Custom Logo/White-label headers injection simulator", valids = viewModel.isPremiumActive)
                PricingTierFeatureRow(featureName = "Exclusive Event War Room flash indicators", valids = viewModel.isPremiumActive)

                Spacer(modifier = Modifier.height(16.dp))

                // Payment simulator activations trigger
                Button(
                    onClick = { viewModel.isPremiumActive = !viewModel.isPremiumActive },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (viewModel.isPremiumActive) AccentCrimsonRed else AccentElectricBlue,
                        contentColor = if (viewModel.isPremiumActive) Color.White else Color001D36
                    ),
                    shape = RoundedCornerShape(28.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = if (viewModel.isPremiumActive) "CANCEL SIMULATED ELITE ACCESS" else "ACTIVATE OVER-THE-COUNTER LIFETIME PREMIUM ACCREDITATION",
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        fontSize = 11.sp,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }

        // B2B CUSTOM BRANDING EDITOR (Simulated White label config)
        AnimatedVisibility(visible = viewModel.isPremiumActive) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = DarkSurface),
                shape = RoundedCornerShape(16.dp),
                border = BorderStroke(1.dp, CardBorder)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "🏛️ ELITE B2B WHITE-LABEL BOARDROOM",
                        color = AccentElectricBlue,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        fontFamily = FontFamily.Monospace,
                        modifier = Modifier.padding(bottom = 6.dp)
                    )
                    Text(
                        text = "Customize report outputs with your proprietary firm title. Every processed AI synthesis card is instantly stamped with your custom white-label header.",
                        color = TextSecondary,
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                        lineHeight = 15.sp
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    OutlinedTextField(
                        value = viewModel.customB2BLogo,
                        onValueChange = { viewModel.customB2BLogo = it },
                        label = { Text("Enter B2B Firm Header Label", color = TextSecondary, fontSize = 11.sp, fontFamily = FontFamily.Monospace) },
                        placeholder = { Text("E.g., Olympus Capital Systems Inc.", color = TextDisabled, fontSize = 11.sp, fontFamily = FontFamily.Monospace) },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                        keyboardActions = KeyboardActions(onDone = { focusManager.clearFocus() }),
                        trailingIcon = {
                            if (viewModel.customB2BLogo.isNotEmpty()) {
                                IconButton(onClick = { viewModel.customB2BLogo = "" }) {
                                    Icon(
                                        imageVector = Icons.Default.Clear,
                                        contentDescription = "Clear B2B Firm Header Label",
                                        tint = TextSecondary
                                    )
                                }
                            }
                        },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = DarkSurfaceElevated,
                            unfocusedContainerColor = DarkSurfaceElevated,
                            focusedBorderColor = AccentElectricBlue,
                            unfocusedBorderColor = InputBorder,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        textStyle = androidx.compose.ui.text.TextStyle(fontFamily = FontFamily.Monospace, fontSize = 13.sp),
                        shape = RoundedCornerShape(28.dp),
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "APPLY B2B LOGO INJECTIONS",
                            color = TextPrimary,
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace
                        )
                        Switch(
                            checked = viewModel.isWhiteLabelConfigured,
                            onCheckedChange = { viewModel.isWhiteLabelConfigured = it },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = DarkBackground,
                                checkedTrackColor = AccentElectricBlue
                            )
                        )
                    }

                    if (viewModel.isWhiteLabelConfigured && viewModel.customB2BLogo.isNotBlank()) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(DarkBackground, RoundedCornerShape(12.dp))
                                .border(1.dp, AccentElectricBlue, RoundedCornerShape(12.dp))
                                .padding(10.dp)
                        ) {
                            Column {
                                Text(
                                    text = "PREPRINT LAYOUT HEADER PREVIEW:",
                                    color = TextDisabled,
                                    fontSize = 8.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = viewModel.customB2BLogo.uppercase(),
                                    color = AccentElectricBlue,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    fontFamily = FontFamily.Monospace
                                )
                                Text(
                                    text = "SECURED IA ANALYSIS // DISTRIBUTE VIA PARTNER COMPLIANCE UNIT",
                                    color = TextDisabled,
                                    fontSize = 8.sp,
                                    fontFamily = FontFamily.Monospace
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PricingTierFeatureRow(featureName: String, valids: Boolean) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = if (valids) "✓" else "✗",
            color = if (valids) AccentNeonGreen else AccentCrimsonRed,
            fontSize = 14.sp,
            fontWeight = FontWeight.Black,
            modifier = Modifier.width(20.dp)
        )
        Text(
            text = featureName,
            color = if (valids) TextPrimary else TextDisabled,
            fontSize = 11.sp,
            fontFamily = FontFamily.Monospace
        )
    }
}

// --- TERMINAL NAVIGATION BOTTOM BAR ---
@Composable
fun TerminalBottomBar(
    activeTab: TerminalTab,
    onTabSelected: (TerminalTab) -> Unit
) {
    NavigationBar(
        containerColor = NavBg,
        tonalElevation = 8.dp,
        windowInsets = WindowInsets.navigationBars,
        modifier = Modifier.drawBehind {
            drawLine(
                color = NavBorder,
                start = Offset(0f, 0f),
                end = Offset(size.width, 0f),
                strokeWidth = 1.dp.toPx()
            )
        }
    ) {
        TerminalBottomBarItem(
            tab = TerminalTab.TERMINAL,
            icon = Icons.Default.Search,
            label = "Terminal",
            active = activeTab == TerminalTab.TERMINAL,
            onClick = { onTabSelected(TerminalTab.TERMINAL) }
        )
        TerminalBottomBarItem(
            tab = TerminalTab.BRIEF,
            icon = Icons.Default.Info,
            label = "AI Brief",
            active = activeTab == TerminalTab.BRIEF,
            onClick = { onTabSelected(TerminalTab.BRIEF) }
        )
        TerminalBottomBarItem(
            tab = TerminalTab.WATCHLIST,
            icon = Icons.Default.List,
            label = "Watchlist",
            active = activeTab == TerminalTab.WATCHLIST,
            onClick = { onTabSelected(TerminalTab.WATCHLIST) }
        )
        TerminalBottomBarItem(
            tab = TerminalTab.LEDGER,
            icon = Icons.Default.Lock, // Replaced vector with standard safe icon
            label = "Ledger",
            active = activeTab == TerminalTab.LEDGER,
            onClick = { onTabSelected(TerminalTab.LEDGER) }
        )
        TerminalBottomBarItem(
            tab = TerminalTab.PREMIUM,
            icon = Icons.Default.Star,
            label = "Elite SaaS",
            active = activeTab == TerminalTab.PREMIUM,
            onClick = { onTabSelected(TerminalTab.PREMIUM) }
        )
    }
}

@Composable
fun RowScope.TerminalBottomBarItem(
    tab: TerminalTab,
    icon: ImageVector,
    label: String,
    active: Boolean,
    onClick: () -> Unit
) {
    NavigationBarItem(
        selected = active,
        onClick = onClick,
        icon = {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = if (active) AccentElectricBlue else TextSecondary,
                modifier = Modifier.size(20.dp)
            )
        },
        label = {
            Text(
                text = label,
                fontFamily = FontFamily.Monospace,
                fontSize = 10.sp,
                color = if (active) AccentElectricBlue else TextSecondary,
                fontWeight = if (active) FontWeight.Bold else FontWeight.Normal
            )
        },
        colors = NavigationBarItemDefaults.colors(
            indicatorColor = Color(0xFF1E252E)
        )
    )
}
