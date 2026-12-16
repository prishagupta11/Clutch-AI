import React from "react";
import { PlusCircle, Send, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ChatMessage } from "../types";

interface AssistantScreenProps {
  chatSessions: { [sessionId: string]: ChatMessage[] };
  activeSessionId: string;
  onSelectSession: (sessionId: string) => void;
  onCreateNewTopic: () => void;
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (val: string) => void;
  isGeneratingAI: boolean;
  onSendMessage: (e?: React.FormEvent) => void;
  chatScrollRef: React.RefObject<HTMLDivElement | null>;
}

export const AssistantScreen: React.FC<AssistantScreenProps> = ({
  chatSessions,
  activeSessionId,
  onSelectSession,
  onCreateNewTopic,
  chatMessages,
  chatInput,
  setChatInput,
  isGeneratingAI,
  onSendMessage,
  chatScrollRef,
}) => {
  const sessionIds = Object.keys(chatSessions);
  const activeIdx = Math.max(0, sessionIds.indexOf(activeSessionId));

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4 sm:p-6 md:p-8 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Topic #{activeIdx + 1}
        </span>
        <button
          onClick={onCreateNewTopic}
          className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-blue-600 dark:text-blue-400 transition shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Topic</span>
        </button>
      </div>

      {/* Mobile topic switcher */}
      {sessionIds.length > 1 && (
        <div className="md:hidden flex gap-2 overflow-x-auto pb-1 scrollbar-hide shrink-0">
          {sessionIds.map((sessionId, index) => {
            const msgs = chatSessions[sessionId] || [];
            const firstUserMsg = msgs.find((m) => m.isUser)?.content;
            const label = firstUserMsg
              ? firstUserMsg.trim().split(/\s+/).slice(0, 4).join(" ")
              : `Topic #${index + 1}`;
            const isActive = activeSessionId === sessionId;
            return (
              <button
                key={sessionId}
                onClick={() => onSelectSession(sessionId)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-sm shrink-0 border transition max-w-[180px] truncate ${
                  isActive
                    ? "bg-blue-600 text-white border-blue-600 font-medium"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {/* Chat Messages Container */}
      <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col overflow-hidden shadow-sm">
        <div
          ref={chatScrollRef}
          className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar"
        >
          {chatMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4">
              <Sparkles className="w-10 h-10 text-blue-600 dark:text-blue-400 mb-3" />
              <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Start a conversation
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                Ask for study help, code examples, or say &quot;Schedule math review tomorrow at 2:30 PM&quot;.
              </p>
            </div>
          ) : (
            chatMessages.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border ${
                  m.isUser
                    ? "bg-blue-600 text-white border-blue-600 ml-6 sm:ml-12"
                    : m.type === "system"
                    ? "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 mr-4 sm:mr-10"
                }`}
              >
                <div
                  className={`flex items-center justify-between text-xs mb-1.5 ${
                    m.isUser ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <span className="font-semibold">{m.sender}</span>
                  <span>{m.timestamp}</span>
                </div>
                <div className="text-sm leading-relaxed">
                  <ReactMarkdown
                    components={{
                      h1: ({ node, ...props }) => (
                        <h1 className="text-base font-bold mt-2 mb-1.5" {...props} />
                      ),
                      h2: ({ node, ...props }) => (
                        <h2 className="text-sm font-bold mt-2 mb-1" {...props} />
                      ),
                      h3: ({ node, ...props }) => (
                        <h3 className="text-sm font-semibold mt-2 mb-1" {...props} />
                      ),
                      p: ({ node, ...props }) => (
                        <p className="mb-2 last:mb-0 text-sm leading-relaxed" {...props} />
                      ),
                      ul: ({ node, ...props }) => (
                        <ul className="list-disc pl-5 mb-2 space-y-1 text-sm" {...props} />
                      ),
                      ol: ({ node, ...props }) => (
                        <ol className="list-decimal pl-5 mb-2 space-y-1 text-sm" {...props} />
                      ),
                      li: ({ node, ...props }) => <li className="text-sm" {...props} />,
                      code: ({ node, className, children, ...props }: any) => {
                        const isBlock =
                          Boolean(className?.includes("language-")) ||
                          String(children).includes("\n");
                        return isBlock ? (
                          <pre className="bg-slate-900 text-slate-100 rounded-xl p-3 my-2 overflow-x-auto text-xs">
                            <code className={className} {...props}>
                              {children}
                            </code>
                          </pre>
                        ) : (
                          <code
                            className="bg-black/10 dark:bg-white/10 px-1.5 py-0.5 rounded text-xs"
                            {...props}
                          >
                            {children}
                          </code>
                        );
                      },
                      a: ({ node, ...props }) => (
                        <a
                          className="underline font-medium"
                          target="_blank"
                          rel="noreferrer"
                          {...props}
                        />
                      ),
                    }}
                  >
                    {m.content}
                  </ReactMarkdown>
                </div>
              </div>
            ))
          )}

          {isGeneratingAI && (
            <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400 text-sm py-2">
              <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span>Thinking...</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="grid grid-cols-2 gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => setChatInput("Give me a study plan for my math exam")}
          className="min-h-[44px] bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-left px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 truncate transition"
        >
          Study plan for math exam
        </button>
        <button
          type="button"
          onClick={() => setChatInput("Schedule coding practice tomorrow at 2:30 PM")}
          className="min-h-[44px] bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-left px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 truncate transition"
        >
          Schedule 2:30 PM practice
        </button>
      </div>

      {/* Message Input */}
      <form onSubmit={onSendMessage} className="flex gap-2.5 pt-1 shrink-0">
        <input
          type="text"
          placeholder="Ask Clutch AI or schedule a task..."
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          className="flex-1 min-h-[48px] bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 rounded-xl px-4 py-2.5 focus:outline-none placeholder-slate-400 text-sm transition"
        />
        <button
          type="submit"
          disabled={isGeneratingAI || !chatInput.trim()}
          aria-label="Send message"
          className="min-h-[48px] min-w-[48px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition shadow-sm"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
