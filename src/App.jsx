import { useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  Edit2,
  ListTodo,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react'

const getInitialTodos = () => {
  if (typeof window === 'undefined') return []
  try {
    const stored = window.localStorage.getItem('todos')
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Failed to parse stored todos', error)
    return []
  }
}

const formatDate = (isoString) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function App() {
  const [todos, setTodos] = useState(getInitialTodos)
  const [taskInput, setTaskInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')

  useEffect(() => {
    window.localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  const filteredTodos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return todos
    return todos.filter((todo) => todo.text.toLowerCase().includes(query))
  }, [searchQuery, todos])

  const completedCount = todos.filter((todo) => todo.completed).length
  const totalCount = todos.length
  const completionRate = totalCount
    ? Math.round((completedCount / totalCount) * 100)
    : 0
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  const handleAddTodo = () => {
    const trimmed = taskInput.trim()
    if (!trimmed) return

    setTodos((prev) => [
      ...prev,
      {
        id: typeof crypto?.randomUUID === 'function'
          ? crypto.randomUUID()
          : Date.now().toString(),
        text: trimmed,
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ])
    setTaskInput('')
  }

  const handleToggle = (id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  const handleDelete = (id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setEditingText('')
    }
  }

  const startEditing = (todo) => {
    setEditingId(todo.id)
    setEditingText(todo.text)
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditingText('')
  }

  const saveEdit = (id) => {
    const trimmed = editingText.trim()
    if (!trimmed) {
      handleDelete(id)
      return
    }

    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, text: trimmed } : todo)),
    )
    cancelEditing()
  }

  return (
    <div className="min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl space-y-8">
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-600 p-8 shadow-2xl">
          <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-60 w-60 rounded-full bg-indigo-400/20 blur-3xl" />
          <div className="relative flex items-center gap-3 text-white/80">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <ListTodo className="h-6 w-6" />
            </div>
            <p className="text-sm uppercase tracking-[0.4em] text-white/70">
              Tasks
            </p>
          </div>
          <div className="relative mt-6 flex flex-col gap-6 text-white sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold sm:text-4xl">
                Today's Focus
              </h1>
              <div className="mt-2 flex items-center gap-2 text-white/80">
                <Calendar className="h-5 w-5" />
                <span>{todayLabel}</span>
              </div>
            </div>
            <div className="w-full max-w-sm">
              <div className="flex items-center justify-between text-sm text-white/80">
                <span>Progress</span>
                <span>{completionRate}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/30">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-white/70">
                {completedCount} completed · {totalCount - completedCount} remaining
              </p>
            </div>
          </div>
        </header>

        <main className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-2xl">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search tasks..."
                className="w-full rounded-2xl border border-white/10 bg-white/10 py-3 pl-11 pr-4 text-sm text-white placeholder-white/40 outline-none transition focus:border-white/40 focus:bg-white/20"
              />
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                handleAddTodo()
              }}
              className="flex gap-3"
            >
              <input
                type="text"
                value={taskInput}
                onChange={(event) => setTaskInput(event.target.value)}
                placeholder="Add a new task..."
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/40 outline-none transition focus:border-white/40 focus:bg-white/20"
              />
              <button
                type="submit"
                className="flex items-center gap-2 rounded-2xl bg-white/90 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-white"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between text-sm text-white/60">
              <span>
                Showing {filteredTodos.length} of {totalCount} tasks
              </span>
              {totalCount > 0 && (
                <span className="flex items-center gap-1 text-white/60">
                  <Check className="h-4 w-4" />
                  {completedCount} done
                </span>
              )}
            </div>

            <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-2">
              {filteredTodos.length === 0 && (
                <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-6 text-center text-white/60">
                  No tasks match your search. Try adding something new!
                </div>
              )}

              {filteredTodos.map((todo) => (
                <div
                  key={todo.id}
                  className="group flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/40 p-4 text-white shadow-inner transition hover:border-white/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex w-full flex-1 items-start gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggle(todo.id)}
                      className={`mt-1 flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
                        todo.completed
                          ? 'border-emerald-400/50 bg-emerald-400/20 text-emerald-200'
                          : 'border-white/15 bg-white/5 text-white/40 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {todo.completed && <Check className="h-5 w-5" />}
                    </button>

                    <div className="w-full space-y-2">
                      {editingId === todo.id ? (
                        <input
                          autoFocus
                          value={editingText}
                          onChange={(event) => setEditingText(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault()
                              saveEdit(todo.id)
                            } else if (event.key === 'Escape') {
                              cancelEditing()
                            }
                          }}
                          className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-2 text-base text-white outline-none focus:border-indigo-300"
                        />
                      ) : (
                        <>
                          <p
                            className={`text-lg font-medium ${
                              todo.completed ? 'text-white/50 line-through' : 'text-white'
                            }`}
                          >
                            {todo.text}
                          </p>
                          <p className="flex items-center gap-2 text-sm text-white/50">
                            <Calendar className="h-4 w-4" />
                            Added {formatDate(todo.createdAt)}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 sm:opacity-0 sm:transition sm:duration-200 sm:group-hover:opacity-100">
                    {editingId === todo.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => saveEdit(todo.id)}
                          className="flex items-center gap-1 rounded-2xl bg-emerald-400/90 px-3 py-2 text-xs font-semibold text-slate-900 transition hover:bg-emerald-300"
                        >
                          <Save className="h-4 w-4" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          className="flex items-center gap-1 rounded-2xl border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:border-white/40"
                        >
                          <X className="h-4 w-4" />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditing(todo)}
                          className="flex items-center gap-1 rounded-2xl border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:border-white/40"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(todo.id)}
                          className="flex items-center gap-1 rounded-2xl bg-red-500/80 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
