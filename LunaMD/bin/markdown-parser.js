// custom markdown parser

(function() {
  'use strict';

  const MarkdownParser = {
    parse: function(markdown) {
      if (!markdown) return '';

      let lines = markdown.split('\n');
      let html = '';
      let i = 0;

      while (i < lines.length) {
        const result = this.parseLine(lines, i);
        html += result.html;
        i = result.nextIndex;
      }

      return html;
    },

    // figures out what type of line this is and calls the right parser
    parseLine: function(lines, index) {
      const line = lines[index];

      if (line.trim() === '') {
        return { html: '\n', nextIndex: index + 1 };
      }

      const headerMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (headerMatch) {
        const level = headerMatch[1].length;
        const text = this.parseInline(headerMatch[2]);
        return {
          html: `<h${level}>${text}</h${level}>\n`,
          nextIndex: index + 1
        };
      }

      if (line.trim().startsWith('```')) {
        return this.parseCodeBlock(lines, index);
      }

      if (line.trim().startsWith('>')) {
        return this.parseBlockquote(lines, index);
      }

      if (line.match(/^\s*[-*]\s+/)) {
        return this.parseList(lines, index, 'ul');
      }

      if (line.match(/^\s*\d+\.\s+/)) {
        return this.parseList(lines, index, 'ol');
      }

      if (line.match(/^(\*{3,}|-{3,}|_{3,})$/)) {
        return { html: '<hr>\n', nextIndex: index + 1 };
      }

      if (line.includes('|')) {
        const nextLine = lines[index + 1];
        if (nextLine && nextLine.match(/^\|?[\s:|-]+\|/)) {
          return this.parseTable(lines, index);
        }
      }

      return this.parseParagraph(lines, index);
    },

    parseCodeBlock: function(lines, index) {
      const firstLine = lines[index].trim();
      const langMatch = firstLine.match(/^```(\w+)?(@\w+)?$/);
      const language = langMatch ? langMatch[1] || '' : '';
      const modifier = langMatch ? langMatch[2] || '' : '';

      let codeLines = [];
      let i = index + 1;

      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }

      const code = this.escapeHtml(codeLines.join('\n'));
      const langClass = language ? ` class="language-${language}"` : '';

      return {
        html: `<pre><code${langClass}>${code}</code></pre>\n`,
        nextIndex: i + 1
      };
    },

    parseBlockquote: function(lines, index) {
      let quoteLines = [];
      let i = index;

      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().substring(1).trim());
        i++;
      }

      const content = this.parseInline(quoteLines.join(' '));

      return {
        html: `<blockquote><p>${content}</p></blockquote>\n`,
        nextIndex: i
      };
    },

    parseList: function(lines, index, type) {
      let listItems = [];
      let i = index;
      const isOrdered = type === 'ol';
      const pattern = isOrdered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/;

      while (i < lines.length && lines[i].match(pattern)) {
        const text = lines[i].replace(pattern, '').trim();
        listItems.push(this.parseInline(text));
        i++;
      }

      const items = listItems.map(item => `  <li>${item}</li>`).join('\n');
      const html = `<${type}>\n${items}\n</${type}>\n`;

      return {
        html: html,
        nextIndex: i
      };
    },

    /**
     * Parse table
     */
    parseTable: function(lines, index) {
      let i = index;
      const headers = lines[i].split('|').filter(cell => cell.trim()).map(cell => cell.trim());
      i++; // Skip separator line
      i++; // Move to first data row

      let rows = [];
      while (i < lines.length && lines[i].includes('|')) {
        const cells = lines[i].split('|').filter(cell => cell.trim()).map(cell => cell.trim());
        rows.push(cells);
        i++;
      }

      let html = '<table>\n<thead>\n<tr>\n';
      headers.forEach(header => {
        html += `  <th>${this.parseInline(header)}</th>\n`;
      });
      html += '</tr>\n</thead>\n<tbody>\n';

      rows.forEach(row => {
        html += '<tr>\n';
        row.forEach(cell => {
          html += `  <td>${this.parseInline(cell)}</td>\n`;
        });
        html += '</tr>\n';
      });

      html += '</tbody>\n</table>\n';

      return {
        html: html,
        nextIndex: i
      };
    },

    parseParagraph: function(lines, index) {
      let paragraphLines = [];
      let i = index;

      while (i < lines.length &&
             lines[i].trim() !== '' &&
             !lines[i].match(/^(#{1,6}\s|```|>|\s*[-*]\s+|\s*\d+\.\s+|\|)/) &&
             !lines[i].match(/^(\*{3,}|-{3,}|_{3,})$/)) {
        paragraphLines.push(lines[i]);
        i++;
      }

      const content = this.parseInline(paragraphLines.join(' '));

      return {
        html: `<p>${content}</p>\n`,
        nextIndex: i
      };
    },

    // handles inline stuff like **bold** and [links](url)
    parseInline: function(text) {
      if (!text) return '';

      text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
      text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
      text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
      text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
      text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      text = text.replace(/_([^_]+)_/g, '<em>$1</em>');
      text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');

      return text;
    },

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
  window.LunaMD.MarkdownParser = MarkdownParser;

})();
