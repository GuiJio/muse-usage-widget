// Surge shim for ZenmoFeiShi QX scripts (pingme / wetalk).
// Usage: argument=pingme or argument=wetalk in the Surge module entry.
(function () {
  var name = String($argument || 'pingme').trim();
  var url = 'https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/' + name + '.js';
  var cacheKey = 'qx_shim_cache_' + name;

  // QX API mocks on top of Surge APIs
  var $prefs = {
    valueForKey: function (k) { return $persistentStore.read(k); },
    setValueForKey: function (v, k) { return $persistentStore.write(v, k); }
  };
  var $notify = function (title, subtitle, body) { $notification.post(title, subtitle || '', body || ''); };
  var $task = {
    fetch: function (opts) {
      return new Promise(function (resolve, reject) {
        var method = String(opts.method || 'GET').toLowerCase();
        var req = { url: opts.url, headers: opts.headers || {}, body: opts.body };
        var cb = function (error, response, data) {
          if (error) { reject(error); return; }
          resolve({ statusCode: response.status, headers: response.headers, body: data });
        };
        if (method === 'post') $httpClient.post(req, cb); else $httpClient.get(req, cb);
      });
    }
  };

  function run(code) {
    // Expose mocks to the eval'd upstream script
    var $environment = { variables: {} };
    eval(code);
  }

  $httpClient.get({ url: url }, function (error, response, data) {
    if (!error && response.status === 200 && data) {
      $persistentStore.write(data, cacheKey);
      run(data);
    } else {
      var cached = $persistentStore.read(cacheKey);
      if (cached) run(cached);
      else { console.log('[qx-shim] fetch failed: ' + error); $done({}); }
    }
  });
})();
