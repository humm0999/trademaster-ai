import { NextResponse } from 'next/server';
import { getIndianMarketSession } from '@/lib/indian-market';
import { getActiveMarketProvider } from '@/lib/market-provider';

export async function GET() {
  try {
    const provider = getActiveMarketProvider();
    const session = getIndianMarketSession();

    const [indices, preMarket, heatmap] = await Promise.all([
      provider.getIndices(),
      provider.getPreMarketMovers(),
      provider.getSectorHeatmap(),
    ]);

    return NextResponse.json({
      session,
      indices,
      preMarket,
      heatmap,
      dataQuality: provider.dataQuality,
      dataSource: provider.providerName,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to load market overview data' },
      { status: 500 }
    );
  }
}
