import { NextResponse } from 'next/server';
import type { BrokerAdapterStatus } from '@/lib/types';

export async function GET() {
  const upstoxConfigured = Boolean(
    process.env.UPSTOX_CLIENT_ID && process.env.UPSTOX_CLIENT_SECRET
  );
  const zerodhaConfigured = Boolean(
    process.env.ZERODHA_API_KEY && process.env.ZERODHA_API_SECRET
  );
  const dhanConfigured = Boolean(
    process.env.DHAN_CLIENT_ID && process.env.DHAN_ACCESS_TOKEN
  );
  const fyersConfigured = Boolean(
    process.env.FYERS_APP_ID && process.env.FYERS_SECRET_ID
  );

  const adapters: BrokerAdapterStatus[] = [
    {
      id: 'upstox',
      name: 'Upstox (API v2)',
      priority: 1,
      authMethod: 'Official OAuth 2.0 Authorization Code Flow',
      oauthSupported: true,
      dataFeedSupported: true,
      liveOrderSupported: true,
      connectionStatus: upstoxConfigured ? 'OAUTH_READY' : 'DISCONNECTED',
      liveOrderPlacementEnabled: false,
      notesEn:
        'Primary supported broker. Uses Upstox official OAuth 2.0 dialog (never asks for password/OTP). Access tokens stay encrypted on PHP/Node server.',
      notesMr:
        'प्रमुख समर्थित ब्रोकर. Upstox चे अधिकृत OAuth 2.0 वापरते (पासवर्ड किंवा OTP कधीही विचारला जात नाही). टोकन सर्व्हरवर सुरक्षित राहतात.',
    },
    {
      id: 'zerodha',
      name: 'Zerodha Kite Connect',
      priority: 2,
      authMethod: 'Kite Connect OAuth Login + Checksum Handshake',
      oauthSupported: true,
      dataFeedSupported: true,
      liveOrderSupported: true,
      connectionStatus: zerodhaConfigured ? 'OAUTH_READY' : 'DISCONNECTED',
      liveOrderPlacementEnabled: false,
      notesEn:
        'Adapter interface implemented. Requires Kite Connect developer API key & daily OAuth request_token exchange.',
      notesMr:
        'अॅडॉप्टर इंटरफेस तयार आहे. Kite Connect API की आणि दररोज OAuth लॉगिन आवश्यक.',
    },
    {
      id: 'angelone',
      name: 'Angel One SmartAPI',
      priority: 3,
      authMethod: 'SmartAPI Publisher OAuth / Token Session',
      oauthSupported: true,
      dataFeedSupported: true,
      liveOrderSupported: true,
      connectionStatus: 'DISCONNECTED',
      liveOrderPlacementEnabled: false,
      notesEn:
        'Adapter interface ready for SmartAPI OAuth flow without storing user PIN or TOTP.',
      notesMr: 'SmartAPI OAuth जोडणीसाठी इंटरफेस सज्ज (PIN किंवा OTP जतन केले जात नाही).',
    },
    {
      id: 'dhan',
      name: 'DhanHQ API',
      priority: 4,
      authMethod: 'Dhan OAuth / Scoped Access Token',
      oauthSupported: true,
      dataFeedSupported: true,
      liveOrderSupported: true,
      connectionStatus: dhanConfigured ? 'OAUTH_READY' : 'DISCONNECTED',
      liveOrderPlacementEnabled: false,
      notesEn: 'Supports NSE Equity & F&O option chain adapter interface.',
      notesMr: 'NSE इक्विटी आणि F&O ऑप्शन चेनसाठी अडॉप्टर तयार.',
    },
    {
      id: 'fyers',
      name: 'FYERS API v3',
      priority: 5,
      authMethod: 'FYERS Official OAuth v3 Auth Code',
      oauthSupported: true,
      dataFeedSupported: true,
      liveOrderSupported: true,
      connectionStatus: fyersConfigured ? 'OAUTH_READY' : 'DISCONNECTED',
      liveOrderPlacementEnabled: false,
      notesEn: 'OAuth v3 authorization URL & server-side token exchange supported.',
      notesMr: 'FYERS OAuth v3 अधिकृत लॉगिन प्रक्रिया समर्थित.',
    },
    {
      id: 'groww',
      name: 'Groww Trading API',
      priority: 6,
      authMethod: 'Partner OAuth / Read-Only Portfolio Sync (Where Supported)',
      oauthSupported: false,
      dataFeedSupported: false,
      liveOrderSupported: false,
      connectionStatus: 'DISCONNECTED',
      liveOrderPlacementEnabled: false,
      notesEn:
        'Read-only / limited API availability depending on Groww official public API access.',
      notesMr: 'अधिकृत API उपलब्धतेनुसार मर्यादित जोडणी.',
    },
  ];

  return NextResponse.json({
    adapters,
    upstoxOAuthDialogReady: upstoxConfigured,
    liveOrderPolicy: 'DISABLED_BY_DEFAULT_EXPLICIT_CONFIRMATION_REQUIRED',
  });
}
