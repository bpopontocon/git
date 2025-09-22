import { type NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  
  const storedState = req.cookies.get('conta_azul_oauth_state')?.value;

  if (!state || state !== storedState) {
    return new Response('Invalid state parameter. CSRF attack may be possible.', { status: 400 });
  }

  if (!code) {
    return new Response('Authorization code not found.', { status: 400 });
  }

  const tokenUrl = process.env.CONTA_AZUL_TOKEN_URL;
  const clientId = process.env.CONTA_AZUL_CLIENT_ID;
  const clientSecret = process.env.CONTA_AZUL_CLIENT_SECRET;
  const redirectUri = process.env.CONTA_AZUL_REDIRECT_URI;

  if (!tokenUrl || !clientId || !clientSecret || !redirectUri) {
     return new Response('Configuration error: Missing Conta Azul environment variables for token exchange.', { status: 500 });
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: code,
    redirect_uri: redirectUri,
    client_id: clientId,
    client_secret: clientSecret
  });

  try {
    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${basicAuth}`,
      },
      body: body.toString(),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to exchange code for token:', errorText);
        return new Response(`Failed to get token: ${response.statusText}`, { status: response.status });
    }

    const tokens = await response.json();
    const { access_token, refresh_token, expires_in } = tokens;

    if (!access_token) {
        return new Response('Access token not found in response.', { status: 500 });
    }

    const responseRedirect = NextResponse.redirect(new URL('/', req.url));
    
    // Set tokens in secure, HttpOnly cookies
    responseRedirect.cookies.set('conta_azul_access_token', access_token, {
      path: '/',
      maxAge: expires_in,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    if(refresh_token) {
        responseRedirect.cookies.set('conta_azul_refresh_token', refresh_token, {
            path: '/',
            maxAge: 30 * 24 * 60 * 60, // 30 days
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        });
    }

    // Clear the state cookie
    responseRedirect.cookies.delete('conta_azul_oauth_state');

    return responseRedirect;

  } catch (error) {
    console.error('Error during token exchange:', error);
    return new Response('Internal Server Error during token exchange.', { status: 500 });
  }
}
