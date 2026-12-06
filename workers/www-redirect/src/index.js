// www.benasher.co -> https://benasher.co
//
// A 301 with the path and query string preserved, so a link to
// www.benasher.co/about/?x=1 lands on benasher.co/about/?x=1.
//
// Deliberately its own Worker rather than a route on benasher-co: www only
// ever redirects, and a bad deploy here must not be able to take the apex
// down. Deployed by .github/workflows/deploy-cloudflare.yml; the hostname is
// attached by OpenTofu in ~/Code/infrastructure/cloudflare, not here.

const CANONICAL_HOST = 'benasher.co';

export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  },
};
