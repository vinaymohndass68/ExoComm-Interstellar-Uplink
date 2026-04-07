import React, { useEffect, useState } from 'react';

interface TypewriterProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
}

const Typewriter: React.FC<TypewriterProps> = ({ text, speed = 20, onComplete, className = '' }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    // Reset if text changes dramatically (new message), but handle streaming updates differently in parent
    // For this simple component, we assume 'text' is the full final text or accumulating text.
    // If text is accumulating, we just set it.
    
    // However, to make it look "typed" even if full text is provided instantly:
    if (speed === 0) {
      setDisplayedText(text);
      return;
    }

    let i = displayedText.length;
    if (text.length <= i) return; // No new characters

    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText(prev => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, speed);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  return <span className={className}>{displayedText}</span>;
};

export default Typewriter;