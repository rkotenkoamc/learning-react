import { useAuth } from "../../contexts/AuthContext";

function HomePage() {

  const { isLoggedIn, user } = useAuth();

  return <div className="">
    <h2>Welcome to the TODO app{user ? `, ${user.name}` : ""}!</h2>
     <p>
      This is a simple TODO app built with React and TypeScript. You can add, edit, and delete TODO items. You can also mark TODO items as completed.
    </p>
    {!isLoggedIn && (
      <p>
        Please <b>Sign-in</b> to access your TODO list and start managing your tasks efficiently!
      </p>
    )}
  </div>;
}

export default HomePage;
