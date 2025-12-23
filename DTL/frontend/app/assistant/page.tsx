"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { PageLayout } from "@/components/page-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Send, Bot, User } from "lucide-react"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

// Mock responses for the assistant
// const mockResponses = [
//   "Based on your recent entries, your energy levels were lower on days with less sleep. Want to explore that?",
//   "I noticed you've been tracking your meals regularly. That's great! Your protein intake looks balanced this week.",
//   "From what I can see, you tend to feel bloated after meals with high sodium. Consider reducing salt intake.",
//   "Your data shows that you feel more energized on days when you eat breakfast. Consistency might help!",
//   "I see you're curious about your nutrition. What specific area would you like to focus on today?",
// ]

const quickPrompts = [
  "Why do I feel bloated today?",
  "How can I improve my energy levels?",
  "Is my protein intake low?",
  "What should I eat for dinner?",
]

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm your nutrition assistant. I can help you understand your eating patterns, feelings, and habits. What would you like to know?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

const sendMessage = async (content: string) => {
  if (!content.trim()) return

  const userMessage: Message = {
    id: Date.now().toString(),
    role: "user",
    content,
    timestamp: new Date(),
  }

  setMessages(prev => [...prev, userMessage])
  setInput("")

  try {
    const res = await fetch("http://localhost:5000/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: content }),
    })

    const data = await res.json()

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: data.reply || "Sorry, I couldn't respond.",
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, assistantMessage])
  } catch (err) {
    setMessages(prev => [
      ...prev,
      {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "⚠️ Assistant is not available.",
        timestamp: new Date(),
      },
    ])
  }
}


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleQuickPrompt = (prompt: string) => {
    sendMessage(prompt)
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] md:h-[calc(100vh-2rem)] flex flex-col">
        <div className="p-6 border-b border-border">
          <h1 className="text-3xl font-bold">AI Assistant</h1>
          <p className="text-muted-foreground mt-2">Ask about your nutrition, meals, or habits</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
              )}
              <Card
                className={`max-w-[80%] md:max-w-[70%] p-4 ${
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-card"
                }`}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
              </Card>
              {message.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {messages.length === 1 && (
          <div className="px-6 pb-4">
            <p className="text-sm font-medium mb-3">Quick prompts:</p>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <Button
                  key={prompt}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickPrompt(prompt)}
                  className="text-xs bg-transparent"
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="p-6 border-t border-border space-y-3">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your nutrition, meals, or habits…"
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={!input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <p className="text-xs text-muted-foreground text-center">
            This assistant processes your data locally. Conversations are not stored or sent to servers.
          </p>
        </div>
      </div>
    </PageLayout>
  )
}
