if ('serviceWorker' in navigator) {
  var isDevOrIframe =
    window.self !== window.top ||
    window.location.hostname.indexOf('localhost') !== -1 ||
    window.location.hostname.indexOf('run.app') !== -1;

  if (!isDevOrIframe) {
    var hadController = Boolean(navigator.serviceWorker.controller);
    var isRefreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || isRefreshing) return;
      try {
        var now = Date.now();
        var last = parseInt(sessionStorage.getItem('dp_sw_reload_ts') || '0', 10);
        if (now - last < 10000) return;
        sessionStorage.setItem('dp_sw_reload_ts', String(now));
      } catch (e) {}
      isRefreshing = true;
      window.location.reload();
    });

    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .then(function (reg) {
          var lastCheck = Date.now();
          if (reg && typeof reg.update === 'function') {
            reg.update().catch(function () {});
          }

          document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'visible') {
              var now = Date.now();
              if (now - lastCheck > 60000) {
                lastCheck = now;
                if (reg && typeof reg.update === 'function') {
                  reg.update().catch(function () {});
                }
              }
            }
          });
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
