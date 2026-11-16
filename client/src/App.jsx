import { Routes, Route, Navigate } from "react-router";
import Home from "./pages/Home.jsx";
import Board from "./pages/Board.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import Signin from "./components/AuthComps/Signin.jsx";
import Signup from "./components/AuthComps/Signup.jsx";
import { useVisit } from "./context/VisitContext.jsx";

import JoinBoard from "./pages/JoinBoard.jsx";

const App = () => {
  const { isFirstVisit, markVisited } = useVisit();

  if (isFirstVisit === null) return null;

  return (
    <Routes>
      <Route
        path="/"
        element={
          isFirstVisit ? (
            <Home onEnter={markVisited} />
          ) : (
            // <Navigate to="/blackboard" replace />
            <Home onEnter={markVisited} />
          )
        }
      />
      <Route path="/blackboard" element={<Board />} />

      <Route path="/join/:code" element={<JoinBoard />} />

      <Route element={<AuthLayout />}>
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
      </Route>
    </Routes>
  );
};

export default App;