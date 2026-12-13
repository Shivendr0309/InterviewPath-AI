import { useRef } from "react";

function CodeEditor({ code, onChange, language }) {
  const editorRef = useRef(null);
  const gutterRef = useRef(null);
  const lineCount = Math.max(1, String(code || "").split("\n").length);

  const handleKeyDown = event => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const target = event.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const next = code.slice(0, start) + "    " + code.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      if (!editorRef.current) return;
      editorRef.current.focus();
      editorRef.current.setSelectionRange(start + 4, start + 4);
    });
  };

  const syncScroll = event => {
    if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop;
  };

  return (
    <div className="flex h-full min-h-[320px] overflow-hidden rounded-xl border border-white/10 bg-[#1B1015]">
      <div ref={gutterRef} aria-hidden="true" className="w-11 shrink-0 overflow-hidden border-r border-white/[0.06] bg-[#21141A] px-2 pt-4 text-right font-mono text-xs leading-6 text-white/25 select-none">
        {Array.from({ length: lineCount }, (_, index) => <div key={index}>{index + 1}</div>)}
      </div>
      <div className="relative min-w-0 flex-1">
        <div className="flex h-8 items-center justify-between border-b border-white/[0.06] px-3 text-[10px] font-semibold uppercase tracking-wider text-white/35">
          <span>{language || "Code"}</span>
          <span>UTF-8 · Spaces: 4</span>
        </div>
        <textarea
          ref={editorRef}
          value={code}
          onChange={event => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={syncScroll}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label={`${language} code editor`}
          className="block h-[calc(100%-2rem)] min-h-[288px] w-full resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-6 text-[#F8DDE7] caret-[#EF88AD] outline-none selection:bg-[#A53860]/50"
          style={{ tabSize: 4 }}
        />
      </div>
    </div>
  );
}

export default CodeEditor;
