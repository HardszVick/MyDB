import { useState, useRef } from "react";
import "./style.css";

const Editor = () => {
  const [texto, setTexto] = useState("");
  const dedicatedWords = ["SELECT", "FROM", "UPDATE"];
  const tablesName = ["maca", "banana", "users"];

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [caretPos, setCaretPos] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const highlight = (value: string) => {
    const tablesRegex = new RegExp(`\\b(${tablesName.join("|")})\\b`, "gi");
    const wordsRegex = new RegExp(`\\b(${dedicatedWords.join("|")})\\b`, "gi");

    return value
      .replace(wordsRegex, `<span class="highlight">$1</span>`)
      .replace(tablesRegex, `<span class="highlight-table">$1</span>`);
  };

  const getCurrentWord = (text: string, pos: number) => {
    const left = text.slice(0, pos);
    const match = left.match(/(\w+)$/);
    return match ? match[1] : "";
  };

  const applySuggestion = (suggestion: string) => {
    const before = texto.slice(0, caretPos).replace(/(\w+)$/, "");
    const after = texto.slice(caretPos);

    setTexto(before + suggestion + after);
    setShowSuggestions(false);

    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  return (
    <div className="editor">
      <div
        className="preview"
        dangerouslySetInnerHTML={{ __html: highlight(texto) }}
      />

      <textarea
        ref={textareaRef}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onScroll={(e) => {
          const target = e.target as HTMLTextAreaElement;
          document.querySelector(".preview")!.scrollTop = target.scrollTop;
        }}
        onKeyDown={(e) => {
          if (e.ctrlKey && e.code === "Space") {
            e.preventDefault();

            const target = e.target as HTMLTextAreaElement;
            const pos = target.selectionStart;

            setCaretPos(pos);

            const word = getCurrentWord(texto, pos);
            const all = [...dedicatedWords, ...tablesName];

            const filtered = all.filter((w) =>
              w.toLowerCase().startsWith(word.toLowerCase())
            );

            setSuggestions(filtered);
            setShowSuggestions(true);
          }

          if (e.key === "Escape") {
            setShowSuggestions(false);
          }
        }}
      />

      {showSuggestions && suggestions.length > 0 && (
        <ul className="autocomplete">
          {suggestions.map((s) => (
            <li key={s} onClick={() => applySuggestion(s)}>
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Editor;
