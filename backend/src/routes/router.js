function compilePath(pathPattern) {
  const keys = [];
  const placeholderPattern = pathPattern.replace(/:([a-zA-Z0-9_]+)/g, (_, key) => {
    keys.push(key);
    return "__PARAM__";
  });

  const pattern = placeholderPattern
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/__PARAM__/g, "([^/]+)");

  return {
    regex: new RegExp(`^${pattern}$`),
    keys,
  };
}

export function createRouter() {
  const routes = [];

  function add(method, path, handler, options = {}) {
    const compiled = compilePath(path);
    routes.push({
      method: method.toUpperCase(),
      path,
      regex: compiled.regex,
      keys: compiled.keys,
      handler,
      auth: options.auth ?? null,
    });
  }

  function match(method, pathname) {
    for (const route of routes) {
      if (route.method !== method.toUpperCase()) continue;

      const matchResult = pathname.match(route.regex);
      if (!matchResult) continue;

      const params = {};
      route.keys.forEach((key, index) => {
        params[key] = decodeURIComponent(matchResult[index + 1]);
      });

      return { ...route, params };
    }

    return null;
  }

  return { add, match };
}
