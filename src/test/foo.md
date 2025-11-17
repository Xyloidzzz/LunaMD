# Foo Page

This is a nested page at `/test/foo`.

## Purpose

This page demonstrates:
1. Nested routing (`src/test/foo.md` → `/test/foo`)
2. Navigation between pages
3. Markdown formatting

## Code Example

Here's some code:

```javascript
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10)); // 55
```

## Styling Examples

**Bold text**, *italic text*, ~~strikethrough~~, and `inline code`.

## Navigation

- [Home](/)
- [Test Index](/test)
- [Profile Example](/profile/foo-user)

---

Try visiting with a query parameter: [/test/foo?message=HelloWorld](/test/foo?message=HelloWorld)

**Your message**: @@message
