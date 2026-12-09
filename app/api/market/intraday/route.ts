import { NextRequest, NextResponse } from 'next/server';
import { getActiveMarketProvider, NSE_UNIVERSE } from '@/lib/market-provider';
import { evaluateRuleBasedSignal } from '@/lib/signal-engine';
import type { Timeframe } from '@/lib/types';

const VALID_TIMEFRAMES = new Set<Timeframe>(['1m', '5m', '15m', '1h', '1D']);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const tfParam = (searchParams.get('timeframe') ?? '5m') as Timeframe;
    const timeframe: Timeframe = VALID_TIMEFRAMES.has(tfParam) ? tfParam : '5m';
    const symbolParam = (searchParams.get('symbol') ?? '').trim().toUpperCase();
    const scanMode = searchParams.get('scan') === 'all';

    const provider = getActiveMarketProvider();

    if (scanMode || !symbolParam) {
      const targetSymbols = NSE_UNIVERSE.slice(0, 18).map((s) => s.symbol);
      const scans = await Promise.all(
        targetSymbols.map(async (sym) => {
          const { candles, dataQuality, dataSource, freshnessNote } =
            await provider.getCandles(sym, timeframe, 80);
          return evaluateRuleBasedSignal({
            symbol: sym,
            timeframe,
            candles,
            dataQuality,
            dataSource,
            freshnessNote,
          });
        })
      );

      return NextResponse.json({
        timeframe,
        dataQuality: provider.dataQuality,
        dataSource: provider.providerName,
        scans,
      });
    }

    const safeSymbol = symbolParam.replace(/[^A-Z0-9&_.-]/g, '').slice(0, 20);
    const { candles, dataQuality, dataSource, freshnessNote } =
      await provider.getCandles(safeSymbol, timeframe, 90);
    const analysis = evaluateRuleBasedSignal({
      symbol: safeSymbol,
      timeframe,
      candles,
      dataQuality,
      dataSource,
      freshnessNote,
    });

    return NextResponse.json({
      symbol: safeSymbol,
      timeframe,
      candles,
      analysis,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to evaluate intraday scanner' },
      { status: 500 }
    );
  }
}
