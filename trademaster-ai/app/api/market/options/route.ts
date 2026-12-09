import { NextRequest, NextResponse } from 'next/server';
import { getActiveMarketProvider } from '@/lib/market-provider';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const rawUnderlying = (searchParams.get('underlying') ?? 'NIFTY').toUpperCase();
    const underlying: 'NIFTY' | 'BANKNIFTY' =
      rawUnderlying === 'BANKNIFTY' ? 'BANKNIFTY' : 'NIFTY';
    const expiry = (searchParams.get('expiry') ?? '10/12/2026').replace(/[^0-9/ -]/g, '');

    const provider = getActiveMarketProvider();
    const chain = await provider.getOptionChain(underlying, expiry);

    return NextResponse.json({
      underlying,
      expiry,
      ...chain,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to load option chain' },
      { status: 500 }
    );
  }
}
