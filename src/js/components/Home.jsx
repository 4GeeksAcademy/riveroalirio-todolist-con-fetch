import React, { useState, useEffect } from "react";

const USERNAME = "aliriorivero";
const BASE_URL = "https://playground.4geeks.com/todo";

const TodoApp = () => {
  const [newTask, setNewTask] = useState("");
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");

  // 1. Cargar tareas al iniciar (GET)
  const getUserTasks = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/users/${USERNAME}`);
      if (!resp.ok) {
        // si el usuario no existe, lo creamos
        if (resp.status === 404) {
          await createUser();
          return;
        }
        console.error("Error al obtener tareas:", resp.status, resp.statusText);
        return;
      }
      const data = await resp.json();
      setTodos(data.todos || []);
    } catch (error) {
      console.error("Error de red al obtener tareas:", error);
    }
  };

  // Crear usuario si no existe (POST /users/:username)
  const createUser = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/users/${USERNAME}`, {
        method: "POST"
      });
      if (!resp.ok) {
        console.error("Error al crear usuario:", resp.status, resp.statusText);
        return;
      }
      // una vez creado, cargamos sus tareas (que estarán vacías)
      await getUserTasks();
    } catch (error) {
      console.error("Error de red al crear usuario:", error);
    }
  };

  useEffect(() => {
    getUserTasks();
  }, []);

  // 2. Agregar tarea (POST /todos/:username + luego GET)
  const handleKeyDown = async (event) => {
    if (event.key !== "Enter") return;

    const text = newTask.trim();
    if (text === "") return;

    const taskBody = {
      label: text,
      is_done: false
    };

    try {
      const resp = await fetch(`${BASE_URL}/todos/${USERNAME}`, {
        method: "POST",
        body: JSON.stringify(taskBody),
        headers: {
          "Content-Type": "application/json"
        }
      });
      if (!resp.ok) {
        console.error("Error al agregar tarea:", resp.status, resp.statusText);
        return;
      }
      // después de agregar, refrescamos la lista desde el servidor
      await getUserTasks();
      setNewTask("");
    } catch (error) {
      console.error("Error de red al agregar tarea:", error);
    }
  };

  // 3. Marcar completada (PUT /todos/:id + luego GET)
  const toggleDone = async (id, currentDone) => {
    const task = todos.find((t) => t.id === id);
    if (!task) return;

    const updatedTask = {
      ...task,
      is_done: !currentDone
    };

    try {
      const resp = await fetch(`${BASE_URL}/todos/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatedTask),
        headers: {
          "Content-Type": "application/json"
        }
      });
      if (!resp.ok) {
        console.error("Error al actualizar tarea:", resp.status, resp.statusText);
        return;
      }
      await getUserTasks();
    } catch (error) {
      console.error("Error de red al actualizar tarea:", error);
    }
  };

  // 4. Eliminar una tarea (DELETE /todos/:id + luego GET)
  const deleteTask = async (id) => {
    try {
      const resp = await fetch(`${BASE_URL}/todos/${id}`, {
        method: "DELETE"
      });
      if (!resp.ok) {
        console.error("Error al eliminar tarea:", resp.status, resp.statusText);
        return;
      }
      await getUserTasks();
    } catch (error) {
      console.error("Error de red al eliminar tarea:", error);
    }
  };

  // 5. Borrar todas las tareas (DELETE /users/:username + luego GET vacío)
  const clearAllTasks = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/users/${USERNAME}`, {
        method: "DELETE"
      });
      if (!resp.ok) {
        console.error("Error al borrar usuario/lista:", resp.status, resp.statusText);
        return;
      }
      // Opcional: volver a crear el usuario vacío
      await createUser();
    } catch (error) {
      console.error("Error de red al borrar todas las tareas:", error);
    }
  };

  // Filtro en memoria (igual que antes, pero usando is_done)
  const filteredTodos = todos.filter((t) => {
    if (filter === "pending") return !t.is_done;
    if (filter === "done") return t.is_done;
    return true;
  });

  const pendingCount = todos.filter((t) => !t.is_done).length;

  const footerText =
    todos.length === 0
      ? "No tienes tareas pendientes: ¡Felicitaciones!"
      : `${pendingCount} tarea${
          pendingCount !== 1 ? "s" : ""
        } pendiente${pendingCount !== 1 ? "s" : ""}`;

  return (
    <div className="page">
      <div className="todo-container">
        <h1>Tareas por hacer</h1>

        <input
          type="text"
          placeholder="¿Qué necesitas hacer hoy?"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <div className="filters">
          <button
            className={filter === "pending" ? "active-filter" : ""}
            onClick={() => setFilter("pending")}
          >
            Pendientes
          </button>
          <button
            className={filter === "done" ? "active-filter" : ""}
            onClick={() => setFilter("done")}
          >
            Completadas
          </button>
          <button
            className={filter === "all" ? "active-filter" : ""}
            onClick={() => setFilter("all")}
          >
            Todas
          </button>
        </div>

        <ul>
          {filteredTodos.map((todo) => (
            <li key={todo.id} className="todo-item">
              <label>
                <input
                  type="checkbox"
                  checked={todo.is_done}
                  onChange={() => toggleDone(todo.id, todo.is_done)}
                />
                <span className={todo.is_done ? "done" : ""}>{todo.label}</span>
              </label>

              <button
                className="delete-button"
                onClick={() => deleteTask(todo.id)}
              >
                ✖
              </button>
            </li>
          ))}
        </ul>

        <div className="footer">
          {footerText}
          <button
            style={{ marginLeft: "8px" }}
            onClick={clearAllTasks}
          >
            Borrar todas
          </button>
        </div>
      </div>
    </div>
  );
};

export default TodoApp;