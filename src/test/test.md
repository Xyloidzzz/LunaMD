# Test Page

This is a test page demonstrating LunaMD's routing system.

## File Location

This file is located at `src/test/test.md` but maps to the URL `/test` (acting as an index file).

## Query Parameters

You can pass query parameters to this page. Try visiting:
- [/test?name=Alice](/test?name=Alice)
- [/test?name=Bob&greeting=Hello](/test?name=Bob&greeting=Hello)

### Your Query Parameters

- **name**: @@name
- **greeting**: @@greeting

If you see the variable names above (like `@@name`), it means those query parameters weren't provided.

## Navigation

- [Back to Home](/)
- [Visit Foo Page](/test/foo)
- [View Profile Example](/profile/alice)

## Tables

| Feature | Status | Description |
|---------|--------|-------------|
| Clean URLs | ✓ | No hash routing |
| Dynamic Routes | ✓ | Parameter-based routing |
| Variables | ✓ | Query param substitution |
| Code Execution | ✓ | Hidden JavaScript blocks |

## Lists

### Unordered List
- First item
- Second item
- Third item

### Ordered List
1. Step one
2. Step two
3. Step three

## Blockquote

> This is a blockquote demonstrating LunaMD's markdown parsing capabilities.
> Multiple lines are supported.

---

## Interactive Demo

Click the button below (added by hidden JavaScript):

```javascript@hidden
// Create a button
const button = document.createElement('button');
button.textContent = 'Click Me!';
button.style.padding = '0.75rem 1.5rem';
button.style.background = '#667eea';
button.style.color = 'white';
button.style.border = 'none';
button.style.borderRadius = '5px';
button.style.cursor = 'pointer';
button.style.fontSize = '1rem';
button.style.marginTop = '1rem';

button.addEventListener('click', () => {
    alert('Hello from LunaMD! This button was created with javascript@hidden');
});

// Create a container
const container = document.createElement('div');
container.style.marginTop = '1rem';
container.appendChild(button);

// Insert into content
const currentScript = content.querySelector('h2:nth-of-type(4)');
if (currentScript) {
    currentScript.parentNode.insertBefore(container, currentScript.nextSibling);
}
```

---

**Back to**: [Home](/)
