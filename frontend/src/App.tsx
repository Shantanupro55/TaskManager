import { useState } from "react";
import Login from "./login";
import Tasks from "./Tasks";

function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("access"));

  const logout = () => {
    localStorage.removeItem("access");
    setLoggedIn(false);
  };

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;
  return <Tasks onLogout={logout} />;
}

export default App;