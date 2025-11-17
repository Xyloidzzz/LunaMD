#!/bin/bash

###############################################################################
# LunaMD Build Script (Bash)
# Scans src/ directory and generates LunaMD/bin/route-manifest.js
###############################################################################

echo "LunaMD Build Script"
echo "========================================"

SRC_DIR="src"
OUTPUT_FILE="LunaMD/bin/route-manifest.js"

# Create src directory if it doesn't exist
if [ ! -d "$SRC_DIR" ]; then
    echo "Warning: $SRC_DIR directory not found. Creating it..."
    mkdir -p "$SRC_DIR"
fi

# Create output directory
mkdir -p "$(dirname "$OUTPUT_FILE")"

# start building the manifest file
cat > "$OUTPUT_FILE" << 'EOF'
// auto-generated route manifest
// maps urls to markdown files

window.LunaMD = window.LunaMD || {};
window.LunaMD.routes = {
EOF

# Function to convert file path to URL path
file_to_url() {
    local file="$1"
    local url="${file#src/}"     # Remove src/ prefix
    url="${url%.md}"             # Remove .md extension
    url="/${url}"                # Add leading slash

    # Handle index files (e.g., test/test.md -> /test)
    local dir=$(dirname "$url")
    local base=$(basename "$url")
    if [ "$dir" != "/" ] && [ "$(basename "$dir")" = "$base" ]; then
        url="$dir"
    fi

    echo "$url"
}

# Collect static routes
declare -A static_routes
declare -a dynamic_routes

if [ -d "$SRC_DIR" ]; then
    while IFS= read -r -d '' file; do
        rel_path="${file#./}"
        url_path=$(file_to_url "$rel_path")

        # Check if dynamic route (contains [ and ])
        if [[ "$url_path" == *"["* && "$url_path" == *"]"* ]]; then
            # Extract parameter name
            param=$(echo "$url_path" | grep -oP '\[\K[^\]]+')

            # Create regex pattern
            pattern="$url_path"
            regex=$(echo "$pattern" | sed 's/\[/([^\/]+)/g' | sed 's/\]/)/g')
            regex="^${regex}\$"

            dynamic_routes+=("$pattern|$rel_path|$param|$regex")
        else
            static_routes["$url_path"]="$rel_path"
        fi
    done < <(find "$SRC_DIR" -name "*.md" -print0)
fi

# Write static routes to manifest
for url_path in $(echo "${!static_routes[@]}" | tr ' ' '\n' | sort); do
    file_path="${static_routes[$url_path]}"
    echo "  '$url_path': '$file_path'," >> "$OUTPUT_FILE"
done

# write dynamic routes section
cat >> "$OUTPUT_FILE" << 'EOF'

  dynamicRoutes: [
EOF

# Write dynamic routes
for route in "${dynamic_routes[@]}"; do
    IFS='|' read -r pattern file params regex <<< "$route"

    cat >> "$OUTPUT_FILE" << DYNEOF
    {
      pattern: '$pattern',
      file: '$file',
      params: ['$params'],
      regex: /$regex/
    },
DYNEOF
done

# complete the manifest file
cat >> "$OUTPUT_FILE" << 'EOF'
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
EOF

# Count routes
static_count=${#static_routes[@]}
dynamic_count=${#dynamic_routes[@]}

echo "✓ Generated route manifest: $OUTPUT_FILE"
echo "  - Static routes: $static_count"
echo "  - Dynamic routes: $dynamic_count"
echo ""
echo "Build complete!"
