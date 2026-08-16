// Proxy: /api/tmdb/* -> https://api.themoviedb.org/3/*
// A chave nunca sai do servidor. O navegador do usuário só fala com essa função.
export async function onRequestGet(context) {
  const { request, env, params } = context;
  const tmdbKey = env.TMDB_API_KEY;

  if (!tmdbKey) {
    return new Response(
      JSON.stringify({ error: 'TMDB_API_KEY não configurada no servidor.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const segments = Array.isArray(params.path) ? params.path.join('/') : (params.path || '');
  const incomingUrl = new URL(request.url);
  const search = incomingUrl.searchParams;
  search.set('api_key', tmdbKey);
  if (!search.has('language')) search.set('language', 'pt-BR');

  const targetUrl = `https://api.themoviedb.org/3/${segments}?${search.toString()}`;

  let tmdbRes;
  try {
    tmdbRes = await fetch(targetUrl);
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Falha ao contatar a TMDb.' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const body = await tmdbRes.text();
  return new Response(body, {
    status: tmdbRes.status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300'
    }
  });
}
