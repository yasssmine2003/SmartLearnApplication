import { useState, useRef, useEffect } from "react";

const SUGGESTIONS = ["Explique les boucles 🔄", "C'est quoi une fonction ? 🐍", "Corrige mon code 🐛"];

export default function AITutor() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Salut ! Je suis Nova, ton tuteur IA 🤖✨ Qu'est-ce que tu veux apprendre aujourd'hui ?" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef(null);

  const send = (text = input) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setIsTyping(true);
    // TODO Sprint 10 : remplacer par un vrai appel backend RAG/LangChain
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: "ai", text: "Bonne question ! (réponse simulée en attendant le Sprint 10 🙂)" }]);
      setIsTyping(false);
    }, 1200);
  };

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] h-[calc(100vh-64px)]">
      <div className="flex flex-col bg-[#F8FAFF]">
        <div className="bg-gradient-to-br from-violet-dark to-violet px-6 py-4.5 flex items-center gap-3.5 flex-shrink-0">
          <div className="relative">
            <div className="w-13 h-13 bg-white/20 rounded-full flex items-center justify-center text-2xl border-2 border-white/40">🤖</div>
            <div className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-green rounded-full border-2 border-white" />
          </div>
          <div className="flex-1">
            <div className="font-black text-xl text-white">Nova ✨</div>
            <div className="text-[13px] text-white/80">Ton tuteur IA · toujours disponible</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 flex flex-col gap-4.5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2.5 items-start ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-9.5 h-9.5 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${
                m.role === "ai" ? "bg-gradient-to-br from-violet-dark to-violet" : "bg-gradient-to-br from-green to-sky"
              }`}>
                {m.role === "ai" ? "🤖" : "🦊"}
              </div>
              <div className="max-w-[74%]">
                <div className={`rounded-2xl px-4.5 py-3.5 text-sm leading-relaxed ${
                  m.role === "ai"
                    ? "bg-white text-ink rounded-tl-md shadow-sm"
                    : "bg-gradient-to-br from-sky to-violet-dark text-white rounded-tr-md shadow-md"
                }`}>
                  {m.text}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-2.5 items-start">
              <div className="w-9.5 h-9.5 rounded-full bg-gradient-to-br from-violet-dark to-violet flex items-center justify-center text-lg">🤖</div>
              <div className="bg-white rounded-2xl rounded-tl-md px-4.5 py-3.5 shadow-sm flex gap-1.5 items-center">
                {[0, 1, 2].map((d) => (
                  <div key={d} className="w-2 h-2 bg-violet rounded-full animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="px-5 pb-2.5 flex gap-2 flex-wrap flex-shrink-0">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)} className="bg-[#EFF6FF] text-sky border border-[#BFDBFE] rounded-full px-3.5 py-1.5 text-xs font-bold">
              {s}
            </button>
          ))}
        </div>

        <div className="px-5 pb-4.5 pt-3 bg-white border-t-2 border-slate-100 flex-shrink-0">
          <div className="flex gap-2.5 items-center">
            <div className="flex-1 bg-[#F8FAFF] border-2 border-[#E8F0FE] rounded-2xl flex items-center gap-2 px-3.5 py-2.5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Demande n'importe quoi à Nova... 💬"
                className="flex-1 border-none bg-transparent text-sm outline-none"
              />
              <button className="text-xl opacity-55" title="Micro">🎤</button>
              <button className="text-xl opacity-55" title="Image">📷</button>
              <button className="text-xl opacity-55 font-mono" title="Code">{"{ }"}</button>
            </div>
            <button onClick={() => send()} className="w-12 h-12 bg-gradient-to-br from-violet-dark to-violet rounded-2xl flex items-center justify-center text-white text-xl flex-shrink-0 shadow-md">
              ➤
            </button>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex flex-col bg-white border-l border-[#E8F0FE] p-4.5">
        <div className="font-extrabold text-[15px] text-ink mb-3">📚 Sujet en cours</div>
        <div className="bg-violet/5 border-2 border-violet/20 rounded-2xl p-3.5 mb-5">
          <div className="font-bold text-violet-dark text-sm">🐍 Python — Boucles for</div>
          <div className="text-xs text-ink-soft mt-1">Chapitre 5 de Python débutant</div>
          <div className="h-1.5 bg-slate-100 rounded-full mt-2.5 overflow-hidden">
            <div className="h-full bg-violet rounded-full" style={{ width: "30%" }} />
          </div>
        </div>

        <div className="font-extrabold text-[15px] text-ink mb-3">💡 Astuces rapides</div>
        {[
          { title: "Syntaxe for", tip: "for item in collection:", color: "sky" },
          { title: "range()", tip: "for i in range(1, 11):", color: "green" },
        ].map((t) => (
          <div key={t.title} className={`bg-${t.color}/5 border border-${t.color}/25 rounded-xl p-3 mb-2.5`}>
            <div className={`font-bold text-[13px] text-${t.color}`}>{t.title}</div>
            <div className="font-mono text-xs text-slate-600 mt-1">{t.tip}</div>
          </div>
        ))}
      </div>
    </div>
  );
}