(function () {
  try {
    var rawPath = (window.location.pathname || '').replace(/^\/+/, '').replace(/\/+$/, '').toLowerCase();
    var params = new URLSearchParams(window.location.search || '');
    var page = (params.get('page') || params.get('pages') || '').trim().toLowerCase();
    var pg = (params.get('pg') || '').trim().toLowerCase();
    var pwa = (params.get('pwa') || '').trim().toLowerCase();

    var isAdmin =
      rawPath === 'admin' ||
      rawPath.indexOf('admin/') === 0 ||
      rawPath === 'tools' ||
      rawPath.indexOf('tools/') === 0 ||
      pwa === 'admin' ||
      ((rawPath === 'search' || rawPath === '') && (page === 'admin' || page === 'a')) ||
      ((rawPath === 'sr' || rawPath === 'search' || rawPath === '') && (pg === 'adm' || pg === 'admin' || pg === 'a'));

    if (isAdmin) {
      var manifest = document.getElementById('app-manifest');
      if (manifest) manifest.setAttribute('href', '/manifest-admin.json');
      var titleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (titleMeta) titleMeta.setAttribute('content', 'Digital Profile Admin');
      var appNameMeta = document.querySelector('meta[name="application-name"]');
      if (appNameMeta) appNameMeta.setAttribute('content', 'Digital Profile Admin');
    }
  } catch (e) {}
})();
