import { useEffect } from 'react';
import { useLang } from '../../context/LanguageContext';
import { translationDictionary } from '../../utils/translationDictionary';

export default function DynamicDOMTranslator() {
  const { lang } = useLang();

  useEffect(() => {
    const dict = translationDictionary[lang] || {};

    const translateText = (text) => {
      if (!text) return text;
      
      const trimmed = text.trim();
      if (!trimmed) return text;

      const PROTECTED_TERMS = ['IPC', 'BNS', 'BNSS', 'FIR', 'RTI', 'Habeas Corpus', 'Mandamus', 'Certiorari', 'Quo Warranto', 'PIL', 'SC', 'HC'];
      
      // If the entire text is just a protected term, don't translate
      if (PROTECTED_TERMS.includes(trimmed.toUpperCase()) || PROTECTED_TERMS.includes(trimmed)) {
        return text;
      }

      // 1. Exact match check
      if (dict[trimmed]) {
        return text.replace(trimmed, dict[trimmed]);
      }

      // 2. Case-insensitive exact match check
      const lower = trimmed.toLowerCase();
      for (const [eng, trans] of Object.entries(dict)) {
        if (eng.toLowerCase() === lower) {
          return text.replace(trimmed, trans);
        }
      }

      // 3. Substring replacement with smart word boundary regex
      let result = text;
      let replaced = false;

      // Sort dictionary keys by length descending to match longest phrases first!
      const sortedKeys = Object.keys(dict).sort((a, b) => b.length - a.length);

      for (const eng of sortedKeys) {
        if (result.toLowerCase().includes(eng.toLowerCase())) {
          const escapedKey = eng.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          let regexStr = escapedKey;
          if (/^[a-zA-Z0-9]/.test(eng)) {
            regexStr = '\\b' + regexStr;
          }
          if (/[a-zA-Z0-9]$/.test(eng)) {
            regexStr = regexStr + '\\b';
          }
          const regex = new RegExp(regexStr, 'gi');
          const newResult = result.replace(regex, dict[eng]);
          if (newResult !== result) {
            result = newResult;
            replaced = true;
          }
        }
      }

      if (replaced) return result;

      // 4. Handle dynamic name patterns
      if (trimmed.startsWith('Welcome,') && trimmed.endsWith('!')) {
        const name = trimmed.replace('Welcome,', '').replace('!', '').trim();
        if (lang === 'hi') {
          return `स्वागत है, ${name}! 🙏`;
        } else if (lang === 'mr') {
          return `स्वागत आहे, ${name}! 🙏`;
        }
      }

      return text;
    };

    const translateNode = (node) => {
      // Ignore scripts, styles, textareas, inputs, and other non-text elements
      const parentTagName = node.parentNode?.tagName?.toUpperCase();
      const parentClassNameRaw = node.parentNode?.className || '';
      const parentClassNameStr = typeof parentClassNameRaw === 'string' 
        ? parentClassNameRaw 
        : (parentClassNameRaw && typeof parentClassNameRaw === 'object' && 'baseVal' in parentClassNameRaw) 
          ? parentClassNameRaw.baseVal || '' 
          : '';
      
      if (
        ['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'NOSCRIPT', 'CODE'].includes(parentTagName) || 
        parentClassNameStr.includes('notranslate') || 
        parentClassNameStr.includes('legal-term')
      ) {
        return;
      }

      if (node.nodeType === Node.TEXT_NODE) {
        // Save original English if not present
        if (node._originalEnglish === undefined) {
          node._originalEnglish = node.nodeValue || '';
        }

        // If the nodeValue was updated by React externally (different from what we translated it to),
        // we must update our cached original English string!
        if (node._lastTranslatedValue !== undefined && node.nodeValue !== node._lastTranslatedValue) {
          node._originalEnglish = node.nodeValue || '';
        }

        const originalVal = node._originalEnglish;
        
        if (lang === 'en') {
          if (node.nodeValue !== originalVal) {
            node.nodeValue = originalVal;
          }
          node._lastTranslatedValue = originalVal;
          return;
        }

        if (originalVal && originalVal.trim().length > 0) {
          const newVal = translateText(originalVal);
          if (newVal !== originalVal && node.nodeValue !== newVal) {
            node.nodeValue = newVal;
          }
          node._lastTranslatedValue = node.nodeValue;
        }
      }
    };

    const translateElementAttributes = (element) => {
      const tagName = element.tagName.toUpperCase();
      if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(tagName)) return;

      // Translate placeholder
      if (element.hasAttribute('placeholder')) {
        const originalPlaceholder = element.getAttribute('placeholder');
        if (originalPlaceholder) {
          if (element._originalPlaceholder === undefined) {
            element._originalPlaceholder = originalPlaceholder;
          }
          
          if (element._lastTranslatedPlaceholder !== undefined && element.getAttribute('placeholder') !== element._lastTranslatedPlaceholder) {
            element._originalPlaceholder = element.getAttribute('placeholder') || '';
          }

          if (lang === 'en') {
            if (element.getAttribute('placeholder') !== element._originalPlaceholder) {
              element.setAttribute('placeholder', element._originalPlaceholder);
            }
            element._lastTranslatedPlaceholder = element._originalPlaceholder;
          } else {
            const newVal = translateText(element._originalPlaceholder);
            if (element.getAttribute('placeholder') !== newVal) {
              element.setAttribute('placeholder', newVal);
            }
            element._lastTranslatedPlaceholder = newVal;
          }
        }
      }

      // Translate input button values
      if (tagName === 'INPUT' && ['button', 'submit', 'reset'].includes(element.getAttribute('type'))) {
        const originalValue = element.getAttribute('value');
        if (originalValue) {
          if (element._originalValue === undefined) {
            element._originalValue = originalValue;
          }

          if (element._lastTranslatedValue !== undefined && element.getAttribute('value') !== element._lastTranslatedValue) {
            element._originalValue = element.getAttribute('value') || '';
          }

          if (lang === 'en') {
            if (element.getAttribute('value') !== element._originalValue) {
              element.setAttribute('value', element._originalValue);
            }
            element._lastTranslatedValue = element._originalValue;
          } else {
            const newVal = translateText(element._originalValue);
            if (element.getAttribute('value') !== newVal) {
              element.setAttribute('value', newVal);
            }
            element._lastTranslatedValue = newVal;
          }
        }
      }
    };

    const traverseAndTranslate = (root) => {
      if (root.nodeType === Node.ELEMENT_NODE) {
        translateElementAttributes(root);
      }
      
      const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );

      let node;
      while ((node = walker.nextNode())) {
        translateNode(node);
      }

      // Also query selector elements that might have placeholder/value
      if (root.querySelectorAll) {
        const elements = root.querySelectorAll('[placeholder], input[type="button"], input[type="submit"]');
        elements.forEach(translateElementAttributes);
      }
    };

    // Run initial translation on mount or language change
    traverseAndTranslate(document.body);

    // Set up MutationObserver to translate newly mounted or updated nodes
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.TEXT_NODE) {
              translateNode(node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              traverseAndTranslate(node);
            }
          }
        } else if (mutation.type === 'characterData') {
          translateNode(mutation.target);
        } else if (mutation.type === 'attributes') {
          const target = mutation.target;
          if (target.nodeType === Node.ELEMENT_NODE) {
            translateElementAttributes(target);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'value']
    });

    return () => observer.disconnect();
  }, [lang]);

  return null;
}
