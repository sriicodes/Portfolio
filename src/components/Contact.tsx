
"use client";

import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Code2,
  ArrowUpRight,
  Send,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const email = "srishtiatwork25@gmail.com";
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xrpkqkdd";

const countWords = (text: string) =>
  text.trim() ? text.trim().split(/\s+/).length : 0;

export default function Contact() {
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");

  const nameInputRef = useRef<HTMLInputElement>(null);

  const handleSayHello = () => {
    nameInputRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 500);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("sending");

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email: senderEmail,
          message,
          _subject: `Portfolio message from ${name}`,
        }),
      });

      if (!response.ok) {
        throw new Error("Message could not be sent.");
      }

      setStatus("success");
      setName("");
      setSenderEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <main className="contact-page">
      {/* Header */}
      <motion.header
        className="contact-header"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1>Get in touch</h1>
        <p>
          Have an interesting idea, an opportunity, or just want to say hello?
          My inbox is always open.
        </p>
      </motion.header>

      {/* Featured email card */}
      <motion.a
        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=Hello%20Srishti`}
        target="_blank"
        rel="noopener noreferrer"
        className="contact-featured-card"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
      >
        <div className="contact-featured-icon">
          <Mail size={27} />
        </div>

        <div className="contact-featured-info">
          <div className="contact-featured-title">
            <h2>Email</h2>
            <span className="contact-fastest-badge">FASTEST</span>
          </div>
          <p>The quickest way to reach me</p>
        </div>

        <div className="contact-featured-action">
          <span>Open email</span>
          <ArrowUpRight size={17} />
        </div>
      </motion.a>

      {/* Social links */}
      <section className="contact-elsewhere">
        <h2>Elsewhere</h2>

        <div className="contact-social-grid">
          <motion.a
            href="https://github.com/sriicodes"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-social-card"
          >
            <div className="contact-social-icon">
              <Code2 size={21} />
            </div>
            <div className="contact-social-info">
              <h3>GitHub</h3>
            </div>
            <ArrowUpRight size={18} className="contact-social-arrow" />
          </motion.a>

          <motion.a
            href="https://www.linkedin.com/in/srishtisinha3006/"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-social-card"
          >
            <div className="contact-social-icon linkedin-icon">
              <span>in</span>
            </div>
            <div className="contact-social-info">
              <h3>LinkedIn</h3>
            </div>
            <ArrowUpRight size={18} className="contact-social-arrow" />
          </motion.a>
        </div>
      </section>

      {/* Contact form */}
      <motion.section
        className="contact-form-section"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45 }}
      >
        <div className="contact-form-heading">
          <div>
            <span className="contact-form-eyebrow">
              HAVE SOMETHING IN MIND?
            </span>

            <h2>Send me a message.</h2>

            <p className="contact-form-subtitle">
              Fill in the details below and I'll get back to you.
              <Mail size={16} />
            </p>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="contact-form-row">
            <div className="contact-field">
              <label htmlFor="contact-name">Your name</label>
              <input
                ref={nameInputRef}
                id="contact-name"
                type="text"
                name="name"
                placeholder="What should I call you?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={100}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email">Your email</label>
              <input
                id="contact-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                required
                maxLength={254}
              />
            </div>
          </div>

          <div className="contact-field">
            <label htmlFor="contact-message">Your message</label>

            <textarea
              id="contact-message"
              name="message"
              placeholder="Tell me what's on your mind..."
              value={message}
              onChange={(e) => {
                const value = e.target.value;

                if (countWords(value) <= 300) {
                  setMessage(value);
                }
              }}
              required
              rows={4}
            />

            <span className="contact-word-count">
              {300 - countWords(message)} words remaining / 300
            </span>
          </div>

          <div className="contact-form-bottom">
            <span className="contact-form-note">
              Your message will land directly in my inbox.
            </span>

            <button
              type="submit"
              className="contact-submit-button"
              disabled={status === "sending"}
            >
              {status === "sending" ? (
                "Sending..."
              ) : (
                <>
                  Send message
                  <Send size={15} />
                </>
              )}
            </button>
          </div>

          {status === "success" && (
            <div className="contact-form-feedback success">
              <CheckCircle2 size={17} />
              Message sent successfully! Thanks for reaching out.
            </div>
          )}

          {status === "error" && (
            <div className="contact-form-feedback error">
              <AlertCircle size={17} />
              Something went wrong. Please try again or email me directly.
            </div>
          )}
        </form>
      </motion.section>
    </main>
  );
}
