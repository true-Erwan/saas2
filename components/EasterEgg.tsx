"use client";

import { useEffect, useState } from "react";

export default function EasterEgg() {
  const [showImage, setShowImage] = useState(false);

  useEffect(() => {
    let keyBuffer: { char: string; time: number }[] = [];
    const targetWord = "arabe";

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if image is already shown
      if (showImage) return;

      const char = e.key.toLowerCase();
      const time = Date.now();

      keyBuffer.push({ char, time });

      // Keep only the last targetWord.length characters
      if (keyBuffer.length > targetWord.length) {
        keyBuffer.shift();
      }

      // Check if the current buffer matches the target word
      const currentWord = keyBuffer.map((k) => k.char).join("");
      
      if (currentWord === targetWord) {
        // Check the time difference between the first and last character
        const timeDiff = keyBuffer[keyBuffer.length - 1].time - keyBuffer[0].time;
        
        if (timeDiff <= 5000) {
          setShowImage(true);
          
          // Hide the image after 5 seconds
          setTimeout(() => {
            setShowImage(false);
          }, 5000);
          
          // Clear the buffer
          keyBuffer = [];
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showImage]);

  if (!showImage) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-300">
      <img
        src="/easter-egg.jpg"
        alt="Easter Egg"
        className="w-full h-full max-w-5xl max-h-[90vh] object-contain animate-in zoom-in-95 duration-300"
      />
    </div>
  );
}
