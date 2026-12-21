
"use client";

import { useRouter } from "next/navigation";
import WelcomeScreen from "@/components/WelcomeScreen";

export default function Home() {
  const router = useRouter();

  return (
    <main className="home-main">
      <WelcomeScreen
        onEnter={() => router.push("/chat")}
      />
    </main>
  );
}
