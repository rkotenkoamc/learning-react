import axios from "axios";
import { useEffect, useState } from "react";
import type { TodoModel } from "../../models/todo";
import { MdClose } from "react-icons/md";
import "./TodoControls.css";

function AddTodoInput({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState("");

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText("");
  };

  return (
    <div className="todo-item add-todo-input">
      <input type="checkbox" disabled />
      <input
        type="text"
        placeholder="Create a new todo..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
      />
    </div>
  );
}

function TodoItem({
  done,
  text,
  onToggle,
  onDelete,
}: {
  done: boolean;
  text: string;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="todo-item">
      <div className="todo-info">
        <input type="checkbox" checked={done} onChange={onToggle} />
        <div className={done ? "todo-item-text-done" : ""}>{text}</div>
      </div>
      <span className="delete-todo" onClick={onDelete}>
        <MdClose />
      </span>
    </div>
  );
}

const enum TodoFilter {
  All,
  Active,
  Completed,
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button className={active ? "active" : ""} onClick={onClick}>
      {children}
    </button>
  );
}

function TodoList({
  todos,
  onToggle,
  onDetele,
}: {
  todos: TodoModel[];
  onToggle: (id: string) => void;
  onDetele: (ids: string[]) => void;
}) {
  // TODO: fix overflow issue when too many todos on screen
  const [filter, setFilter] = useState<TodoFilter>(TodoFilter.All);

  const undoneTodosCount = todos.filter((todo) => !todo.done).length;

  todos = todos.filter((todo) => {
    if (filter === TodoFilter.Active) return !todo.done;
    if (filter === TodoFilter.Completed) return todo.done;
    return true;
  });

  return (
    <>
      <div className="todos-list-container">
        <div className="todos-list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              text={todo.text}
              done={todo.done}
              onToggle={() => onToggle(todo.id)}
              onDelete={() => onDetele([todo.id])}
            />
          ))}
        </div>

        <div className="todos-list-info">
          <span>{undoneTodosCount} items left</span>
          <button
            onClick={() =>
              onDetele(todos.filter((t) => t.done).map((t) => t.id))
            }
          >
            Clear Completed
          </button>
        </div>
      </div>

      <div className="todo-list-filters">
        <FilterButton
          active={filter === TodoFilter.All}
          onClick={() => setFilter(TodoFilter.All)}
        >
          All
        </FilterButton>
        <FilterButton
          active={filter === TodoFilter.Active}
          onClick={() => setFilter(TodoFilter.Active)}
        >
          Active
        </FilterButton>
        <FilterButton
          active={filter === TodoFilter.Completed}
          onClick={() => setFilter(TodoFilter.Completed)}
        >
          Completed
        </FilterButton>
      </div>
    </>
  );
}

export function TodoControls() {

  // TODO: remove awaits 
  const [todos, setTodos] = useState<TodoModel[]>([]);

  async function getTodos() {
    const todos: TodoModel[] = (await axios.get("/api/todo")).data;

    setTodos(todos);
    console.log("Loaded", todos);
  }

  async function addTodo(text: string) {
    if (!text.trim()) return;

    const newTodo: TodoModel = (await axios.post("/api/todo", { text })).data;

    setTodos((todos) => [...todos, newTodo]);
    console.log("Added", newTodo);
  }

  async function toggleTodo(id: string) {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    const res = await axios.put(`/api/todo/${id}`, { done: !todo.done });

    const updatedTodo: TodoModel = res.data;
    setTodos((todos) => todos.map((t) => (t.id === id ? updatedTodo : t)));
    console.log("updated", updatedTodo);
  }

  async function deleteTodos(ids: string[]) {
    if (ids.length === 0) return;
    // if (!confirm(`Are you sure you want to delete ${ids.length} todo(s)?`))
    //   return;

    await axios.delete("/api/todo", { data: { ids } });

    setTodos((todos) => todos.filter((t) => !ids.includes(t.id)));
    console.log("Deleted", ids);
  }

  useEffect(() => {
    const fetchData = async () => {
      await getTodos();
    };

    fetchData();
  }, []);

  return (
    <div className="todo-controls">
      <AddTodoInput onAdd={addTodo} />
      <TodoList todos={todos} onToggle={toggleTodo} onDetele={deleteTodos} />
    </div>
  );
}
