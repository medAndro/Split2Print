export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/paper-default') {
      return env.ASSETS.fetch(request);
    }

    const country = request.cf?.country;
    const paper = country === 'US' || country === 'CA' ? 'Letter' : 'A4';
    return Response.json({ paper }, { headers: { 'Cache-Control': 'no-store' } });
  },
};
