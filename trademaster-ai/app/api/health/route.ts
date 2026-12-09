import { NextResponse } from 'next/server';
import { getIndianMarketSession } from '@/lib/indian-market';
import { getActiveMarketProvider } from '@/lib/market-provider';

export async function GET() {
  const session = getIndianMarketSession();
  const provider = getActiveMarketProvider();

  return NextResponse.json({
    status: 'ok',
    service: 'TRADEMASTER AI API',
    timezone: 'Asia/Kolkata',
    istTime: session.ist.fullIST,
    marketSession: session.state,
    dataProvider: provider.providerName,
    dataQuality: provider.dataQuality,
    liveOrdersEnabled: false,
  });
}
