#!/usr/bin/env pwsh

###############################################################################
# LunaMD Build Script (PowerShell)
# Scans src/ directory and generates LunaMD/bin/route-manifest.js
###############################################################################

Write-Host "LunaMD Build Script"
Write-Host "========================================"

$SrcDir = "src"
$OutputFile = "LunaMD/bin/route-manifest.js"

# Create src directory if it doesn't exist
if (-not (Test-Path $SrcDir)) {
    Write-Host "Warning: $SrcDir directory not found. Creating it..."
    New-Item -ItemType Directory -Path $SrcDir | Out-Null
}

# Create output directory
$OutputDir = Split-Path $OutputFile -Parent
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

# Function to convert file path to URL path
function ConvertTo-UrlPath {
    param([string]$FilePath)

    $url = $FilePath -replace '^src[/\\]', ''  # Remove src/ prefix
    $url = $url -replace '\.md$', ''            # Remove .md extension
    $url = $url -replace '\\', '/'              # Convert backslashes to forward slashes
    $url = '/' + $url                           # Add leading slash

    # Handle index files (e.g., test/test.md -> /test)
    $parts = $url -split '/'
    if ($parts.Length -gt 2) {
        $dir = $parts[-2]
        $base = $parts[-1]
        if ($dir -eq $base) {
            $url = ($parts[0..($parts.Length - 2)] -join '/')
        }
    }

    return $url
}

# Collect routes
$staticRoutes = @{}
$dynamicRoutes = @()

# Scan for markdown files
if (Test-Path $SrcDir) {
    Get-ChildItem -Path $SrcDir -Filter "*.md" -Recurse | ForEach-Object {
        $relPath = $_.FullName -replace [regex]::Escape((Get-Location).Path + '\'), ''
        $relPath = $relPath -replace '\\', '/'
        $urlPath = ConvertTo-UrlPath -FilePath $relPath

        # Check if dynamic route (contains [ and ])
        if ($urlPath -match '\[(\w+)\]') {
            # Extract parameter names (ensure it's an array)
            $params = @([regex]::Matches($urlPath, '\[(\w+)\]') | ForEach-Object { $_.Groups[1].Value })

            # Create regex pattern (escape forward slashes for JavaScript)
            $pattern = $urlPath
            $regexPattern = '^' + ($pattern -replace '\[(\w+)\]', '([^/]+)') + '$'
            $regexPattern = $regexPattern -replace '/', '\/'

            $dynamicRoutes += @{
                pattern = $urlPath
                file = $relPath
                params = $params
                regex = $regexPattern
            }
        } else {
            $staticRoutes[$urlPath] = $relPath
        }
    }
}

# build javascript content
$jsContent = @"
// auto-generated route manifest
// maps urls to markdown files

window.LunaMD = window.LunaMD || {};
window.LunaMD.routes = {

"@

# Add static routes (sorted)
$staticRoutes.Keys | Sort-Object | ForEach-Object {
    $path = $_
    $file = $staticRoutes[$path]
    $jsContent += "  '$path': '$file',`n"
}

$jsContent += @"

  dynamicRoutes: [

"@

# Add dynamic routes
foreach ($route in $dynamicRoutes) {
    # Ensure params is always an array in JSON
    if ($route.params.Count -eq 1) {
        $paramsJson = "[`"$($route.params[0])`"]"
    } else {
        $paramsJson = ($route.params | ConvertTo-Json -Compress)
    }
    $jsContent += @"
    {
      pattern: '$($route.pattern)',
      file: '$($route.file)',
      params: $paramsJson,
      regex: /$($route.regex)/
    },

"@
}

$jsContent += @"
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
"@

# Write to file
Set-Content -Path $OutputFile -Value $jsContent -Encoding UTF8

Write-Host "[OK] Generated route manifest: $OutputFile"
Write-Host "  - Static routes: $($staticRoutes.Count)"
Write-Host "  - Dynamic routes: $($dynamicRoutes.Count)"
Write-Host ""
Write-Host "Build complete!"
