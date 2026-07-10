import "./index.css";
import { useState, useEffect } from "react";
import { LoginForm } from "./components/login-form";
import { Navigate, Route, Routes } from "react-router-dom";
import { SignUpForm } from "./components/sign-up-form";
import Header from "./components/Header";
import BoardListPage from "./pages/BoardListPage";
import BoardCreatePage from "./pages/BoardCreatePage";
import BoardEditPage from "./pages/BoardEditPage";
import { supabase } from "./lib/supabase/client";

const normalizeBoard = (board) => ({
  ...board,
  createdAt: board.createdAt ?? board.create_at?.slice(0, 10) ?? "방금 전",
  views: board.views ?? 0,
});

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [boards, setBoards] = useState([]);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      return;
    }

    async function getBoards() {
      const { data, error } = await supabase.from("tb_board").select("*");

      if (error) {그
        console.error(error);
        return;
      }

      setBoards((data ?? []).map(normalizeBoard));
    }

    getBoards();
  }, [session]);

  const handleDeleteBoard = async (id) => {
    const { error } = await supabase.from("tb_board").delete().eq("id", id);

    if (error) {
      console.error(error);
      return false;
    }

    setBoards((prevBoards) => prevBoards.filter((board) => board.id !== id));
    return true;
  };

  const handleCreateBoard = async (newBoard) => {
    const { data, error } = await supabase
      .from("tb_board")
      .insert(newBoard)
      .select()
      .single();

    if (error) {
      console.error(error);
      return false;
    }

    setBoards((prevBoards) => [...prevBoards, normalizeBoard(data)]);
    return true;
  };

  const handleUpdateBoard = async (newBoard) => {
    const { id, ...values } = newBoard;
    const { data, error } = await supabase
      .from("tb_board")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error(error);
      return false;
    }

    setBoards((prevBoards) =>
      prevBoards.map((board) =>
        board.id === id ? normalizeBoard(data) : board,
      ),
    );
    return true;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return (
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/sign-up" element={<SignUpForm />} />
        <Route path="/*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <Header />
      <div
        className={"min-h-screen bg-yellow-50 px-5 pb-16 pt-24 text-amber-950"}
      >
        <div className={"mx-auto flex w-full max-w-5xl"}>
          <Routes>
            <Route
              path="/"
              element={
                <BoardListPage boards={boards} onDelete={handleDeleteBoard} />
              }
            />
            <Route
              path="/boards/new"
              element={<BoardCreatePage onCreate={handleCreateBoard} />}
            />
            <Route
              path="/boards/:id/edit"
              element={
                <BoardEditPage boards={boards} onUpdate={handleUpdateBoard} />
              }
            />
            <Route path="/login" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </>
  );
}
