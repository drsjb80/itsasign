// Works out which widget modules index.html should import.
//
// If config.plugins is given, it is used as-is, so external or renamed
// modules still work. Otherwise each widget "type" used in the panels maps
// to ./widgets/<type>.js, so config.json doesn't need a separate list.

// Only plain names like "clock" or "rss-feed": this keeps a config value
// from pointing import() at another directory or a remote URL.
const SAFE_TYPE_NAME = /^[a-z0-9][a-z0-9-]*$/;

export function pluginPathsFor(config = {}) {
  if (Array.isArray(config.plugins)) {
    return config.plugins;
  }

  const paths = [];
  for (const type of widgetTypesIn(config)) {
    if (SAFE_TYPE_NAME.test(type)) {
      paths.push(`./widgets/${type}.js`);
    } else {
      console.warn(`[plugins] Ignoring unsafe widget type name: ${type}`);
    }
  }
  return paths;
}

// Unique widget types from every panel, in the order they first appear.
function widgetTypesIn(config) {
  const types = new Set();
  for (const panel of config.panels || []) {
    for (const widget of panel.widgets || []) {
      if (typeof widget.type === 'string') {
        types.add(widget.type);
      }
    }
  }
  return [...types];
}
