// auto-generated route manifest
// maps urls to markdown files

window.LunaMD = window.LunaMD || {};
window.LunaMD.routes = {
  '/': 'src/index.md',
  '/index': 'src/index.md',
  '/test': 'src/test/test.md',
  '/test/foo': 'src/test/foo.md',

  dynamicRoutes: [
    {
      pattern: '/profile/[userID]',
      file: 'src/profile/[userID].md',
      params: ["userID"],
      regex: /^\/profile\/([^\/]+)$/
    },
  ]
};

window.LunaMD.matchRoute = function(path) {
  if (this.routes[path]) {
    return { file: this.routes[path], params: {} };
  }

  for (const route of this.routes.dynamicRoutes) {
    const match = path.match(route.regex);
    if (match) {
      const params = {};
      route.params.forEach((param, index) => {
        params[param] = match[index + 1];
      });
      return { file: route.file, params };
    }
  }

  return null;
};
