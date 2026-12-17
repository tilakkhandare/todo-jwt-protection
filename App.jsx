import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("todo_token") || "");
  const [email, setEmail] = useState("student@example.com");
  const [password, setPassword] = useState("password123");
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // All protected API calls attach the JWT in the Authorization header.
  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  }

  async function loadTodos() {
    if (!token) return;
    try {
      const data = await apiRequest("/todos");
      setTodos(data);
      setError("");
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes("token")) logout();
    }
  }

  useEffect(() => {
    if (token) loadTodos();
    // loadTodos intentionally runs when the authentication token changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Login failed");

      // Step 4: save the JWT after a successful login.
      localStorage.setItem("todo_token", data.token);
      setToken(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("todo_token");
    setToken("");
    setTodos([]);
  }

  async function addTodo(event) {
    event.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await apiRequest("/todos", {
        method: "POST",
        body: JSON.stringify({ title: newTitle })
      });
      setNewTitle("");
      await loadTodos();
    } catch (err) { setError(err.message); }
  }

  async function toggleTodo(todo) {
    try {
      await apiRequest(`/todos/${todo.id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: !todo.completed })
      });
      await loadTodos();
    } catch (err) { setError(err.message); }
  }

  async function deleteTodo(id) {
    try {
      await apiRequest(`/todos/${id}`, { method: "DELETE" });
      await loadTodos();
    } catch (err) { setError(err.message); }
  }

  if (!token) {
    return (
      <main className="shell">
        <section className="panel login-panel">
          <div className="eyebrow">SKILLPILOTS TASK DEMO</div>
          <h1>JWT Protected To-Do App</h1>
          <p className="muted">Sign in to access the protected to-do API.</p>
          <form onSubmit={login}>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button disabled={busy}>{busy ? "Signing in..." : "Login"}</button>
          </form>
          <p className="hint">Demo: student@example.com / password123</p>
          {error && <p className="error">{error}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <section className="panel">
        <header className="topbar">
          <div><div className="eyebrow">AUTHENTICATED SESSION</div><h1>My To-Dos</h1></div>
          <button className="secondary" onClick={logout}>Logout</button>
        </header>
        <p className="muted">Your requests include a JWT bearer token.</p>
        <form className="add-form" onSubmit={addTodo}>
          <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Add a new task..." />
          <button>Add task</button>
        </form>
        {error && <p className="error">{error}</p>}
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id}>
              <label className={todo.completed ? "done" : ""}>
                <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo)} />
                {todo.title}
              </label>
              <button className="delete" onClick={() => deleteTodo(todo.id)}>Delete</button>
            </li>
          ))}
        </ul>
        {todos.length === 0 && <p className="muted empty">No tasks yet. Add your first task above.</p>}
      </section>
    </main>
  );
}
