import React, { useEffect, useState } from "react";

type Props = {};

type User = {
  id?: number;
  user_id?: number;
  username?: string;
  email?: string;
  id_rol?: number;
  rol?: string;
  [key: string]: any;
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

  function getFirst(...vals: any[]) {
    for (const v of vals) {
      if (v !== undefined && v !== null && String(v).trim() !== "") return v;
    }
    return null;
  }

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
      console.debug("/api/getUsers raw response:", data);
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
    const id = getFirst(
      user.id,
      user.user_id,
      (user as any).user_id,
      (user as any).id,
      (user as any).ID_USUARIO
    );
    if (!id) return;
    if (
      !confirm(`Eliminar usuario ${getFirst(user.username, user.email, id)}?`)
    )
      return;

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
      await fetchUsers();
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
      await fetchUsers();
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
        <h2 style={{ color: "#e5e7eb" }}>Administrar Usuarios</h2>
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
            <option value="1">ADMIN</option>
            <option value="2">ALUMNO-SERVICIO</option>
            <option value="3">ALUMNO</option>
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
        <div style={{ color: "#cbd5e1" }}>Cargando usuarios...</div>
      ) : error ? (
        <div style={{ color: "#ffb4b4" }}>{error}</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr
              style={{
                textAlign: "left",
                borderBottom: "1px solid rgba(255,255,255,0.04)",
              }}
            >
              <th style={{ padding: 8, color: "#cbd5e1" }}>ID</th>
              <th style={{ padding: 8, color: "#cbd5e1" }}>Usuario</th>
              <th style={{ padding: 8, color: "#cbd5e1" }}>Email</th>
              <th style={{ padding: 8, color: "#cbd5e1" }}>Rol</th>
              <th style={{ padding: 8, color: "#cbd5e1" }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const id = getFirst(
                u.id,
                u.user_id,
                (u as any).user_id,
                (u as any).id,
                (u as any).ID_USUARIO
              );
              const username = getFirst(
                u.username,
                (u as any).user,
                (u as any).name,
                u.email,
                (u as any).USUARIO,
                id
              );
              const email = getFirst(
                u.email,
                (u as any).mail,
                (u as any).CORREO,
                ""
              );
              const roleRaw = getFirst(
                (u as any).NOMBRE,
                u.rol,
                u.id_rol,
                (u as any).role,
                null,
                (u as any).ID_ROL
              );
              let roleLabel = "";
              if (typeof roleRaw === "string") roleLabel = roleRaw;
              else if (roleRaw === 1 || roleRaw === "1") roleLabel = "ADMIN";
              else if (roleRaw === 2 || roleRaw === "2")
                roleLabel = "ALUMNO-SERVICIO";
              else if (roleRaw === 3 || roleRaw === "3") roleLabel = "ALUMNO";
              else roleLabel = String(roleRaw ?? "-");

              return (
                <tr
                  key={String(id)}
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.02)",
                    background: "transparent",
                  }}
                >
                  <td style={{ padding: 8, color: "#e5e7eb" }}>{id}</td>
                  <td style={{ padding: 8, color: "#e5e7eb" }}>{username}</td>
                  <td style={{ padding: 8, color: "#e5e7eb" }}>{email}</td>
                  <td style={{ padding: 8, color: "#e5e7eb" }}>{roleLabel}</td>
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
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
