"use client"

import { useState, useEffect } from "react"

const STORAGE_KEY = "moderation-api-key"

export default function ModeratePage() {
  const [key, setKey] = useState("")
  const [pending, setPending] = useState<
    { id: string; author: string; role?: string; text: string; rating?: number | null; createdAt: string }[]
  >([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [actioning, setActioning] = useState<string | null>(null)

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null
    if (saved) setKey(saved)
  }, [])

  const saveKey = () => {
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, key)
  }

  const loadPending = async () => {
    if (!key.trim()) {
      setError("Введите ключ модерации")
      return
    }
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/testimonials/pending", {
        headers: { "x-moderation-key": key.trim() },
      })
      if (res.status === 401) {
        setError("Неверный ключ")
        setPending([])
        return
      }
      if (!res.ok) {
        setError("Ошибка загрузки")
        return
      }
      const data = await res.json()
      setPending(data)
    } catch {
      setError("Ошибка сети")
    } finally {
      setLoading(false)
    }
  }

  const setApproved = async (id: string, approved: boolean) => {
    if (!key.trim()) return
    setActioning(id)
    try {
      const res = await fetch("/api/testimonials/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-moderation-key": key.trim() },
        body: JSON.stringify({ id, approved }),
      })
      if (res.ok) {
        setPending((prev) => prev.filter((p) => p.id !== id))
      } else {
        setError(approved ? "Не удалось одобрить" : "Не удалось отклонить")
      }
    } catch {
      setError("Ошибка сети")
    } finally {
      setActioning(null)
    }
  }

  return (
    <div className="mx-auto my-10 max-w-[640px] p-5">
      <h1 className="mb-4 text-2xl font-semibold">Модерация отзывов</h1>
      <p className="mb-4 text-muted-foreground">
        Ключ хранится только в твоём браузере (localStorage). Страница не показывается в навигации сайта.
      </p>

      <div className="mb-4 flex items-center gap-2">
        <input
          type="password"
          placeholder="Ключ модерации (MODERATION_API_KEY)"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onBlur={saveKey}
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
        <button
          type="button"
          onClick={loadPending}
          disabled={loading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Загрузка…" : "Загрузить на модерации"}
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

      {pending.length === 0 && !loading && key && (
        <p className="text-muted-foreground">Нет отзывов на модерации. Нажми «Загрузить на модерации» для проверки.</p>
      )}

      <ul className="list-none p-0">
        {pending.map((item) => (
          <li key={item.id} className="mb-3 rounded-lg border border-border bg-card p-4">
            <p className="mb-1 font-semibold">{item.author}</p>
            {item.role ? (
              <p className="mb-2 text-sm text-muted-foreground">{item.role}</p>
            ) : null}
            {item.rating != null ? (
              <p className="mb-2 text-sm text-amber-500">
                Оценка: {item.rating}/5
              </p>
            ) : null}
            <p className="mb-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
              {item.text}
            </p>
            <p className="mb-3 text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleString("ru")}</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setApproved(item.id, true)}
                disabled={actioning === item.id}
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actioning === item.id ? "…" : "Одобрить"}
              </button>
              <button
                type="button"
                onClick={() => setApproved(item.id, false)}
                disabled={actioning === item.id}
                className="rounded-md bg-destructive px-3 py-1.5 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Отклонить
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
