import { typeOf } from '@ember/utils';
import { helper } from '@ember/component/helper';
import { htmlSafe } from '@ember/template';
import { urlRegex, shortenUrl } from 'ember-linkify/utils/url-regex';

const ALLOWED_ATTRIBUTE_NAMES = ['rel', 'class', 'target'];

// Ember 6 drops the `Ember.Handlebars` global this helper used to call into for escaping.
// This is Handlebars' own well-known implementation, copied verbatim, not a guess at behavior.
const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '`': '&#x60;',
  '=': '&#x3D;',
};
const BAD_CHARS = /[&<>"'`=]/g;

function escapeExpression(string) {
  if (typeof string !== 'string') {
    if (string && typeof string.toHTML === 'function') {
      return string.toHTML();
    } else if (string == null) {
      return '';
    }
    string = String(string);
  }

  return string.replace(BAD_CHARS, char => HTML_ESCAPES[char]);
}

export function linkify(params, options) {
  let textToLinkify = escapeExpression(params[0]);
  const sharedAttributes = opts2attrs(options);

  textToLinkify = textToLinkify.replace(urlRegex(), function (s) {
    let url;
    let displayText = s.trim();

    if (s.trim().match(/^www\./gi)) {
      if (options && options.defaultScheme) {
        url = options.defaultScheme + '://' + s.trim();
      } else {
        url = '//' + s.trim();
      }
    } else {
      url = s.trim();
    }

    if (options && options.urlLength && options.urlLength > 0) {
      displayText = shortenUrl(displayText, options.urlLength);
    }

    return `<a href="${url}"${sharedAttributes}>${displayText}</a>`;
  });

  return htmlSafe(textToLinkify);
}

export default helper(linkify);

function opts2attrs(options) {
  const stringOfAttributes = [''];

  if (typeOf(options) === 'object') {
    for (let i = 0; i < ALLOWED_ATTRIBUTE_NAMES.length; i++) {
      const attributeName = ALLOWED_ATTRIBUTE_NAMES[i];
      if (attributeName in options) {
        stringOfAttributes.push(`${attributeName}="${options[attributeName]}"`);
      }
    }
  }

  return stringOfAttributes.join(' ');
}
