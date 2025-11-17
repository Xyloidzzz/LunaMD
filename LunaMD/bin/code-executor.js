// runs javascript@hidden code blocks that were extracted from markdown

(function() {
  'use strict';

  const CodeExecutor = {
    executeHiddenBlocks: function(params = {}) {
      const blocks = window.LunaMD.MarkdownEngine.hiddenCodeBlocks;

      if (!blocks || blocks.length === 0) {
        return;
      }

      // give the code access to params and some helper functions
      const context = {
        params: params,
        $: (selector) => document.querySelector(selector),
        $$: (selector) => document.querySelectorAll(selector),
        navigate: (path) => window.LunaMD.Router.navigate(path),
        content: document.getElementById('lunamd-content')
      };

      blocks.forEach((code, index) => {
        try {
          const fn = new Function(
            'params',
            '$',
            '$$',
            'navigate',
            'content',
            code
          );

          fn(
            context.params,
            context.$,
            context.$$,
            context.navigate,
            context.content
          );

        } catch (error) {
          console.error(`LunaMD: Error executing hidden code block ${index + 1}:`, error);
        }
      });
    }
  };

  window.LunaMD = window.LunaMD || {};
  window.LunaMD.CodeExecutor = CodeExecutor;

})();
