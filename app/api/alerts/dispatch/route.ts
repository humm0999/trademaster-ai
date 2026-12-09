import { NextRequest, NextResponse } from 'next/server';
import { getISTParts, isWithinQuietHours } from '@/lib/indian-market';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const symbol = String(body?.symbol ?? '').trim().toUpperCase().slice(0, 20);
    const message = String(body?.message ?? '').trim().slice(0, 500);
    const quietStart = String(body?.quietHoursStart ?? '22:00');
    const quietEnd = String(body?.quietHoursEnd ?? '08:30');
    const quietEnabled = Boolean(body?.quietHoursEnabled);

    if (!symbol || !message) {
      return NextResponse.json(
        { error: 'symbol and message are required' },
        { status: 400 }
      );
    }

    if (quietEnabled && isWithinQuietHours(quietStart, quietEnd)) {
      return NextResponse.json({
        delivered: false,
        suppressedByQuietHours: true,
        istTime: getISTParts().fullIST,
        note: `Alert suppressed during quiet hours (${quietStart}–${quietEnd} IST).`,
      });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = String(body?.telegramChatId || process.env.TELEGRAM_DEFAULT_CHAT_ID || '').trim();

    let telegramDelivered = false;
    let channelMode = 'LOCAL_LOG_ONLY';

    if (botToken && chatId && /^[0-9-]+$/.test(chatId)) {
      const tgResp = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: `TRADEMASTER AI [${symbol}]\n${message}\nTime: ${getISTParts().fullIST}`,
          }),
        }
      );
      telegramDelivered = tgResp.ok;
      channelMode = telegramDelivered ? 'TELEGRAM_LIVE' : 'TELEGRAM_FAILED';
    }

    return NextResponse.json({
      delivered: true,
      channelMode,
      telegramDelivered,
      istTime: getISTParts().fullIST,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid alert dispatch payload' }, { status: 400 });
  }
}
