import { ChatClient } from "@/components/chat-client";

export const metadata = {
  alternates: { canonical: "/chat" },
  title: "Chat with My CV",
  description:
    "Ask grounded questions about Ongun Akay's cloud, DevSecOps, and AI systems experience. Verified users get three questions per day.",
};

export default function ChatPage() {
  return (
    <div className="page">
      <section className="pb-10 pt-16 md:pt-20">
        <p className="eyebrow">RAG demo</p>
        <h1 className="h2 mt-4 text-4xl md:text-5xl">Chat with my CV.</h1>
        <p className="lede mt-4">
          Ask about cloud architecture, DevSecOps, platform engineering, or production AI
          systems. Answers are grounded in the CV, cite the sections used, and are limited to
          three questions per verified user per UTC day.
        </p>
      </section>
      <section className="pb-20">
        <ChatClient />
      </section>
    </div>
  );
}
