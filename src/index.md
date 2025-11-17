# Welcome to LunaMD

LunaMD is a fast, simple static markdown website framework with clean URLs and dynamic routing.

## Features

- **Clean URLs**: `/test` instead of `/test.html` or `/#/test`
- **Dynamic Routes**: Use `[param]` syntax for dynamic pages
- **Variable Substitution**: Access query params with `@@variable` syntax
- **Executable Code**: Run JavaScript in markdown files
- **Custom Parser**: Lightweight markdown parsing

## Quick Start

### 1. Create Markdown Files

Place your markdown files in the `src/` directory:

```
src/
  index.md        → / (root)
  test/
    test.md       → /test (index)
    foo.md        → /test/foo
  profile/
    [userID].md   → /profile/123
```

### 2. Build Route Manifest

Run one of the build scripts:

```bash
# Python
python LunaMD/build.py

# Bash
./LunaMD/build.sh

# PowerShell
./LunaMD/build.ps1
```

### 3. Serve Locally

Use any static file server:

```bash
# Python
python -m http.server 8000

# Node.js
npx http-server

# PHP
php -S localhost:8000
```

## Examples

### Internal Links

Try these links:
- [Test Page](/test)
- [Test Foo](/test/foo)
- [Profile with ID](/profile/12345)
- [Query Example](/test?name=World)

### Variable Substitution

Variables from query parameters are available with `@@variable` syntax.

**Example**: Visit this page with `?name=YourName` in the URL.

**Your name is**: @@name (if provided)

### Code Blocks

```javascript
// Regular code block (displayed)
console.log('Hello, LunaMD!');
```

```python
# Python code example
def greet(name):
    return f"Hello, {name}!"
```

### Hidden Executable Code

This page uses hidden JavaScript to add dynamic behavior:

```javascript@hidden
// This code runs but is not displayed
const greeting = document.createElement('p');
greeting.innerHTML = '<strong>This message was added by hidden JavaScript!</strong>';
greeting.style.color = '#667eea';
greeting.style.padding = '1rem';
greeting.style.background = '#f7fafc';
greeting.style.borderRadius = '5px';
greeting.style.marginTop = '1rem';

// Insert after the first h2
const firstH2 = content.querySelector('h2');
if (firstH2) {
    firstH2.parentNode.insertBefore(greeting, firstH2.nextSibling);
}
```

## Next Steps

- Check out the [test page](/test) for more examples
- View a [dynamic profile page](/profile/demo-user)
- Read the [documentation](https://github.com/yourusername/lunamd)

---

Built with LunaMD
