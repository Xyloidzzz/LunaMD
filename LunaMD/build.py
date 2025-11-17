#!/usr/bin/env python3
"""
LunaMD Build Script (Python)
Scans src/ directory and generates LunaMD/bin/route-manifest.js
"""

import os
import re
import json
from pathlib import Path

def scan_markdown_files(src_dir):
    """Scan src directory for markdown files and build route mappings"""
    routes = {}
    dynamic_routes = []

    if not os.path.exists(src_dir):
        print(f"Warning: {src_dir} directory not found. Creating it...")
        os.makedirs(src_dir)
        return routes, dynamic_routes

    # Walk through src directory
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            if not file.endswith('.md'):
                continue

            # Get relative path from src/
            file_path = os.path.join(root, file)
            rel_path = os.path.relpath(file_path, src_dir)

            # Convert to URL path
            url_path = '/' + rel_path.replace('\\', '/').replace('.md', '')

            # Handle index files (e.g., test/test.md -> /test)
            parts = url_path.split('/')
            if len(parts) > 1 and parts[-1] == parts[-2]:
                url_path = '/'.join(parts[:-1])

            # Check if this is a dynamic route (contains [param])
            if '[' in url_path and ']' in url_path:
                # Extract parameter names
                params = re.findall(r'\[(\w+)\]', url_path)

                # Create regex pattern
                pattern = url_path
                regex_pattern = '^' + re.sub(r'\[(\w+)\]', r'([^/]+)', pattern) + '$'

                dynamic_routes.append({
                    'pattern': url_path,
                    'file': 'src/' + rel_path.replace('\\', '/'),
                    'params': params,
                    'regex': regex_pattern
                })
            else:
                # Static route
                routes[url_path] = 'src/' + rel_path.replace('\\', '/')

    return routes, dynamic_routes

def generate_manifest(routes, dynamic_routes, output_file):
    """Generate the route-manifest.js file"""

    # build the javascript content
    js_content = '''// auto-generated route manifest
// maps urls to markdown files

window.LunaMD = window.LunaMD || {};
window.LunaMD.routes = {
'''

    # Add static routes
    for path, file in sorted(routes.items()):
        js_content += f"  '{path}': '{file}',\n"

    js_content += '''
  dynamicRoutes: [
'''

    # Add dynamic routes
    for route in dynamic_routes:
        params_str = json.dumps(route['params'])
        js_content += f"    {{\n"
        js_content += f"      pattern: '{route['pattern']}',\n"
        js_content += f"      file: '{route['file']}',\n"
        js_content += f"      params: {params_str},\n"
        js_content += f"      regex: /{route['regex']}/\n"
        js_content += f"    }},\n"

    js_content += '''  ]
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
'''

    # Write to file
    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print(f"✓ Generated route manifest: {output_file}")
    print(f"  - Static routes: {len(routes)}")
    print(f"  - Dynamic routes: {len(dynamic_routes)}")

def main():
    """Main build function"""
    print("LunaMD Build Script")
    print("=" * 40)

    # Paths
    src_dir = 'src'
    output_file = 'LunaMD/bin/route-manifest.js'

    # Scan and generate
    routes, dynamic_routes = scan_markdown_files(src_dir)
    generate_manifest(routes, dynamic_routes, output_file)

    print("\nBuild complete!")

if __name__ == '__main__':
    main()
