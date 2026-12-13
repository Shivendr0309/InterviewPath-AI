import { useEffect, useRef, useState } from "react";

const MONACO_VERSION = "0.52.2";
let monacoLoaderPromise;

const loadMonaco = () => {
  if (window.monaco?.editor) return Promise.resolve(window.monaco);
  if (monacoLoaderPromise) return monacoLoaderPromise;

  monacoLoaderPromise = new Promise((resolve, reject) => {
    const src = `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/${MONACO_VERSION}/min/vs/loader.js`;
    let script = document.querySelector(`script[data-monaco-loader="${MONACO_VERSION}"]`);
    const onReady = () => {
      if (!window.require) return reject(new Error("Monaco loader did not initialize."));
      window.MonacoEnvironment = {
        getWorkerUrl: () => `data:text/javascript;charset=utf-8,${encodeURIComponent("self.MonacoEnvironment={baseUrl:'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/" + MONACO_VERSION + "/min/'};importScripts('https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/" + MONACO_VERSION + "/min/vs/base/worker/workerMain.js');")}`,
      };
      window.require.config({ paths: { vs: `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/${MONACO_VERSION}/min/vs` } });
      window.require(["vs/editor/editor.main"], () => resolve(window.monaco), reject);
    };
    if (script?.dataset.loaded === "true") return onReady();
    if (!script) {
      script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.dataset.monacoLoader = MONACO_VERSION;
      script.onload = () => { script.dataset.loaded = "true"; onReady(); };
      script.onerror = () => reject(new Error("Unable to load Monaco from the CDN."));
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", () => { script.dataset.loaded = "true"; onReady(); }, { once: true });
      script.addEventListener("error", () => reject(new Error("Unable to load Monaco from the CDN.")), { once: true });
    }
  }).catch(error => {
    monacoLoaderPromise = null;
    throw error;
  });

  return monacoLoaderPromise;
};

const LANGUAGE_IDS = {
  C: "c",
  "C++": "cpp",
  "C#": "csharp",
  Java: "java",
  Python: "python",
  JavaScript: "javascript",
  Go: "go",
  Rust: "rust",
  PHP: "php",
  Ruby: "ruby",
  Kotlin: "kotlin",
  TypeScript: "typescript",
  Swift: "swift",
  Bash: "shell",
  SQL: "sql",
};

function CodeEditor({ code, onChange, language, height = "100%" }) {
  const hostRef = useRef(null);
  const editorRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const codeRef = useRef(code);
  const languageRef = useRef(language);
  const [editorError, setEditorError] = useState("");

  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);
  useEffect(() => { codeRef.current = code; languageRef.current = language; }, [code, language]);

  useEffect(() => {
    let disposed = false;
    let subscription;

    loadMonaco().then(monaco => {
      if (disposed || !hostRef.current) return;
      const editor = monaco.editor.create(hostRef.current, {
        value: code || "",
        language: LANGUAGE_IDS[language] || "plaintext",
        theme: "vs-dark",
        automaticLayout: true,
        minimap: { enabled: true, scale: 0.8 },
        fontSize: 13,
        lineHeight: 22,
        fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
        fontLigatures: true,
        tabSize: 4,
        insertSpaces: true,
        scrollBeyondLastLine: false,
        roundedSelection: true,
        padding: { top: 14, bottom: 14 },
        wordWrap: "on",
        renderLineHighlight: "all",
        cursorBlinking: "smooth",
        smoothScrolling: true,
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        bracketPairColorization: { enabled: true },
      });
      editorRef.current = editor;
      subscription = editor.onDidChangeModelContent(() => onChangeRef.current(editor.getValue()));
      editor.focus();
    }).catch(error => {
      if (!disposed) setEditorError(error.message || "Monaco could not be loaded.");
    });

    return () => {
      disposed = true;
      subscription?.dispose();
      editorRef.current?.dispose();
      editorRef.current = null;
    };
  // The editor instance is created once per mounted workspace; prop updates are applied below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = window.monaco;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (model && model.getLanguageId() !== (LANGUAGE_IDS[language] || "plaintext")) {
      monaco.editor.setModelLanguage(model, LANGUAGE_IDS[language] || "plaintext");
    }
    if (editor.getValue() !== code) editor.setValue(code || "");
  }, [code, language]);

  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden rounded-xl bg-[#1B1015]" style={{ height }}>
      <div ref={hostRef} className="h-full min-h-[320px] w-full" aria-label={`${language} Monaco code editor`} />
      {editorError && <div className="absolute inset-x-3 bottom-3 rounded-lg border border-amber-300/30 bg-[#3A2430] p-3 text-xs text-amber-100 shadow-lg"><strong>Editor fallback:</strong> {editorError} You can still use the plain editor below.</div>}
      {editorError && <textarea value={code} onChange={event => onChange(event.target.value)} spellCheck={false} className="absolute inset-0 h-full min-h-[320px] w-full resize-none bg-[#1B1015] p-4 font-mono text-sm leading-6 text-pink-100 outline-none" aria-label={`${language} fallback code editor`} />}
    </div>
  );
}

export default CodeEditor;
