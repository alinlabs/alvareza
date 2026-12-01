if ('serviceWorker' in navigator) {
  var isDevOrIframe =
    window.self !== window.top ||
    window.location.hostname.indexOf('localhost') !== -1 ||
    window.location.hostname.indexOf('run.app') !== -1;

  if (!isDevOrIframe) {
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('/sw.js')
        .then(function (reg) {
          if (reg && typeof reg.update === 'function') {
            reg.update().catch(function () {});
          }
        })
        .catch(function (err) {
          console.warn('ServiceWorker registration skipped: ', err);
        });
    });
  } else {
    navigator.serviceWorker
      .getRegistrations()
      .then(function (registrations) {
        for (var i = 0; i < registrations.length; i++) {
          registrations[i].unregister().catch(function () {});
        }
      })
      .catch(function () {});
  }
}
