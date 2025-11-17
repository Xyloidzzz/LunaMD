// coordinates variable substitution and markdown parsing

(function() {
  'use strict';

  const MarkdownEngine = {
    hiddenCodeBlocks: [],

    render: async function(markdown, params = {}) {
      this.hiddenCodeBlocks = [];

      let processed = this.substituteVariables(markdown, params);
      processed = this.processCodeBlocks(processed);
      const html = window.LunaMD.MarkdownParser.parse(processed);

      return html;
    },

    // replaces @@variable with actual values from url params
    substituteVariables: function(markdown, params) {
      return markdown.replace(/@@(\w+)/g, (match, variableName) => {
        if (params.hasOwnProperty(variableName)) {
          return this.escapeHtml(String(params[variableName]));
        }
        return match;
      });
    },

    // pulls out javascript@hidden blocks so they don't get rendered
    processCodeBlocks: function(markdown) {
      const codeBlockRegex = /```(\w+)(@hidden)?\n([\s\S]*?)```/g;
      let match;
      let result = markdown;
      const replacements = [];

      while ((match = codeBlockRegex.exec(markdown)) !== null) {
        const [fullMatch, language, hiddenFlag, code] = match;

        if (language === 'javascript' && hiddenFlag === '@hidden') {
          this.hiddenCodeBlocks.push(code);

          replacements.push({
            original: fullMatch,
            replacement: ''
          });
        }
      }

      replacements.forEach(({ original, replacement }) => {
        result = result.replace(original, replacement);
      });

      return result;
    },

    // prevents XSS when substituting variables
    escapeHtml: function(text) {
      const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };
      return text.replace(/[&<>"']/g, (m) => map[m]);
    }
  };

  window.LunaMD = window.LunaMD || {};
  window.LunaMD.MarkdownEngine = MarkdownEngine;

})();
