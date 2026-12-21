"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  Mic,
  Plus,
  Sparkles,
  Sun,
  Moon,
  MoreHorizontal,
  Code,
  BriefcaseBusiness,
  Camera,
  Mail,
  RotateCcw,
  Search,
  X,
  Copy,
  ThumbsUp,
  ThumbsDown,
  FolderGit2,
  Zap,
  Check,
  AtSign,
} from "lucide-react";
import { motion } from "framer-motion";

const suggestions = [
  "What is Srishti building?",
  "Shipped projects",
  "Work history",
  "Tech stack",
  "Why hire Srishti?",
  "Beyond coding",
];

const sitePages = [
  { label: "Home", href: "/", description: "Welcome page" },
  { label: "Chat", href: "/chat", description: "Ask Srishti's AI assistant" },
  { label: "Side projects", href: "/projects", description: "Projects and things I've built" },
  { label: "Experience", href: "/experience", description: "Skills and education" },
  { label: "Photography", href: "/photography", description: "Photos and moments" },
  { label: "Contact", href: "/contact", description: "Get in touch" },
];

const projects = [
  "SnapLink",
  "CertiScan",
  "Business Automation System",
  "AgentCloud",
];

const commands = [
  { label: "About me", prompt: "Tell me about Srishti and her background." },
  { label: "Projects", prompt: "Tell me about Srishti's projects." },
  { label: "Tech stack", prompt: "What technologies does Srishti work with?" },
  { label: "Experience", prompt: "Tell me about Srishti's experience and education." },
  { label: "Why hire me?", prompt: "Why should a company hire Srishti?" },
];

type ChatMessage = {
  role: "user" | "model";
  content: string;
};

type ApiError = {
  error?: string;
};

type ResponseMode = "Fast" | "High";

type SpeechRecognitionAlternativeLike = { transcript: string };
type SpeechRecognitionResultLike = {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
};
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

export default function ChatHome() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [plusOpen, setPlusOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState(false);
  const [siteSearchOpen, setSiteSearchOpen] = useState(false);

  const [siteSearch, setSiteSearch] = useState("");
  const [responseMode, setResponseMode] = useState<ResponseMode>("High");
  const [lightTheme, setLightTheme] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messageFeedback, setMessageFeedback] = useState<Record<number, "up" | "down">>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSiteSearchOpen(true);
        closeMenus();
      }

      if (event.key === "Escape") {
        closeMenus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (siteSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [siteSearchOpen]);

  const closeMenus = () => {
    setPlusOpen(false);
    setMoreOpen(false);
    setModelOpen(false);
    setProjectMenuOpen(false);
    setCommandMenuOpen(false);
    setSiteSearchOpen(false);
  };

  const filteredPages = sitePages.filter((page) =>
    `${page.label} ${page.description}`
      .toLowerCase()
      .includes(siteSearch.toLowerCase())
  );

  const requestReply = async (conversation: ChatMessage[]) => {
    if (abortControllerRef.current) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: conversation,
          responseMode,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorMessage = `Request failed (${response.status})`;

        try {
          const data: ApiError = await response.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // Keep fallback error message.
        }

        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error("Streaming response is unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let completeResponse = "";

      const appendText = async (text: string) => {
        if (!text || abortControllerRef.current !== controller) return;

        // Reveal a few words at a time so the answer is readable while streaming.
        const pieces = text.match(/\\S+\\s*/g) ?? [text];

        for (const piece of pieces) {
          if (abortControllerRef.current !== controller) return;

          completeResponse += piece;

          setMessages((previous) => {
            const updated = [...previous];
            const lastIndex = updated.length - 1;
            const lastMessage = updated[lastIndex];

            if (lastMessage?.role === "model") {
              updated[lastIndex] = {
                ...lastMessage,
                content: lastMessage.content + piece,
              };
            } else {
              updated.push({ role: "model", content: piece });
            }

            return updated;
          });

          await new Promise((resolve) => setTimeout(resolve, 32));
        }
      };

      while (true) {
        const { done, value } = await reader.read();

        if (abortControllerRef.current !== controller) {
          await reader.cancel().catch(() => {});
          return;
        }

        if (done) break;
        await appendText(decoder.decode(value, { stream: true }));
      }

      await appendText(decoder.decode());

      if (!completeResponse.trim()) {
        throw new Error("Gemini returned an empty response.");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      console.error("Chat streaming error:", err);

      if (abortControllerRef.current === controller) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the AI assistant."
        );
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setLoading(false);
      }
    }
  };

  const handleSend = (text: string) => {
    const trimmedMessage = text.trim();

    if (!trimmedMessage || abortControllerRef.current) return;

    const updatedMessages = [
      ...messages,
      { role: "user" as const, content: trimmedMessage },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setError("");
    closeMenus();

    void requestReply(updatedMessages);
  };

  const handleRetry = () => {
    if (abortControllerRef.current || messages.length === 0) return;

    const conversation =
      messages[messages.length - 1].role === "model"
        ? messages.slice(0, -1)
        : messages;

    setMessages(conversation);
    setError("");
    void requestReply(conversation);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSend(message);
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      speechRecognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const speechWindow = window as SpeechWindow;
    const Recognition =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setError("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let transcript = "";

      for (
        let index = event.resultIndex;
        index < event.results.length;
        index += 1
      ) {
        transcript += event.results[index][0].transcript;
      }

      if (transcript.trim()) {
        setMessage(
          (previous) =>
            `${previous}${previous && !previous.endsWith(" ") ? " " : ""}${transcript}`
        );
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);

      if (event.error !== "no-speech" && event.error !== "aborted") {
        setError("Couldn't access voice input. Please check your microphone permission.");
      }
    };

    recognition.onend = () => setIsListening(false);

    speechRecognitionRef.current = recognition;
    setError("");
    setIsListening(true);
    recognition.start();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend(message);
    }
  };

  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setMessages([]);
    setMessage("");
    setError("");
    setLoading(false);
    closeMenus();
  };

  const handleCopyPageLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMoreOpen(false);
    } catch {
      setError("Unable to copy the page link.");
    }
  };

  const showTypingIndicator =
    loading && messages[messages.length - 1]?.role !== "model";

  return (
    <section className={`ai-home ${lightTheme ? "light-theme" : ""}`}>
      <header className="ai-topbar">
        <button
          type="button"
          className="chat-new-button"
          onClick={handleNewChat}
        >
          {messages.length > 0 ? (
            <span className="chat-current-question">
              {[...messages].reverse().find((item) => item.role === "user")?.content ?? "New chat"}
            </span>
          ) : (
            <>
              <RotateCcw size={14} />
              New chat
            </>
          )}
        </button>

        <div className="ai-top-actions">
          <a
            href="https://github.com/sriicodes"
            target="_blank"
            rel="noopener noreferrer"
            className="github-link chat-github-link"
          >
            GitHub <ArrowUpRight size={15} />
          </a>

          <div className="chat-menu-wrap">
            <button
              className={`top-icon ${moreOpen ? "menu-trigger-active" : ""}`}
              aria-label="More options"
              type="button"
              onClick={() => {
                setMoreOpen(!moreOpen);
                setPlusOpen(false);
                setModelOpen(false);
              }}
            >
              <MoreHorizontal size={20} />
            </button>

            {moreOpen && (
              <div className="chat-dropdown top-dropdown">
                <button onClick={handleNewChat}>
                  <RotateCcw size={17} />
                  <span>New chat</span>
                </button>

                <button
                  onClick={() => {
                    setMoreOpen(false);
                    setSiteSearchOpen(true);
                  }}
                >
                  <Search size={17} />
                  <span>Search the site</span>
                  <kbd>Ctrl K</kbd>
                </button>

                <button onClick={handleCopyPageLink}>
                  <Copy size={17} />
                  <span>Copy page link</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="top-icon"
            aria-label={lightTheme ? "Switch to dark theme" : "Switch to light theme"}
            title={lightTheme ? "Switch to dark theme" : "Switch to light theme"}
            onClick={() => setLightTheme((previous) => !previous)}
          >
            {lightTheme ? <Moon size={19} /> : <Sun size={19} />}
          </button>
        </div>
      </header>

      <motion.div
        className={`ai-content ${messages.length > 0 ? "chat-active" : ""}`}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {messages.length === 0 && (
          <>
            <div className="ai-identity">
              <div className="mini-avatar">S</div>
              <span>Srishti Sinha · Software Developer</span>
            </div>

            <motion.h1
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.055, delayChildren: 0.12 } },
              }}
            >
              {"What do you want to know about Srishti?".split(" ").map((word, index) => (
                <motion.span
                  key={`${word}-${index}`}
                  className="hero-word"
                  variants={{
                    hidden: { opacity: 0, y: 9, filter: "blur(9px)" },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                >
                  {word}{index < 7 ? " " : ""}
                </motion.span>
              ))}
            </motion.h1>

            <p className="ai-subtitle">
              Ask me about my projects, technical journey, skills or anything else.
            </p>

            <div className="social-shortcuts">
              <a
                href="https://github.com/sriicodes"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code size={15} />
                GitHub
              </a>

              <a
                href="https://www.linkedin.com/in/srishtisinha3006/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <BriefcaseBusiness size={15} />
                LinkedIn
              </a>

              <a
                href="https://vsco.co/srishtii-jpg/gallery"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Camera size={15} />
                VSCO
              </a>

              <a href="mailto:srishtiatwork25@gmail.com">
                <Mail size={15} />
                Email
              </a>
            </div>
          </>
        )}

        {messages.length > 0 && (
          <div className="chat-conversation">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${
                  item.role === "user"
                    ? "chat-message-user"
                    : "chat-message-assistant"
                }`}
              >
                <div className="chat-message-content">
                  {item.role === "model" ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {item.content}
                    </ReactMarkdown>
                  ) : (
                    item.content
                  )}
                </div>
              </div>
            ))}

            {showTypingIndicator && (
              <div className="chat-message chat-message-assistant chat-working-state" aria-label="Generating response">
                <div className="typing-indicator">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {messages.length > 0 && messages[messages.length - 1].role === "model" && !loading && (
              <div className="chat-response-extras">
                <div className="response-feedback" aria-label="Rate this response">
                  <button
                    type="button"
                    aria-label="Copy response"
                    title="Copy response"
                    onClick={() => {
                      const latestReply = messages[messages.length - 1]?.content ?? "";
                      void navigator.clipboard?.writeText(latestReply);
                    }}
                  >
                    <Copy size={17} />
                  </button>
                  <button
                    type="button"
                    aria-label="Helpful response"
                    title="Helpful"
                    className={messageFeedback[messages.length - 1] === "up" ? "is-selected" : ""}
                    onClick={() => setMessageFeedback((current) => ({ ...current, [messages.length - 1]: "up" }))}
                  >
                    <ThumbsUp size={17} />
                  </button>
                  <button
                    type="button"
                    aria-label="Not helpful response"
                    title="Not helpful"
                    className={messageFeedback[messages.length - 1] === "down" ? "is-selected" : ""}
                    onClick={() => setMessageFeedback((current) => ({ ...current, [messages.length - 1]: "down" }))}
                  >
                    <ThumbsDown size={17} />
                  </button>
                </div>
                <div className="chat-followups">
                  {["Show me the projects", "Walk me through her experience", "What's her tech stack?"].map((prompt) => (
                    <button key={prompt} type="button" onClick={() => handleSend(prompt)} disabled={loading}>
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}

        {error && (
          <div className="chat-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={handleRetry} disabled={loading}>
              Retry
            </button>
          </div>
        )}

        <form className="chat-input-box" onSubmit={handleSubmit}>
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={messages.length > 0 ? "Ask a follow-up" : "Ask about Srishti's projects, stack or experience..."}
            rows={2}
            maxLength={4000}
            disabled={loading}
          />

          <div className="chat-input-actions">
            <div className="chat-input-left">
              <div className="chat-menu-wrap">
                <button
                  type="button"
                  aria-label="More tools"
                  className={`input-tool-button ${plusOpen ? "menu-trigger-active" : ""}`}
                  onClick={() => {
                    setPlusOpen(!plusOpen);
                    setMoreOpen(false);
                    setModelOpen(false);
                    setProjectMenuOpen(false);
                    setCommandMenuOpen(false);
                  }}
                >
                  <Plus size={20} />
                </button>

                {plusOpen && (
                  <div className="chat-dropdown plus-dropdown">
                    {!projectMenuOpen &&
                      !commandMenuOpen &&
                      !siteSearchOpen && (
                        <>
                          <button onClick={() => setProjectMenuOpen(true)}>
                            <AtSign size={18} />
                            <span>
                              <strong>Ask about a project</strong>
                              <small>Start a question about something I've built</small>
                            </span>
                          </button>

                          <button onClick={() => setCommandMenuOpen(true)}>
                            <Code size={18} />
                            <span>
                              <strong>Slash commands</strong>
                              <small>Quick prompts for common questions</small>
                            </span>
                          </button>

                          <button
                            onClick={() => {
                              setPlusOpen(false);
                              setSiteSearchOpen(true);
                            }}
                          >
                            <Search size={18} />
                            <span>
                              <strong>Search the site</strong>
                              <small>Pages, projects and links</small>
                            </span>
                          </button>
                        </>
                      )}

                    {projectMenuOpen && (
                      <>
                        <div className="dropdown-subheading">
                          <button onClick={() => setProjectMenuOpen(false)}>
                            <X size={15} />
                          </button>
                          Choose a project
                        </div>

                        {projects.map((project) => (
                          <button
                            key={project}
                            onClick={() =>
                              handleSend(
                                `Tell me about ${project} and how Srishti built it.`
                              )
                            }
                          >
                            <FolderGit2 size={17} />
                            <span>{project}</span>
                          </button>
                        ))}
                      </>
                    )}

                    {commandMenuOpen && (
                      <>
                        <div className="dropdown-subheading">
                          <button onClick={() => setCommandMenuOpen(false)}>
                            <X size={15} />
                          </button>
                          Quick prompts
                        </div>

                        {commands.map((command) => (
                          <button
                            key={command.label}
                            onClick={() => handleSend(command.prompt)}
                          >
                            <Sparkles size={17} />
                            <span>{command.label}</span>
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="chat-menu-wrap">
                <button
                  type="button"
                  className="model-selector"
                  onClick={() => {
                    setModelOpen(!modelOpen);
                    setPlusOpen(false);
                    setMoreOpen(false);
                  }}
                >
                  <Sparkles size={18} />
                  <span>AI Assistant</span>
                  <span className="model-mode-label">{responseMode}</span>
                </button>

                {modelOpen && (
                  <div className="chat-dropdown model-dropdown">
                    <button
                      onClick={() => {
                        setResponseMode("High");
                        setModelOpen(false);
                      }}
                    >
                      <Sparkles size={17} />
                      <span>
                        <strong>High</strong>
                        <small>More detailed responses</small>
                      </span>
                      {responseMode === "High" && <Check size={16} />}
                    </button>

                    <button
                      onClick={() => {
                        setResponseMode("Fast");
                        setModelOpen(false);
                      }}
                    >
                      <Zap size={17} />
                      <span>
                        <strong>Fast</strong>
                        <small>Quick responses</small>
                      </span>
                      {responseMode === "Fast" && <Check size={16} />}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="chat-input-right">
              <button
                type="button"
                className={`mic-button ${isListening ? "mic-listening" : ""}`}
                onClick={toggleVoiceInput}
                aria-label={isListening ? "Stop voice input" : "Start voice input"}
                title={isListening ? "Stop voice input" : "Voice input"}
                disabled={loading}
              >
                <Mic size={19} />
              </button>

              <button
                type="submit"
                className="send-button"
                disabled={!message.trim() || loading}
                aria-label="Send message"
                title="Send message"
              >
                <ArrowUp size={20} />
              </button>
            </div>
          </div>
        </form>

        {messages.length === 0 && (
          <div className="prompt-suggestions">
            {suggestions.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                disabled={loading}
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        <p className="ai-footer">
          Grounded in Srishti's portfolio, projects and experience
        </p>
      </motion.div>

      {siteSearchOpen && (
        <div
          className="site-search-backdrop"
          onClick={() => setSiteSearchOpen(false)}
        >
          <div
            className="site-search-panel"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search this site"
          >
            <div className="site-search-input-wrap">
              <Search size={19} />
              <input
                ref={searchInputRef}
                value={siteSearch}
                onChange={(event) => setSiteSearch(event.target.value)}
                placeholder="Search pages, projects and links..."
              />
              <button
                onClick={() => setSiteSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={18} />
              </button>
            </div>

            <div className="site-search-results">
              <span className="search-results-label">PAGES</span>

              {filteredPages.length > 0 ? (
                filteredPages.map((page) => (
                  <Link
                    key={page.href}
                    href={page.href}
                    onClick={() => setSiteSearchOpen(false)}
                  >
                    <span>
                      <strong>{page.label}</strong>
                      <small>{page.description}</small>
                    </span>
                    <ArrowUp size={15} />
                  </Link>
                ))
              ) : (
                <p className="site-search-empty">No matching pages found.</p>
              )}
            </div>

            <div className="site-search-footer">
              <span><kbd>ESC</kbd> to close</span>
              <span>Search Srishti's portfolio</span>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .ai-home {
          --chat-bg: #141414;
          --chat-panel: #1e1e1e;
          --chat-border: #353535;
          --chat-text: #ededed;
          --chat-muted: #929292;
          position: relative;
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100dvh;
          min-height: 0;
          padding: 0;
          overflow: hidden;
          color: var(--chat-text);
          background: transparent;
          box-sizing: border-box;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: 14px;
          font-weight: 400;
          letter-spacing: -0.012em;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .ai-home *,
        .ai-home *::before,
        .ai-home *::after {
          box-sizing: border-box;
          font-family: inherit;
        }

        .ai-topbar {
          position: absolute;
          z-index: 20;
          inset: 14px 24px auto 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 36px;
        }

        .chat-new-button {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 7px 0;
          border: 0;
          background: transparent;
          color: var(--chat-text);
          font: inherit;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .chat-new-button svg {
          display: none;
        }

        .ai-top-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .chat-github-link {
          display: inline-flex !important;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: center;
          gap: 6px;
          min-height: 36px;
          padding: 0 12px;
          border: 1px solid var(--chat-border);
          border-radius: 10px;
          color: var(--chat-muted);
          text-decoration: none;
          font-size: 13px;
          white-space: nowrap;
        }

        .chat-github-link svg {
          flex: 0 0 auto;
        }

        .top-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          padding: 0;
          border: 0;
          border-radius: 9px;
          color: var(--chat-muted);
          background: transparent;
          cursor: pointer;
        }

        .top-icon:hover {
          background: rgba(128, 128, 128, 0.12);
          color: var(--chat-text);
        }

        .chat-menu-wrap {
          position: relative;
        }

        .ai-content {
          width: min(900px, calc(100% - 64px));
          max-width: 900px;
          min-height: 0;
          height: auto;
          flex: 1 1 0;
          margin: 0 auto;
          padding: 104px 0 22px;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          position: relative;
          left: 0;
          overflow: hidden;
        }

        .ai-content:not(.chat-active) .ai-identity {
          align-self: center;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-height: 36px;
          padding: 5px 13px 5px 7px;
          border: 1px solid var(--chat-border);
          border-radius: 24px;
          background: var(--chat-panel);
          color: #c5c5c5;
          font-size: 13px;
        }

        .mini-avatar {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 27px;
          height: 27px;
          border-radius: 50%;
          background: #45503d;
          color: #fff;
          font-weight: 700;
        }

        .ai-content > h1 {
          margin: 25px 0 0;
          color: var(--chat-text);
          text-align: center;
          font-size: clamp(30px, 3vw, 42px);
          line-height: 1.16;
          letter-spacing: -1.7px;
          font-weight: 600;
        }

        .ai-subtitle {
          display: none;
          margin: 18px 0 0;
          color: var(--chat-muted);
          text-align: center;
          font-size: 16px;
          line-height: 1.5;
        }

        .social-shortcuts {
          display: none;
        }

        .social-shortcuts a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 31px;
          padding: 0 11px;
          border: 1px solid var(--chat-border);
          border-radius: 8px;
          background: var(--chat-panel);
          color: #bdbdbd;
          text-decoration: none;
          font-size: 12px;
          white-space: nowrap;
        }

        .social-shortcuts a:hover {
          color: var(--chat-text);
          border-color: #555;
        }

        .chat-input-box {
          position: relative;
          width: 100%;
          min-height: 98px;
          margin: 0;
          padding: 15px 20px 11px;
          border: 1px solid var(--chat-border);
          border-radius: 21px;
          background: var(--chat-panel);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        }

        .chat-input-box textarea {
          display: block;
          width: 100%;
          min-height: 34px;
          max-height: 180px;
          padding: 0;
          resize: vertical;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--chat-text);
          font: inherit;
          font-size: 16px;
          font-weight: 400;
          line-height: 1.5;
          letter-spacing: -0.015em;
        }

        .chat-input-box textarea::placeholder {
          color: #777;
          opacity: 1;
        }

        .chat-input-box textarea:focus {
          outline: 0;
        }

        .chat-input-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 38px;
        }

        .chat-input-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .chat-input-right {
          display: inline-flex;
          align-items: center;
          gap: 12px;
        }

        .mic-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          color: #999;
          background: transparent;
          cursor: pointer;
        }

        .mic-button:hover {
          color: var(--chat-text);
          background: rgba(128, 128, 128, 0.12);
        }

        .mic-button.mic-listening {
          color: #fff;
          background: #b94a4a;
          animation: micPulse 1.2s infinite;
        }

        .mic-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        @keyframes micPulse {
          50% {
            box-shadow: 0 0 0 6px rgba(185, 74, 74, 0.16);
          }
        }

        .input-tool-button,
        .model-selector {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 34px;
          padding: 0 7px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #a7a7a7;
          font-size: 13px;
          cursor: pointer;
        }

        .input-tool-button:hover,
        .model-selector:hover {
          background: rgba(128, 128, 128, 0.12);
        }

        .model-mode-label {
          padding: 4px 8px;
          border-radius: 7px;
          background: rgba(128, 128, 128, 0.13);
          color: #aaa;
        }

        .send-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 0;
          border-radius: 50%;
          background: #858585;
          color: #171717;
          cursor: pointer;
        }

        .send-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .prompt-suggestions {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          flex-wrap: wrap;
          gap: 9px;
          width: 100%;
          margin: auto auto 12px;
          padding: 0 0 0 2px;
          overflow: visible;
          order: 2;
        }

        .ai-content:not(.chat-active) .ai-identity,
        .ai-content:not(.chat-active) > h1 {
          order: 0;
        }

        .ai-content:not(.chat-active) .chat-input-box {
          order: 3;
          flex: 0 0 auto;
        }

        .ai-content:not(.chat-active) .ai-footer {
          order: 4;
          margin: 12px 0 0;
        }

        .prompt-suggestions button {
          flex: 0 1 auto;
          min-width: 0;
          min-height: 36px;
          padding: 0 12px;
          border: 1px solid var(--chat-border);
          border-radius: 24px;
          background: var(--chat-panel);
          color: #aaa;
          font-size: 11px;
          white-space: nowrap;
          cursor: pointer;
          transition: background 0.2s ease, border-color 0.2s ease;
        }

        .prompt-suggestions button:hover {
          color: var(--chat-text);
          border-color: #666;
          background: rgba(128, 128, 128, 0.1);
        }

        .ai-footer {
          margin: 42px 0 0;
          color: #777;
          text-align: center;
          font-size: 12px;
        }

        .chat-dropdown {
          position: absolute;
          z-index: 50;
          min-width: 220px;
          padding: 7px;
          border: 1px solid var(--chat-border);
          border-radius: 13px;
          background: #1b1b1b;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.35);
        }

        .top-dropdown {
          top: calc(100% + 8px);
          right: 0;
        }

        .plus-dropdown,
        .model-dropdown {
          bottom: calc(100% + 10px);
          left: 0;
        }

        .chat-dropdown button {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          min-height: 39px;
          padding: 8px 10px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #ddd;
          text-align: left;
          cursor: pointer;
        }

        .chat-dropdown button:hover {
          background: #2b2b2b;
        }

        .chat-dropdown button span {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .chat-dropdown small {
          color: #929292;
          font-size: 11px;
        }

        .chat-dropdown kbd {
          margin-left: auto;
        }

        .dropdown-subheading {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 5px 7px 8px;
          color: #aaa;
          font-size: 12px;
        }

        .dropdown-subheading button {
          width: 25px;
          min-height: 25px;
          padding: 4px;
        }

        .ai-content.chat-active {
          width: min(900px, calc(100% - 64px));
          min-height: 0;
          height: auto;
          flex: 1 1 0;
          padding: 76px 0 22px;
          overflow: hidden;
        }

        .chat-conversation {
          position: relative;
          isolation: isolate;
          width: 100%;
          min-height: 0;
          max-height: none;
          height: auto;
          flex: 1 1 0;
          overflow-x: hidden;
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: 10px 8px 20px 0;
          scrollbar-gutter: stable;
          background: #141414;
        }


        .ai-content.chat-active .chat-input-box {
          flex: 0 0 auto;
          margin-top: 10px;
        }

        .ai-content.chat-active .ai-footer {
          flex: 0 0 auto;
          margin: 12px 0 0;
        }

        .chat-message {
          max-width: 82%;
          margin: 0 0 22px;
        }

        .chat-message-user {
          margin-left: auto;
          padding: 12px 17px;
          border-radius: 18px;
          background: #292929;
          color: #eee;
          font-size: 15px;
          font-weight: 500;
          line-height: 1.5;
          letter-spacing: -0.015em;
        }

        .chat-message-assistant {
          width: 100%;
          max-width: 100%;
          margin-right: auto;
          color: #dedede;
          font-size: 16px;
          line-height: 1.72;
          letter-spacing: -0.012em;
        }

        .chat-message-content p {
          margin: 0 0 18px;
        }

        .chat-message-content p:last-child {
          margin-bottom: 0;
        }

        .chat-message-content strong {
          color: #f0f0f0;
          font-weight: 650;
        }

        .chat-response-extras {
          width: 100%;
          margin: 10px 0 26px;
        }

        .response-feedback {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 22px 4px;
        }

        .response-feedback button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          padding: 0;
          border: 0;
          color: var(--chat-muted);
          background: transparent;
          cursor: pointer;
        }

        .response-feedback button:hover,
        .response-feedback button.is-selected {
          color: var(--chat-text);
        }

        .chat-followups {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .chat-followups button {
          min-height: 40px;
          padding: 0 15px;
          border: 1px solid var(--chat-border);
          border-radius: 999px;
          color: var(--chat-muted);
          background: transparent;
          font: inherit;
          font-size: 13px;
          cursor: pointer;
          transition: border-color .18s ease, color .18s ease, background .18s ease;
        }

        .chat-followups button:hover {
          border-color: #626262;
          color: var(--chat-text);
          background: rgba(255,255,255,.035);
        }

        .chat-message-label {
          display: none;
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 9px;
          color: #999;
          font-size: 12px;
        }

        .chat-message-content {
          color: var(--chat-text);
          font-size: 16px;
          font-weight: 400;
          line-height: 1.72;
          letter-spacing: -0.015em;
          overflow-wrap: anywhere;
        }

        .chat-message-content p {
          margin: 0 0 12px;
        }

        .chat-message-content pre {
          overflow-x: auto;
          padding: 14px;
          border-radius: 10px;
          background: #202020;
        }

        .chat-message-content code {
          font-size: 0.9em;
        }

        .typing-indicator {
          display: flex;
          gap: 5px;
          padding: 10px 0;
        }

        .typing-indicator span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #999;
          animation: typingPulse 1s infinite ease-in-out;
        }

        .typing-indicator span:nth-child(2) {
          animation-delay: 0.15s;
        }

        .typing-indicator span:nth-child(3) {
          animation-delay: 0.3s;
        }

        @keyframes typingPulse {
          0%, 60%, 100% {
            opacity: 0.35;
            transform: translateY(0);
          }

          30% {
            opacity: 1;
            transform: translateY(-3px);
          }
        }

        .chat-error {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 12px;
          color: #e8a1a1;
          font-size: 13px;
        }

        .chat-error button {
          color: inherit;
          background: transparent;
          border: 0;
          text-decoration: underline;
          cursor: pointer;
        }

        .site-search-backdrop {
          position: fixed;
          z-index: 100;
          inset: 0;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 15vh 20px 20px;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(5px);
        }

        .site-search-panel {
          width: min(560px, 100%);
          border: 1px solid #3a3a3a;
          border-radius: 15px;
          background: #1b1b1b;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
          overflow: hidden;
        }

        .site-search-input-wrap {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 15px;
          border-bottom: 1px solid #333;
          color: #999;
        }

        .site-search-input-wrap input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #eee;
          font: inherit;
        }

        .site-search-input-wrap button {
          border: 0;
          background: transparent;
          color: #999;
          cursor: pointer;
        }

        .site-search-results {
          padding: 12px;
        }

        .search-results-label {
          display: block;
          padding: 4px 8px 8px;
          color: #777;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .site-search-results a {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px;
          border-radius: 8px;
          color: #ddd;
          text-decoration: none;
        }

        .site-search-results a:hover {
          background: #292929;
        }

        .site-search-results a span {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .site-search-results small,
        .site-search-empty {
          color: #888;
          font-size: 12px;
        }

        .site-search-footer {
          display: flex;
          justify-content: space-between;
          padding: 10px 15px;
          border-top: 1px solid #333;
          color: #777;
          font-size: 11px;
        }

        .light-theme {
          --chat-bg: #f5f5f5;
          --chat-panel: #fff;
          --chat-border: #dedede;
          --chat-text: #202020;
          --chat-muted: #666;
          color: var(--chat-text);
          background: #f5f5f5;
        }

        .light-theme .chat-github-link,
        .light-theme .social-shortcuts a,
        .light-theme .prompt-suggestions button {
          color: #555;
        }

        .light-theme .chat-input-box {
          background: #fff;
        }

        .light-theme .mic-button {
          color: #666;
        }

        .light-theme .mic-button.mic-listening {
          color: #fff;
        }

        .light-theme .chat-message-user {
          background: #e8e8e8;
          color: #222;
        }

        .light-theme .chat-dropdown,
        .light-theme .site-search-panel {
          background: #fff;
          border-color: #ddd;
        }

        .light-theme .chat-dropdown button,
        .light-theme .site-search-results a {
          color: #222;
        }

        .light-theme .chat-dropdown button:hover,
        .light-theme .site-search-results a:hover {
          background: #f0f0f0;
        }

        .light-theme .site-search-input-wrap input {
          color: #222;
        }

        .light-theme .site-search-footer,
        .light-theme .site-search-input-wrap {
          border-color: #e5e5e5;
        }

        @media (max-width: 760px) {
          .ai-topbar {
            inset: 10px 14px auto;
          }

          .ai-content {
            width: calc(100% - 32px);
            max-width: 900px;
            left: 0;
            padding: 92px 0 16px;
          }

          .ai-content.chat-active {
            padding: 66px 0 16px;
          }

          .ai-content > h1 {
            font-size: clamp(28px, 7vw, 38px);
            letter-spacing: -1px;
          }

          .ai-subtitle {
            font-size: 14px;
          }

          .social-shortcuts {
            margin-top: 28px;
            padding-left: 0;
            justify-content: center;
          }

          .chat-input-box {
            min-height: 120px;
            padding: 14px;
            border-radius: 17px;
          }

          .prompt-suggestions {
            justify-content: flex-start;
            margin-bottom: 10px;
          }

          .ai-footer {
            margin-top: 10px;
          }

          .chat-message {
            max-width: 95%;
          }
        }

        @media (max-height: 720px) and (min-width: 761px) {
          .ai-content {
            padding-top: 155px;
          }

          .ai-content > h1 {
            color: var(--chat-text);
            margin-top: 18px;
          }

          .ai-footer {
            margin-top: 26px;
          }
        }


        /* Reference-inspired portfolio chat surface */
        .ai-home {
          position: relative;
          width: 100%;
          height: 100dvh;
          min-height: 0;
          margin: 0;
          border: 0;
          border-radius: 0;
          background: #141414;
          overflow: hidden;
        }

        .ai-topbar {
          inset: 15px 22px auto 22px;
        }

        .chat-new-button {
          max-width: min(52vw, 520px);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: rgba(238, 241, 246, .9);
          font-size: 14px;
          font-weight: 500;
        }

        .chat-current-question {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .ai-content {
          width: min(900px, calc(100% - 72px));
          max-width: 900px;
          padding: clamp(210px, 28vh, 270px) 0 28px;
        }

        .ai-content:not(.chat-active) .ai-identity {
          background: rgba(28, 34, 43, .82);
          border-color: rgba(160, 170, 185, .2);
          color: #b8bdc6;
          backdrop-filter: blur(10px);
        }

        .ai-content > h1 {
          margin-top: 25px;
          font-size: clamp(30px, 3vw, 43px);
          font-weight: 650;
          letter-spacing: -1.75px;
          line-height: 1.18;
          text-wrap: balance;
        }

        .hero-word {
          display: inline-block;
          will-change: opacity, transform, filter;
        }

        .ai-subtitle {
          display: none;
        }

        .social-shortcuts {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 7px;
          margin: 28px 0 10px;
          padding: 0;
        }

        .social-shortcuts a {
          min-height: 34px;
          padding: 0 12px;
          border-radius: 8px;
          background: rgba(30, 36, 45, .78);
          border-color: rgba(160, 170, 185, .16);
          color: #aeb5c0;
          font-size: 12px;
          backdrop-filter: blur(8px);
        }

        .chat-input-box {
          min-height: 126px;
          padding: 16px 20px 11px;
          border-radius: 20px;
          background: rgba(29, 30, 32, .94);
          border-color: rgba(145, 151, 162, .35);
          box-shadow: 0 12px 35px rgba(0,0,0,.16);
        }

        .chat-input-box textarea {
          min-height: 47px;
          font-size: 16px;
          line-height: 1.5;
        }

        .input-tool-button,
        .model-selector {
          color: #a8adb5;
        }

        .prompt-suggestions {
          justify-content: center;
          flex-wrap: wrap;
          gap: 9px;
          margin: 18px auto 0;
          order: initial;
        }

        .prompt-suggestions button {
          min-height: 37px;
          padding: 0 14px;
          border-radius: 999px;
          background: rgba(20, 25, 32, .46);
          border-color: rgba(156, 168, 186, .22);
          color: #a6abb4;
          font-size: 12px;
        }

        .ai-footer {
          margin: 38px 0 0;
          color: rgba(164, 170, 180, .62);
          font-size: 12px;
          letter-spacing: -.01em;
        }

        .ai-content.chat-active {
          width: min(900px, calc(100% - 72px));
          padding: 72px 0 20px;
        }

        .chat-conversation {
          background: transparent;
          padding: 16px 8px 24px 0;
        }

        .chat-conversation::before {
          display: none;
        }

        .chat-message-user {
          background: rgba(42, 43, 45, .94);
          border: 1px solid rgba(165, 170, 180, .12);
        }

        .chat-message-assistant {
          color: #d6d9df;
          font-size: 16px;
          line-height: 1.72;
        }

        .chat-response-extras {
          margin-top: 16px;
        }

        .chat-followups button {
          background: rgba(20, 25, 32, .35);
          border-color: rgba(156, 168, 186, .2);
        }

        .ai-content.chat-active .chat-input-box {
          min-height: 98px;
          margin-top: 10px;
        }

        .ai-content.chat-active .ai-footer {
          margin-top: 12px;
        }

        @media (max-width: 760px) {
          .ai-home {
            width: calc(100% - 12px);
            height: calc(100dvh - 12px);
            margin: 6px;
            border-radius: 12px;
          }

          .ai-topbar {
            inset: 10px 12px auto;
          }

          .ai-content,
          .ai-content.chat-active {
            width: calc(100% - 32px);
            padding: 112px 0 16px;
          }

          .ai-content.chat-active {
            padding-top: 62px;
          }

          .ai-content > h1 {
            font-size: clamp(27px, 7vw, 36px);
            letter-spacing: -1.1px;
          }

          .social-shortcuts {
            margin-top: 22px;
          }

          .prompt-suggestions {
            justify-content: center;
            gap: 7px;
          }

          .prompt-suggestions button {
            min-height: 34px;
            padding: 0 10px;
            font-size: 11px;
          }

          .chat-input-box {
            min-height: 112px;
            padding: 13px 14px 9px;
          }

          .ai-footer {
            margin-top: 16px;
            font-size: 11px;
          }
        }

        :global(.app-layout:has(.sidebar.sidebar-collapsed)) .ai-content {
          left: 0;
        }

        @media (max-width: 760px) {
          .ai-content,
          .ai-content.chat-active {
            width: calc(100% - 32px);
          }

          .chat-followups {
            gap: 7px;
          }

          .chat-followups button {
            min-height: 36px;
            padding: 0 12px;
            font-size: 12px;
          }
        }

        /* Final reference pass: keep the earlier charcoal background. */
        .ai-home {
          background: #141414 !important;
          color: #ededed;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .ai-home::before,
        .ai-home::after {
          display: none !important;
          content: none !important;
        }

        .ai-topbar {
          inset: 14px 24px auto 24px;
        }

        .chat-new-button {
          max-width: min(54vw, 620px);
          color: #e6e6e6;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: -0.02em;
        }

        .chat-current-question {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .ai-content {
          width: min(900px, calc(100% - 72px));
          max-width: 900px;
          padding-top: clamp(145px, 21vh, 205px);
          position: relative;
          top: 70px;
          }

        .ai-content > h1 {
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          font-size: clamp(32px, 3.05vw, 43px);
          font-weight: 650;
          letter-spacing: -1.9px;
          line-height: 1.16;
        }

        .hero-word {
          display: inline-block;
          will-change: transform, opacity, filter;
        }

        .social-shortcuts {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 7px;
          margin: 30px 0 10px;
          padding: 0;
        }

        .social-shortcuts a {
          min-height: 34px;
          padding: 0 12px;
          border: 1px solid #343434;
          border-radius: 8px;
          background: #1d1d1d;
          color: #b6b6b6;
          font-size: 12px;
          transition: background .18s ease, border-color .18s ease, color .18s ease;
        }

        .social-shortcuts a:hover {
          background: #262626;
          border-color: #505050;
          color: #f1f1f1;
        }

        .chat-input-box {
          min-height: 126px;
          padding: 16px 20px 11px;
          border: 1px solid #383838;
          border-radius: 20px;
          background: #1e1e1e;
          box-shadow: 0 2px 8px rgba(0,0,0,.12);
        }

        .chat-input-box textarea {
          min-height: 48px;
          font-size: 16px;
          line-height: 1.5;
        }

        .chat-input-box textarea::placeholder {
          color: #858585;
          opacity: 1;
        }

        .prompt-suggestions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 9px;
          margin: 18px auto 0;
          order: initial;
        }

        .prompt-suggestions button,
        .chat-followups button {
          min-height: 37px;
          padding: 0 14px;
          border: 1px solid #343434;
          border-radius: 999px;
          background: transparent;
          color: #a4a4a4;
          font-size: 12px;
          transition: background .18s ease, border-color .18s ease, color .18s ease;
        }

        .prompt-suggestions button:hover,
        .chat-followups button:hover {
          border-color: #555;
          background: #202020;
          color: #eee;
        }

        .ai-footer {
          margin: 36px 0 0;
          color: #777;
          font-size: 12px;
          text-align: center;
        }

        .ai-content.chat-active {
          width: min(900px, calc(100% - 72px));
          padding: 70px 0 18px;
        }

        .chat-conversation {
          background: #141414 !important;
          padding: 10px 8px 22px 0;
        }

        .chat-message-label {
          display: none !important;
        }

        .chat-message-user {
          max-width: 82%;
          padding: 12px 17px;
          border: 1px solid rgba(255,255,255,.05);
          border-radius: 18px;
          background: #292929;
          color: #eee;
          font-size: 15px;
          font-weight: 500;
        }

        .chat-message-assistant {
          max-width: 100%;
          color: #d5d5d5;
          font-size: 16px;
          line-height: 1.72;
          letter-spacing: -.012em;
        }

        .chat-message-content p {
          margin: 0 0 16px;
        }

        .chat-message-content strong {
          color: #f0f0f0;
          font-weight: 650;
        }

        .chat-working-state {
          padding: 8px 0 18px;
        }

        .chat-working-title {
          margin-bottom: 12px;
          color: #c7c7c7;
          font-size: 15px;
          font-weight: 500;
        }

        .chat-working-caption {
          margin-bottom: 12px;
          color: #858585;
          font-size: 13px;
        }

        .typing-indicator {
          display: flex;
          align-items: center;
          gap: 5px;
          min-height: 14px;
        }

        .typing-indicator span {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #929292;
          animation: reference-pulse 1.1s ease-in-out infinite;
        }

        .typing-indicator span:nth-child(2) { animation-delay: .14s; }
        .typing-indicator span:nth-child(3) { animation-delay: .28s; }

        @keyframes reference-pulse {
          0%, 70%, 100% { opacity: .35; transform: translateY(0); }
          35% { opacity: 1; transform: translateY(-3px); }
        }

        .chat-response-extras {
          margin: 12px 0 24px;
        }

        .response-feedback {
          gap: 9px;
          margin-bottom: 18px;
        }

        .response-feedback button {
          color: #8b8b8b;
        }

        .chat-followups {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .ai-content.chat-active .chat-input-box {
          min-height: 98px;
          margin-top: 8px;
        }

        .ai-content.chat-active .ai-footer {
          margin-top: 12px;
        }

        @media (max-width: 760px) {
          .ai-topbar { inset: 10px 12px auto; }
          .ai-content,
          .ai-content.chat-active {
            width: calc(100% - 32px);
            padding-top: 110px;
          }
          .ai-content.chat-active { padding-top: 62px; }
          .ai-content > h1 {
            font-size: clamp(27px, 7vw, 36px);
            letter-spacing: -1.15px;
          }
          .social-shortcuts { margin-top: 22px; }
          .prompt-suggestions { gap: 7px; }
          .prompt-suggestions button { min-height: 34px; padding: 0 10px; }
          .chat-input-box { min-height: 112px; padding: 13px 14px 9px; }
          .ai-footer { margin-top: 16px; font-size: 11px; }
        }


        /* Conversation refinements requested against the reference */
        .ai-home {
          background: #141414 !important;
        }

        /* Plain user prompt: no nested/card border treatment. */
        .chat-message.chat-message-user {
          display: block;
          width: fit-content;
          max-width: min(78%, 680px);
          margin: 0 0 28px auto;
          padding: 0;
          border: 0 !important;
          border-radius: 0;
          background: transparent !important;
          box-shadow: none !important;
          color: #e7e7e7;
          font-size: 15px;
          line-height: 1.55;
          font-weight: 500;
          text-align: right;
        }

        .chat-message.chat-message-user .chat-message-content {
          display: inline;
          padding: 0;
          border: 0 !important;
          border-radius: 0;
          background: transparent !important;
          box-shadow: none !important;
        }

        /* Assistant answer is part of the conversation, never a bordered card. */
        .chat-message.chat-message-assistant {
          display: block;
          width: 100%;
          max-width: 100%;
          margin: 0 0 24px 0;
          padding: 0;
          border: 0 !important;
          border-radius: 0;
          background: transparent !important;
          box-shadow: none !important;
          color: #dedede;
          text-align: left;
        }

        .chat-message.chat-message-assistant .chat-message-content {
          width: 100%;
          max-width: 100%;
          padding: 0;
          border: 0 !important;
          border-radius: 0;
          background: transparent !important;
          box-shadow: none !important;
          color: #dedede;
          font-size: 16px;
          line-height: 1.72;
          letter-spacing: -0.012em;
          overflow-wrap: anywhere;
        }

        .chat-message-assistant .chat-message-content p {
          margin: 0 0 18px;
        }

        .chat-message-assistant .chat-message-content p:last-child {
          margin-bottom: 0;
        }

        .chat-conversation {
          width: 100%;
          padding: 12px 0 24px;
          background: #141414 !important;
        }

        .chat-working-state {
          width: 100%;
          max-width: 100%;
          margin: 2px 0 24px;
          padding: 0;
          background: transparent !important;
          border: 0 !important;
          box-shadow: none !important;
        }

        .chat-working-state .typing-indicator {
          display: inline-flex;
          align-items: center;
          justify-content: flex-start;
          gap: 5px;
          min-height: 18px;
          padding: 0;
        }

        .chat-working-state .typing-indicator span {
          width: 5px;
          height: 5px;
          background: #929292;
          opacity: .45;
          animation: reference-pulse 1.1s ease-in-out infinite;
        }

        .chat-working-state .typing-indicator span:nth-child(2) {
          animation-delay: .14s;
        }

        .chat-working-state .typing-indicator span:nth-child(3) {
          animation-delay: .28s;
        }

        /* Keep the sidebar flush to the viewport's left edge. */
        :global(.app-layout) {
          margin: 0 !important;
          padding: 0 !important;
          gap: 0 !important;
        }

        @media (min-width: 761px) {
          :global(.sidebar) {
            position: sticky;
            top: 0;
            left: 0;
            flex: 0 0 280px;
            width: 280px;
            margin-left: 0 !important;
            align-self: flex-start;
          }

          :global(.sidebar.sidebar-collapsed) {
            flex-basis: 76px;
            width: 76px;
          }

          .ai-content.chat-active {
            width: min(1040px, calc(100% - 88px));
            max-width: 1040px;
          }
        }

        @media (max-width: 760px) {
          .chat-message.chat-message-user {
            max-width: 88%;
          }

          .chat-message.chat-message-assistant,
          .chat-message.chat-message-assistant .chat-message-content {
            width: 100%;
          }
        }


        /* Hard override for the conversation layout: plain text, no message cards. */
        :global(.chat-conversation) {
          width: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 12px 0 24px !important;
          border: 0 !important;
          background: #141414 !important;
          box-shadow: none !important;
        }

        :global(.chat-conversation .chat-message.chat-message-user) {
          display: block !important;
          width: fit-content !important;
          max-width: min(78%, 680px) !important;
          margin: 0 0 30px auto !important;
          padding: 0 !important;
          border: 0 !important;
          outline: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          color: #e7e7e7 !important;
          text-align: right !important;
        }

        :global(.chat-conversation .chat-message.chat-message-user .chat-message-content) {
          display: inline !important;
          padding: 0 !important;
          border: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          color: inherit !important;
        }

        :global(.chat-conversation .chat-message.chat-message-assistant) {
          display: block !important;
          width: 100% !important;
          max-width: none !important;
          margin: 0 0 26px 0 !important;
          padding: 0 !important;
          border: 0 !important;
          outline: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          color: #dedede !important;
          text-align: left !important;
        }

        :global(.chat-conversation .chat-message.chat-message-assistant .chat-message-content) {
          display: block !important;
          width: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 0 !important;
          border: 0 !important;
          outline: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
          color: #dedede !important;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
          font-size: 16px !important;
          line-height: 1.72 !important;
          text-align: left !important;
        }

        :global(.chat-conversation .chat-message.chat-message-assistant .chat-message-content p) {
          margin: 0 0 18px !important;
        }

        :global(.chat-conversation .chat-message.chat-message-assistant .chat-message-content p:last-child) {
          margin-bottom: 0 !important;
        }

        :global(.chat-conversation .chat-working-state) {
          width: 100% !important;
          margin: 0 0 24px !important;
          padding: 0 !important;
          border: 0 !important;
          background: transparent !important;
          box-shadow: none !important;
        }

        :global(.chat-conversation .chat-working-state .chat-working-title),
        :global(.chat-conversation .chat-working-state .chat-working-caption) {
          display: none !important;
        }

        :global(.chat-conversation .chat-working-state .typing-indicator) {
          display: inline-flex !important;
          align-items: center !important;
          gap: 5px !important;
          padding: 0 !important;
          margin: 8px 0 !important;
        }

        :global(.chat-conversation .chat-working-state .typing-indicator span) {
          width: 5px !important;
          height: 5px !important;
          padding: 0 !important;
          border: 0 !important;
          border-radius: 50% !important;
          background: #929292 !important;
        }

        /* Wider, left-shifted response column like the reference conversation. */
        .ai-content.chat-active {
          width: min(1120px, calc(100% - 48px)) !important;
          max-width: 1120px !important;
        }

        @media (max-width: 760px) {
          .ai-content.chat-active {
            width: calc(100% - 28px) !important;
          }
        }


        /* Conversation spacing and placement refinements */
        .ai-topbar {
          inset: 14px 24px auto 24px;
        }

        .chat-current-question {
          max-width: min(48vw, 520px);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Keep the user's prompt clear of the fixed GitHub/top-action row. */
        .chat-conversation {
          direction: rtl;
          padding-top: 54px !important;
          scrollbar-gutter: auto;
        }

        .chat-conversation > * {
          direction: ltr;
        }

        .chat-message.chat-message-user {
          margin-top: 0 !important;
          margin-bottom: 20px !important;
        }

        .chat-message.chat-message-assistant .chat-message-content p {
          margin: 0 0 7px !important;
        }

        .chat-message.chat-message-assistant .chat-message-content ul,
        .chat-message.chat-message-assistant .chat-message-content ol {
          margin: 5px 0 8px !important;
          padding-left: 22px !important;
        }

        .chat-message.chat-message-assistant .chat-message-content li {
          margin: 2px 0 !important;
          padding-left: 2px;
        }

        .chat-message.chat-message-assistant .chat-message-content li > p {
          display: inline;
          margin: 0 !important;
        }

        @media (max-width: 760px) {
          .chat-conversation {
            padding-top: 48px !important;
          }
          .chat-current-question {
            max-width: 42vw;
          }
        }


        /* Compact fixed header: prompt title on the left, actions on the right. */
        .ai-topbar {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          inset: 0 0 auto 0 !important;
          z-index: 60 !important;
          box-sizing: border-box !important;
          height: 56px !important;
          min-height: 56px !important;
          padding: 0 22px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 20px !important;
          background: rgba(20, 20, 20, .98) !important;
          border-bottom: 1px solid rgba(255,255,255,.08) !important;
          border-radius: 0 !important;
          backdrop-filter: blur(12px);
        }

        .ai-topbar .chat-new-button {
          flex: 1 1 auto !important;
          min-width: 0 !important;
          max-width: none !important;
          justify-content: flex-start !important;
          padding: 0 !important;
          margin: 0 !important;
        }

        .ai-topbar .chat-current-question {
          display: block !important;
          max-width: 100% !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }

        .ai-topbar .ai-top-actions {
          position: static !important;
          flex: 0 0 auto !important;
          display: flex !important;
          align-items: center !important;
          gap: 12px !important;
          margin-left: auto !important;
        }

        /* Reserve space below the header; preserve existing font sizes. */
        .ai-content.chat-active {
          padding-top: 82px !important;
        }

        /* Native scrollbar on the far-right edge of the conversation viewport. */
        :global(.chat-conversation) {
          direction: ltr !important;
          scrollbar-gutter: auto !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
          padding-top: 12px !important;
          padding-right: 8px !important;
          padding-left: 0 !important;
        }

        :global(.chat-conversation > *) {
          direction: ltr !important;
        }

        /* Tighten markdown spacing without changing text size or font. */
        :global(.chat-message.chat-message-assistant) {
          margin-bottom: 12px !important;
        }

        :global(.chat-message.chat-message-assistant .chat-message-content) {
          line-height: 1.55 !important;
        }

        :global(.chat-message.chat-message-assistant .chat-message-content p) {
          margin: 0 0 5px !important;
        }

        :global(.chat-message.chat-message-assistant .chat-message-content p:last-child) {
          margin-bottom: 0 !important;
        }

        :global(.chat-message.chat-message-assistant .chat-message-content ul),
        :global(.chat-message.chat-message-assistant .chat-message-content ol) {
          margin: 3px 0 6px !important;
          padding-left: 22px !important;
        }

        :global(.chat-message.chat-message-assistant .chat-message-content li) {
          margin: 1px 0 !important;
          padding-left: 1px !important;
        }

        :global(.chat-message.chat-message-assistant .chat-message-content li p) {
          margin: 0 !important;
        }

        @media (max-width: 760px) {
          .ai-topbar {
            height: 52px !important;
            min-height: 52px !important;
            padding: 0 12px !important;
            gap: 10px !important;
          }
          .ai-topbar .ai-top-actions {
            gap: 6px !important;
          }
          .ai-content.chat-active {
            padding-top: 72px !important;
          }
        }


        /* Move the complete welcome group lower without changing its typography. */
        .ai-content:not(.chat-active) {
          padding-top: clamp(300px, 28vh, 275px) !important;
        }

        @media (max-width: 760px) {
          .ai-content:not(.chat-active) {
            padding-top: 155px !important;
          }
        }


        /* FINAL CONVERSATION GEOMETRY — keep every response inside the chat column. */
        :global(.main-content) {
          min-width: 0 !important;
          overflow-x: hidden !important;
        }

        .ai-content.chat-active {
          display: flex !important;
          flex-direction: column !important;
          width: min(900px, calc(100% - 64px)) !important;
          max-width: 900px !important;
          min-width: 0 !important;
          margin-left: auto !important;
          margin-right: auto !important;
          box-sizing: border-box !important;
        }

        :global(.chat-conversation) {
          display: flex !important;
          flex-direction: column !important;
          align-items: stretch !important;
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          margin-left: auto !important;
          margin-right: auto !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }

        :global(.chat-conversation .chat-message-assistant) {
          display: block !important;
          align-self: stretch !important;
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
          box-sizing: border-box !important;
          text-align: left !important;
        }

        :global(.chat-conversation .chat-message-assistant .chat-message-content) {
          display: block !important;
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
          white-space: normal !important;
          overflow-wrap: anywhere !important;
          word-break: normal !important;
          text-align: left !important;
        }

        :global(.chat-conversation .chat-message-assistant .chat-message-content > *) {
          max-width: 100% !important;
          overflow-wrap: anywhere !important;
        }

        :global(.chat-conversation .chat-message-user) {
          align-self: flex-end !important;
          width: fit-content !important;
          max-width: min(78%, 620px) !important;
          min-width: 0 !important;
          margin-left: auto !important;
          margin-right: 0 !important;
          box-sizing: border-box !important;
          text-align: left !important;
        }

        :global(.chat-conversation .chat-message-user .chat-message-content) {
          max-width: 100% !important;
          white-space: pre-wrap !important;
          overflow-wrap: anywhere !important;
        }

        .ai-content.chat-active .chat-input-box {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          box-sizing: border-box !important;
        }

        @media (max-width: 760px) {
          .ai-content.chat-active {
            width: calc(100% - 28px) !important;
            max-width: none !important;
          }

          :global(.chat-conversation .chat-message-assistant .chat-message-content) {
            font-size: 15px !important;
            line-height: 1.6 !important;
          }

          :global(.chat-conversation .chat-message-user) {
            max-width: 88% !important;
          }
        }


        /* Sidebar-aware main column: remove the stale desktop offset on compact screens. */
        :global(.app-layout) {
          width: 100% !important;
          min-width: 0 !important;
          overflow-x: hidden !important;
        }

        :global(.main-content) {
          min-width: 0 !important;
          box-sizing: border-box !important;
        }

        @media (min-width: 761px) {
          :global(.main-content) {
            margin-left: 296px !important;
            width: calc(100% - 296px) !important;
          }

          :global(.app-layout:has(.sidebar.sidebar-collapsed) .main-content) {
            margin-left: 76px !important;
            width: calc(100% - 76px) !important;
          }
        }

        @media (max-width: 760px) {
          :global(.sidebar),
          :global(.sidebar.sidebar-collapsed) {
            flex: 0 0 64px !important;
            width: 64px !important;
          }

          :global(.main-content) {
            margin-left: 64px !important;
            width: calc(100% - 64px) !important;
            max-width: calc(100% - 64px) !important;
          }

          .ai-content.chat-active {
            width: calc(100% - 32px) !important;
            max-width: none !important;
            margin-left: auto !important;
            margin-right: auto !important;
          }
        }

        /* VISUAL CLEANUP ONLY — preserve all current sizing and alignment. */
        :global(.main-content),
        .ai-home,
        .ai-content.chat-active,
        :global(.chat-conversation) {
          background-color: #141414 !important;
        }

        :global(.chat-conversation) {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
          scrollbar-gutter: auto !important;
        }

        :global(.chat-conversation::-webkit-scrollbar),
        :global(.chat-conversation *::-webkit-scrollbar) {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
          background: transparent !important;
        }

        :global(.chat-conversation::-webkit-scrollbar-thumb),
        :global(.chat-conversation::-webkit-scrollbar-track) {
          background: transparent !important;
          border: 0 !important;
        }

      `}</style>
    </section>
  );
}