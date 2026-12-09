<?php
declare(strict_types=1);

final class MarketController
{
    public function __construct(
        private readonly MarketDataService $marketData,
        private readonly UpstoxService $upstox
    ) {
    }

    public function health(): void
    {
        echo json_encode([
            'status' => 'ok',
            'service' => 'TRADEMASTER AI PHP API',
            'timezone' => 'Asia/Kolkata',
            'session' => $this->marketData->getSessionInfo(),
            'dataQuality' => $this->marketData->getDataQuality(),
            'dataSource' => $this->marketData->getProviderName(),
            'upstoxConfigured' => $this->upstox->isConfigured(),
        ]);
    }

    public function overview(): void
    {
        echo json_encode([
            'session' => $this->marketData->getSessionInfo(),
            'indices' => $this->marketData->getIndices(),
            'preMarket' => $this->marketData->getPreMarketMovers(),
            'dataQuality' => $this->marketData->getDataQuality(),
            'dataSource' => $this->marketData->getProviderName(),
        ]);
    }

    public function intraday(): void
    {
        $symbol = strtoupper(preg_replace('/[^A-Za-z0-9_&-]/', '', (string) ($_GET['symbol'] ?? 'RELIANCE')));
        $tf = (string) ($_GET['timeframe'] ?? '5m');
        if (!in_array($tf, ['1m', '5m', '15m', '1h', '1D'], true)) {
            $tf = '5m';
        }

        $feed = $this->marketData->getCandles($symbol, $tf, 80);
        $analysis = SignalEngine::evaluate(
            $symbol,
            $tf,
            $feed['candles'],
            $feed['dataQuality'],
            $feed['dataSource']
        );

        echo json_encode([
            'symbol' => $symbol,
            'timeframe' => $tf,
            'candles' => $feed['candles'],
            'analysis' => $analysis,
        ]);
    }
}
