'use strict';
(() => {
  // Only the published site sends visits. Local previews and copies stay uncounted.
  if (window.location.hostname !== 'ucci22911.github.io' || window.location.protocol !== 'https:') return;
  const endpoint = document.querySelector('meta[name="goatcounter-endpoint"]')?.content;
  if (!endpoint || !/^https:\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.goatcounter\.com\/count$/.test(endpoint)) return;
  if (document.getElementById('goatcounter-script')) return;

  window.goatcounter = {
    no_events: true,
    // This is a single-page site. Section navigation and query strings do not
    // create extra pageviews; autoplaying videos do not create analytics events.
    path: () => window.location.pathname === '/index.html' ? '/' : window.location.pathname,
    referrer: () => {
      if (!document.referrer) return '';
      try {
        const source = new URL(document.referrer);
        return /^https?:$/.test(source.protocol) ? source.origin : '';
      } catch {
        return '';
      }
    },
  };
  const script = document.createElement('script');
  script.id = 'goatcounter-script';
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.setAttribute('data-goatcounter', endpoint);
  document.head.appendChild(script);
})();
