# LunaMD

A fast, simple static markdown website framework with clean URLs, dynamic routing, and executable code blocks.

## Features

- **Clean URLs**: Service Worker-powered routing with no hash fragments
- **Next.js-Style Routing**: File-based routing with `[param]` syntax for dynamic routes
- **Variable Substitution**: Access URL parameters and query strings with `@@variable` syntax
- **Executable Code Blocks**: Run JavaScript in markdown files using `javascript@hidden`
- **Custom Markdown Parser**: Built-in lightweight parser
- **Static Site**: No server-side processing required, works anywhere
- **Cross-Platform Build Scripts**: Python, Bash, and PowerShell build scripts included

## Quick Start

### 1. Create Markdown Files

Place your markdown files in the `src/` directory. The file structure determines the URL structure:

| File Path | URL |
|-----------|-----|
| `src/index.md` | `/` (root) |
| `src/test/test.md` | `/test` (index file) |
| `src/test/foo.md` | `/test/foo` |
| `src/profile/[userID].md` | `/profile/alice` (dynamic) |

### 2. Build Route Manifest

Run one of the build scripts to generate the route manifest:

```bash
# Python (requires Python 3)
python LunaMD/build.py

# Bash (Mac/Linux)
chmod +x LunaMD/build.sh
./LunaMD/build.sh

# PowerShell (Windows)
./LunaMD/build.ps1
```

This scans your `src/` directory and generates `LunaMD/bin/route-manifest.js`.

### 3. Serve Locally

Use any static file server:

```bash
# Python
python -m http.server 8000

# Node.js (npx)
npx http-server

# PHP
php -S localhost:8000
```

Visit `http://localhost:8000` in your browser.

## Routing

### Static Routes

Static routes map directly to markdown files:

```
src/about.md        ->  /about
src/blog/post.md    ->  /blog/post
```

### Index Files

When a folder name matches the markdown filename, it becomes an index:

```
src/test/test.md    ->  /test (not /test/test)
src/blog/blog.md    ->  /blog
```

### Dynamic Routes

Use `[paramName]` syntax for dynamic routes:

```
src/profile/[userID].md       ->  /profile/alice
src/posts/[postID]/edit.md    ->  /posts/123/edit
```

Access the parameter in your markdown with `@@userID` or `@@postID`.

## Variable Substitution

Use `@@variableName` to access URL parameters and query strings.

### URL Parameters

**File**: `src/profile/[userID].md`

```markdown
# Profile: @@userID

Welcome to the profile of @@userID!
```

Visit `/profile/alice` and see "Welcome to the profile of alice!"

### Query Parameters

**File**: `src/test.md`

```markdown
# Hello @@name

Your message: @@message
```

Visit `/test?name=World&message=HelloWorld`

### Combining Both

```markdown
User: @@userID
Role: @@role
```

Visit `/profile/alice?role=admin`

## Executable Code Blocks

Run JavaScript code that executes but isn't displayed in the rendered page:

```markdown
# My Page

Some content here.

\`\`\`javascript@hidden
// This code runs but is not shown
const greeting = document.createElement('h2');
greeting.textContent = 'Hello from JavaScript!';
greeting.style.color = '#667eea';
content.appendChild(greeting);
\`\`\`
```

### Available Context

Hidden JavaScript blocks have access to:

- `params` - Object containing all URL and query parameters
- `$()` - Shorthand for `document.querySelector()`
- `$$()` - Shorthand for `document.querySelectorAll()`
- `content` - The main content element (`#lunamd-content`)
- `navigate(path)` - Navigate to another page

### Example

```javascript
// Access parameters
console.log(params.userID);

// Select elements
const heading = $('h1');
heading.style.color = 'blue';

// Navigate programmatically
setTimeout(() => navigate('/'), 5000);

// Fetch data from API
fetch(`/api/users/${params.userID}`)
  .then(res => res.json())
  .then(data => {
    const info = document.createElement('div');
    info.innerHTML = `<p>Name: ${data.name}</p>`;
    content.appendChild(info);
  });
```

## Markdown Syntax

LunaMD's custom parser supports:

### Headers

```markdown
# H1
## H2
### H3
#### H4
##### H5
###### H6
```

### Emphasis

```markdown
**bold** or __bold__
*italic* or _italic_
~~strikethrough~~
`inline code`
```

### Lists

```markdown
- Unordered item
* Also unordered

1. Ordered item
2. Second item
```

### Links & Images

```markdown
[Link text](https://example.com)
![Alt text](image.jpg)
```

### Code Blocks

````markdown
```javascript
console.log('Hello, World!');
```

```python
print("Hello, World!")
```

```javascript@hidden
// This executes but isn't shown
alert('Hidden code!');
```
````

### Blockquotes

```markdown
> This is a blockquote
> Multiple lines supported
```

### Tables

```markdown
| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |
| Cell 3   | Cell 4   |
```

### Horizontal Rules

```markdown
---
***
___
```

## Build Scripts

### Python (build.py)

Requires Python 3.x. Cross-platform.

```bash
python LunaMD/build.py
```

### Bash (build.sh)

For Mac, Linux, and Git Bash on Windows.

```bash
chmod +x LunaMD/build.sh
./LunaMD/build.sh
```

### PowerShell (build.ps1)

For Windows PowerShell or PowerShell Core.

```powershell
./LunaMD/build.ps1
```

## Deployment

LunaMD works on any static hosting platform:

### GitHub Pages

1. Build your route manifest
2. Push to GitHub
3. Enable GitHub Pages from repository settings
4. Access at `https://username.github.io/repo`

### Netlify / Vercel

1. Build your route manifest
2. Connect your repository
3. Deploy (no build command needed)
4. Automatically works with clean URLs

### Manual Server

Upload all files to your server. Configure your web server to:

1. Serve `index.html` for all routes (Service Worker will handle it)
2. Enable HTTPS (required for Service Workers)

**Apache (.htaccess)**:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

**Nginx**:
```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

## Advanced Usage

### Custom Styling

Edit `index.css` to customize the appearance of rendered markdown content.

### API Integration

Use `javascript@hidden` blocks to fetch data from APIs:

```markdown
# User Profile

\`\`\`javascript@hidden
fetch(`https://api.example.com/users/${params.userID}`)
  .then(res => res.json())
  .then(user => {
    const profile = document.createElement('div');
    profile.innerHTML = `
      <h2>${user.name}</h2>
      <p>${user.bio}</p>
    `;
    content.appendChild(profile);
  });
\`\`\`
```

### Custom 404 Page

Create `src/404.md` and add it to your route manifest:

```javascript
'/404': 'src/404.md'
```

Modify `router.js` to redirect to `/404` on not found.

## Browser Support

- Modern browsers with Service Worker support (Chrome, Firefox, Safari, Edge)
- HTTPS required (Service Workers don't work on HTTP, except localhost)

## License

MIT License - feel free to use in your projects!

## Contributing

Contributions welcome! This is a minimal framework designed to be extended.

## Roadmap

- [ ] CSS in MD files
- [ ] Syntax highlighting for code blocks
- [ ] Built-in themes

---

**Built with LunaMD**
