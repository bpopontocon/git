import { redirect } from 'next/navigation';
import { type NextRequest } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
  const authUrl = process.env.CONTA_AZUL_AUTH_URL;
  const clientId = process.env.CONTA_AZUL_CLIENT_ID;
  const redirectUri = process.env.CONTA_AZUL_REDIRECT_URI;

  if (!authUrl || !clientId || !redirectUri) {
    return new Response('Configuration error: Missing Conta Azul environment variables.', { status: 500 });
  }

  const state = Math.random().toString(36).substring(7); // Simple random state
  const scope = 'openid profile aws.cognito.signin.user.admin';

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    state: state,
    scope: scope,
  });

  // Store the state in a cookie to verify it in the callback
  cookies().set('conta_azul_oauth_state', state, {
    path: '/',
    httpOnly: true,
    maxAge: 300, // 5 minutes
  });

  // Redirect to the authorization URL
  redirect(`${authUrl}?${params.toString()}`);
}
