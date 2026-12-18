"use client"

import { useEffect, useMemo, useState } from "react"
import { useI18n } from "./i18n"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"

const defaultTabs = [
  {
    id: "languageRuntime",
    labelKey: "tabLanguageRuntime" as const,
    tools: ["Python", "X++ (Axapta)", "JavaScript (basic)"],
  },
  {
    id: "aiLlm",
    labelKey: "tabAILLM" as const,
    tools: ["OpenAI API", "LangChain", "Prompt engineering", "RAG (LightRAG)"],
  },
  {
    id: "backend",
    labelKey: "tabBackend" as const,
    tools: ["FastAPI", "Flask", "REST API", "asyncio"],
  },
  {
    id: "botsIntegrations",
    labelKey: "tabBotsIntegrations" as const,
    tools: ["Telegram Bot API", "aiogram", "MAX бот", "SQLite", "PostgreSQL"],
  },
  {
    id: "infrastructure",
    labelKey: "tabInfrastructure" as const,
    tools: ["Docker", "Linux (VPS)", "Git", "GitHub Actions"],
  },
  {
    id: "automation",
    labelKey: "tabAutomation" as const,
    tools: ["Make", "n8n", "Bot + DB + external API scenarios"],
  },
  {
    id: "devTools",
    labelKey: "tabDevTools" as const,
    tools: ["Cursor AI", "VS Code"],
  },
]

type SkillsData = Record<string, string[] | undefined>

export default function Skills({ initialSkills = {} }: { initialSkills?: SkillsData }) {
  const { locale, t } = useI18n()
  const [activeTab, setActiveTab] = useState(defaultTabs[0].id)
  const [skills, setSkills] = useState<SkillsData>(initialSkills)
  const revealRef = useScrollReveal<HTMLElement>()

  useEffect(() => {
    const loadSkills = async () => {
      try {
        const response = await fetch("/data/skills.json")
        if (!response.ok) return
        const data = await response.json()
        setSkills(data ?? {})
      } catch {
      }
    }

    loadSkills()
  }, [])

  const tabs = useMemo(
    () =>
      defaultTabs.map((tab) => {
        const dynamicTools = skills[tab.id]
        return {
          ...tab,
          tools: Array.isArray(dynamicTools) && dynamicTools.length > 0 ? dynamicTools : tab.tools,
        }
      }),
    [skills]
  )

  return (
    <section id="skills" className="section skills-section reveal-section" ref={revealRef}>
      <div className="section-container">
        <div className="section-header">
          <span className="section-label">{t.skills.label[locale]}</span>
          <h2 className="section-title">{t.skills.title[locale]}</h2>
          <p className="section-subtitle">{t.skills.subtitle[locale]}</p>
        </div>

        <div className="tabs-nav" role="tablist" aria-label={t.skills.ariaLabel[locale]}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              className={`tab-btn${activeTab === tab.id ? " active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {t.skills[tab.labelKey][locale]}
            </button>
          ))}
        </div>

        {tabs.map((tab) => (
          <div
            key={tab.id}
            id={`panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={tab.id}
            className={`tab-panel${activeTab === tab.id ? " active" : ""}`}
          >
            <div className="badges-grid">
              {tab.tools.map((tool) => (
                <span key={tool} className="badge">{tool}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
