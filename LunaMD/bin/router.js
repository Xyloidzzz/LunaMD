// client-side router that handles all navigation

(function() {
  'use strict';

  const Router = {
    currentPath: null,
    contentElement: null,

    init: function() {
      this.contentElement = document.getElementById('lunamd-content');

      if (!this.contentElement) {
        console.error('LunaMD: Content element #lunamd-content not found');
        return;
      }

      this.handleRoute();

      // back/forward buttons
      window.addEventListener('popstate', () => {
        this.handleRoute();
      });

      // catch clicks on links so we can route them ourselves
      document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href');

        // skip external links and anchors
        if (!href || href.startsWith('http') || href.startsWith('//') || href.startsWith('#')) {
          return;
        }

        e.preventDefault();
        this.navigate(href);
      });
    },

    navigate: function(path) {
      if (path === this.currentPath) return;

      window.history.pushState({}, '', path);
      this.handleRoute();
    },

    handleRoute: async function() {
      const path = window.location.pathname;
      this.currentPath = path;

      const queryParams = this.parseQueryString(window.location.search);
      const match = window.LunaMD.matchRoute(path);

      if (!match) {
        this.show404(path);
        return;
      }

      // merge url params like [userID] with query params like ?name=foo
      const allParams = { ...match.params, ...queryParams };

      await this.loadMarkdown(match.file, allParams);
    },

    loadMarkdown: async function(file, params) {
      try {
        this.showLoading();

        const response = await fetch('/' + file);
        if (!response.ok) {
          throw new Error(`Failed to load ${file}`);
        }

        let markdown = await response.text();
        const html = await window.LunaMD.MarkdownEngine.render(markdown, params);

        this.contentElement.innerHTML = html;
        window.LunaMD.CodeExecutor.executeHiddenBlocks(params);
        window.scrollTo(0, 0);

      } catch (error) {
        console.error('LunaMD Router Error:', error);
        this.showError(error.message);
      }
    },

    // turns "?foo=bar&baz=qux" into {foo: "bar", baz: "qux"}
    parseQueryString: function(queryString) {
      const params = {};
      if (!queryString || queryString.length <= 1) return params;

      const query = queryString.substring(1);

      query.split('&').forEach(pair => {
        const [key, value] = pair.split('=');
        if (key) {
          params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        }
      });

      return params;
    },

    showLoading: function() {
      this.contentElement.innerHTML = '<div class="lunamd-loading">Loading...</div>';
    },

    showError: function(message) {
      this.contentElement.innerHTML = `
        <div class="lunamd-error">
          <h1>Error</h1>
          <p>${this.escapeHtml(message)}</p>
        </div>
      `;
    },

    show404: function(path) {
      this.contentElement.innerHTML = `
        <div class="lunamd-404">
          <h1>404 - Page Not Found</h1>
          <p>The page <code>${this.escapeHtml(path)}</code> does not exist.</p>
          <p><a href="/">Go to homepage</a></p>
        </div>
      `;
    },

    // prevents XSS attacks
    escapeHtml: function(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
  };

  window.LunaMD = window.LunaMD || {};
  window.LunaMD.Router = Router;

  // start routing as soon as the page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Router.init());
  } else {
    Router.init();
  }

})();
