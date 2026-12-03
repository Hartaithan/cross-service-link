(function () {
  if (!window.CrossServiceLink) {
    var queue = [];
    var stub = { q: queue };
    ["init", "showTeaser", "setTheme", "destroy"].forEach(function (method) {
      stub[method] = function () {
        queue.push([method, arguments]);
      };
    });
    window.CrossServiceLink = stub;
  }

  var script = document.createElement("script");
  script.src = "__CSL_SRC__";
  script.async = true;
  script.onerror = function () {
    console.error("[cross-service-link]: failed to load widget");
  };
  document.head.appendChild(script);
})();
