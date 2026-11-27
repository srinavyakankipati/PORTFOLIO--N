import { useEffect, useState } from "react";

function useTypingEffect(words, { typeSpeed = 95, deleteSpeed = 55, pause = 1200 } = {}) {
  const [text, setText] = useState(words[0] ?? "");

  useEffect(() => {
    if (!words.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    let wordIndex = 0;
    let characterIndex = words[0].length;
    let isDeleting = true;
    let timeoutId;

    const typeNextCharacter = () => {
      const word = words[wordIndex];
      characterIndex += isDeleting ? -1 : 1;
      setText(word.slice(0, characterIndex));

      let delay = isDeleting ? deleteSpeed : typeSpeed;

      if (!isDeleting && characterIndex === word.length) {
        isDeleting = true;
        delay = pause;
      } else if (isDeleting && characterIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }

      timeoutId = window.setTimeout(typeNextCharacter, delay);
    };

    timeoutId = window.setTimeout(typeNextCharacter, pause);
    return () => window.clearTimeout(timeoutId);
  }, [words, typeSpeed, deleteSpeed, pause]);

  return text;
}

export default useTypingEffect;
