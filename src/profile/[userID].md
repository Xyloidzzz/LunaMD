# User Profile: @@userID

Welcome to the profile page for user **@@userID**.

## Dynamic Routing

This page demonstrates LunaMD's dynamic routing feature. The file is located at:

```
src/profile/[userID].md
```

The `[userID]` part is a dynamic parameter that gets extracted from the URL.

## How It Works

When you visit:
- `/profile/alice` → `userID = "alice"`
- `/profile/12345` → `userID = "12345"`
- `/profile/demo-user` → `userID = "demo-user"`

The `@@userID` variable is available throughout the markdown file.

## Try Different Users

- [View Alice's Profile](/profile/alice)
- [View Bob's Profile](/profile/bob)
- [View User 12345](/profile/12345)
- [View Admin Profile](/profile/admin)

## Combining with Query Parameters

You can also use query parameters alongside dynamic routes!

Try: [/profile/alice?role=developer&level=senior](/profile/alice?role=developer&level=senior)

- **User ID**: @@userID
- **Role**: @@role
- **Level**: @@level

## Dynamic Content Example

```javascript@hidden
// Use the userID parameter to customize the page
const userId = params.userID || 'unknown';

// Create a welcome card
const card = document.createElement('div');
card.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
card.style.color = 'white';
card.style.padding = '2rem';
card.style.borderRadius = '10px';
card.style.marginTop = '2rem';
card.style.textAlign = 'center';

const title = document.createElement('h2');
title.textContent = `User: ${userId}`;
title.style.margin = '0 0 1rem 0';

const info = document.createElement('p');
info.textContent = `This card was dynamically generated for user "${userId}" using javascript@hidden`;
info.style.margin = '0';
info.style.opacity = '0.9';

card.appendChild(title);
card.appendChild(info);

// Find the h2 with "Dynamic Content Example" and insert after it
const headers = content.querySelectorAll('h2');
for (let h2 of headers) {
    if (h2.textContent.includes('Dynamic Content Example')) {
        h2.parentNode.insertBefore(card, h2.nextSibling);
        break;
    }
}
```

---

## Navigation

- [Back to Home](/)
- [View Test Page](/test)

## User Actions

Simulate user-specific actions (these are just examples):

- [Edit Profile](/profile/@@userID/edit)
- [View Settings](/profile/@@userID/settings)
- [Logout](/)

---

**Note**: In a real application, you would use the `@@userID` to fetch user data from an API using `javascript@hidden` blocks.
