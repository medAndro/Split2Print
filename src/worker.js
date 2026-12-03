const letterLegalCountries = new Set(['US', 'CA', 'MX', 'CO', 'CR', 'DO', 'NI', 'PA', 'PH']);

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/paper-default') {
      return env.ASSETS.fetch(request);
    }

    const country = request.cf?.country;
    const paper = country === 'US' || country === 'CA' ? 'Letter' : 'A4';
    const preferredPapers = letterLegalCountries.has(country) ? ['Letter', 'Legal'] : [];
    return Response.json({ paper, preferredPapers }, { headers: { 'Cache-Control': 'no-store' } });
  },
};
