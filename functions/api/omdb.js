// Proxy: /api/omdb?i=IMDB_ID -> https://www.omdbapi.com/?apikey=...&i=IMDB_ID
// Opcional: se OMDB_API_KEY não estiver configurada, devolve Response:"False"
// (o mesmo formato que a própria OMDb usa), e o front-end já sabe ignorar isso.
export async function onRequestGet(context) {
  const { request, env } = context;
  const omdbKey = env.OMDB_API_KEY;

  if (!omdbKey) {
    return new Response(JSON.stringify({ Response: 'False', Error: 'omdb_not_configured' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const incomingUrl = new URL(request.url);
  const imdbId = incomingUrl.searchParams.get('i');
  if (!imdbId) {
    return new Response(JSON.stringify({ Response: 'False', Error: 'missing imdb id' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  let res;
  try {
    res = await fetch(`https://www.omdbapi.com/?apikey=${omdbKey}&i=${encodeURIComponent(imdbId)}`);
  } catch (err) {
    return new Response(JSON.stringify({ Response: 'False', Error: 'omdb_unreachable' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const body = await res.text();
  return new Response(body, {
    status: res.status,
    headers: { 'Content-Type': 'application/json' }
  });
}
