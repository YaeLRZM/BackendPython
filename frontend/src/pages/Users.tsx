import React, { useEffect, useState } from "react";

type Props = {};

type User = {
  id?: number;
  user_id?: number;
  username?: string;
  email?: string;
  id_rol?: number;
  rol?: string;
};

export default function Users({}: Props) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    id_rol: 1,
  });
  const [message, setMessage] = useState<string | null>(null);
  const [messageSuccess, setMessageSuccess] = useState<boolean | null>(null);

  const apiBase = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:5000";

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Usuario no autenticado");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/getUsers`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error(`Error ${res.status}`);
      }

      const data = await res.json();
      // assume data is array or { users: [...] }
      const list: User[] = Array.isArray(data)
        ? data
        : data.users ?? data.data ?? [];
      setUsers(list);
    } catch (e: any) {
      setError(e?.message || "Error cargando usuarios");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(user: User) {
    const id = user.id ?? user.user_id ?? (user as any).user_id;
    if (!id) return;
    if (!confirm(`Eliminar usuario ${user.username || id}?`)) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Usuario no autenticado");
      setMessageSuccess(false);
      return;
    }

    try {
      const res = await fetch(
        `${apiBase}/api/DeleteUser?user_id=${encodeURIComponent(String(id))}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `Error ${res.status}`);
      }

      setMessage("Usuario eliminado");
      setMessageSuccess(true);
      fetchUsers();
    } catch (e: any) {
      setMessage(e?.message || "Error al eliminar usuario");
      setMessageSuccess(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Usuario no autenticado");
      setMessageSuccess(false);
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/register`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data?.message || data?.error || `Error ${res.status}`;
        throw new Error(msg);
      }

      setMessage("Usuario creado correctamente");
      setMessageSuccess(true);
      setShowForm(false);
      setForm({ username: "", email: "", password: "", id_rol: 1 });
      fetchUsers();
    } catch (e: any) {
      setMessage(e?.message || "Error creando usuario");
      setMessageSuccess(false);
    }
  }

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <h2>Administrar Usuarios</h2>
        <div>
          <button
            onClick={() => setShowForm((s) => !s)}
            style={{
              padding: "8px 12px",
              borderRadius: 6,
              background: "#2b6cff",
              color: "#fff",
              border: "none",
              fontWeight: 700,
            }}
          >
            {showForm ? "Cancelar" : "Agregar usuario"}
          </button>
        </div>
      </div>

      {message && (
        <div
          style={{
            marginBottom: 12,
            padding: 10,
            borderRadius: 6,
            background: messageSuccess ? "#e6ffed" : "#ffe6e6",
            color: messageSuccess ? "#0a6b2d" : "#8b0000",
            fontWeight: 700,
          }}
        >
          {message}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          style={{ marginBottom: 18, display: "grid", gap: 8 }}
        >
          <input
            placeholder="username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />
          <input
            placeholder="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            placeholder="password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <select
            value={String(form.id_rol)}
            onChange={(e) =>
              setForm({ ...form, id_rol: Number(e.target.value) })
            }
          >
            <option value="1">Admin</option>
            <option value="2">Usuario</option>
          </select>
          <div>
            <button
              type="submit"
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                background: "#16a34a",
                color: "#fff",
                border: "none",
                fontWeight: 700,
              }}
            >
              Crear
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div>Cargando usuarios...</div>
      ) : error ? (
        <div style={{ color: "#8b0000" }}>{error}</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr
              style={{
                textAlign: "left",
                borderBottom: "1px solid rgba(0,0,0,0.08)",
              }}
            >
              <th style={{ padding: 8 }}>ID</th>
              <th style={{ padding: 8 }}>Usuario</th>
              <th style={{ padding: 8 }}>Email</th>
              <th style={{ padding: 8 }}>Rol</th>
              <th style={{ padding: 8 }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr
                key={(u.id ?? u.user_id) as React.Key}
                style={{
                  borderBottom: "1px solid #111",
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                <td style={{ padding: 8 }}>{u.id ?? u.user_id}</td>
                <td style={{ padding: 8 }}>{u.username}</td>
                <td style={{ padding: 8 }}>{u.email}</td>
                <td style={{ padding: 8 }}>{u.rol ?? u.id_rol}</td>
                <td style={{ padding: 8 }}>
                  <button
                    onClick={() => handleDelete(u)}
                    style={{
                      background: "#ef4444",
                      color: "#fff",
                      border: "none",
                      padding: "6px 8px",
                      borderRadius: 6,
                      cursor: "pointer",
                      fontWeight: 700,
                    }}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
