
"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

interface WelcomeScreenProps {
  onEnter: () => void;
}

export default function WelcomeScreen({
  onEnter,
}: WelcomeScreenProps) {
  return (
    <section className="welcome-screen">

      {/* Welcome text */}
      <motion.div
        className="welcome-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <p className="welcome-eyebrow">
          TAKING UP A LITTLE SPACE ON THE INTERNET
        </p>

        <h1>
          Hey!
          <br />
          Welcome to Srishti&apos;s Repo.
        </h1>

        <p className="welcome-description">
          A little bit of code, creativity &amp; curiosity.
        </p>

        <motion.button
          className="welcome-button"
          onClick={onEnter}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
        >
          Let&apos;s dive through
          <ArrowUpRight size={19} />
        </motion.button>
      </motion.div>

      {/* Personal avatar */}
      <motion.div
        className="welcome-avatar"
        initial={{ opacity: 0, x: 25 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.2 }}
      >
        <img
          src="/Avatar.png"
          alt="Srishti's avatar"
        />
      </motion.div>

    </section>
  );
}
