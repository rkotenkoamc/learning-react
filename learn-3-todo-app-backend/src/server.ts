import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

// import cors from "cors";
const port = 3000;

dotenv.config();
const app = express();

// app.use(cors());
app.use(express.json());
app.use(cookieParser());

//todo: create common module
interface TodoModel {
  id: string;
  text: string;
  done: boolean;
}
interface User {
  id: string;
  name: string;
  email: string;
  passwordHash?: string; // TODO: optional is workaound
}

// TODO: make database
let todos: TodoModel[] = [
  {
    id: "1",
    text: "Learn React",
    done: false,
  },
  {
    id: "2",
    text: "Learn TypeScript",
    done: false,
  },
];

let users: User[] = [
  {
    id: "1",
    name: "John Doe",
    email: "admin",
    passwordHash: "admin", // TODO: hash password
  },
];

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);

  // console.log(process);
  // console.log(process.env);
  console.log(process.env.JWT_SECRET);
});

// ############################################################################

const authMW = (req: Request, res: Response, next: NextFunction) => {
  const auth = req.cookies.token as string;

  console.log("mw");

  if (!auth) {
    console.log("err1");
    res.clearCookie("token");
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    console.log(!!auth, auth, !!process.env.JWT_SECRET);
    const user = jwt.verify(auth, process.env.JWT_SECRET!) as User;
    console.log(user);
    res.locals.user = user;
  } catch (err) {
    console.log(err);

    console.log("err2");
    res.clearCookie("token");
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

function hashPassword(password: string): string {
  return password;
}

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  console.log("login attempt with email: ", email);

  const user = users.find((u) => u.email === email);

  if (!user) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  // hash req.body.password and compare with user.passwordHash

  if (user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  const returnUser = { ...user };
  delete returnUser.passwordHash;

  // console.log(process);
  // console.log(process.env);
  // console.log(process.env.JWT_SECRET);

  const token = jwt.sign(returnUser, process.env.JWT_SECRET!, {
    expiresIn: "15m",
  });

  res.cookie("token", token, { httpOnly: true });

  res.status(200).json(returnUser);
});

app.post("/api/logout", (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logout successful" });
});

app.get("/api/me", authMW, (req, res) => {
  res.status(200).json(res.locals.user as User) ;
});

// ############################################################################

app.use("/api/todo", authMW);

app.get("/api/todo", (req, res) => {
  console.log("fetched todos", todos);
  res.status(200).json(todos);
});

app.post("/api/todo", (req, res) => {
  const todoText = req.body.text;
  console.log("new todo: ", todoText);

  const newTodo: TodoModel = {
    id: crypto.randomUUID(),
    text: todoText,
    done: false,
  };

  todos.push(newTodo);

  res.status(200).json(newTodo);
});

app.put("/api/todo/:id", (req, res) => {
  const id = req.params.id;
  const done = req.body.done as boolean;
  const todo = todos.find((t) => t.id === id);

  console.log("updating todo with id: ", id, " to done: ", done);

  if (!todo) {
    res.status(404).json({ message: "Todo not found" });
    return;
  } else {
    todo.done = done;
    res.status(200).json(todo);
    // setTimeout(() => {
    // }, 500);
  }
});

app.delete("/api/todo", (req, res) => {
  const ids = req.body.ids as string[];
  console.log("deleting todos with ids: ", ids);

  todos = todos.filter((t) => !ids.includes(t.id));

  res.status(200).json({ message: "Todos deleted" });
});
