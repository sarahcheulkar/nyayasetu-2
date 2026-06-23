import React, { useState, useEffect } from 'react';
import { useLang } from '../context/LanguageContext';

const translationCache = {};

export const dynamicTranslate = async (text, targetLang) => {
  if (!text || targetLang === 'en') return text;
  
  const cacheKey = `${targetLang}_${text}`;
  if (translationCache[cacheKey]) return translationCache[cacheKey];

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    const data = await response.json();
    
    const translatedText = data[0].map(item => item[0]).join('');
    translationCache[cacheKey] = translatedText;
    return translatedText;
  } catch (err) {
    console.error("Translation error:", err);
    return text; // fallback
  }
};

export default function TranslatedText({ children, as: Component = 'span', style, className }) {
  const { lang } = useLang();
  const [translated, setTranslated] = useState(children);

  useEffect(() => {
    let isMounted = true;
    
    if (typeof children !== 'string' || lang === 'en') {
      setTranslated(children);
      return;
    }

    dynamicTranslate(children, lang).then(res => {
      if (isMounted) setTranslated(res);
    });

    return () => { isMounted = false; };
  }, [children, lang]);

  return <Component style={style} className={className}>{translated}</Component>;
}
