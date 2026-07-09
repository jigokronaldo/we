import {Route, Routes} from "react-router-dom";
import BoardListPage from "./pages/BoardListPage.jsx";
import BoardCreatePage from "./pages/BoardCreatePage.jsx";
import BoardEditPage from "./pages/BoardEditPage.jsx";
import {useEffect, useState} from "react";
import Header from "./components/Header.jsx";
import {hasSupabaseConfig, supabase} from "./lib/supabase.js";

const formatDate = (dateString) => {
    if (!dateString) {
        return "방금 전";
    }

    return new Intl.DateTimeFormat("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date(dateString));
}

const mapBoard = (board) => ({
    id: board.id,
    title: board.title,
    content: board.content,
    author: board.author,
    category: board.category,
    createdAt: formatDate(board.created_at),
    views: board.views ?? 0,
});

function App() {
    const [boards, setBoards] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const fetchBoards = async () => {
            if (!hasSupabaseConfig) {
                setErrorMessage("Supabase 환경변수를 설정해 주세요.");
                setIsLoading(false);
                return;
            }

            const {data, error} = await supabase
                .from("boards")
                .select("id, title, content, author, category, views, created_at")
                .order("created_at", {ascending: false});

            if (error) {
                setErrorMessage(error.message);
            } else {
                setBoards(data.map(mapBoard));
            }

            setIsLoading(false);
        }

        fetchBoards();
    }, []);

    const handleDeleteBoard = async (id) => {
        setErrorMessage("");

        const {error} = await supabase
            .from("boards")
            .delete()
            .eq("id", id);

        if (error) {
            setErrorMessage(error.message);
            return false;
        }

        setBoards((prevBoards) => prevBoards.filter(board => board.id !== id));
        return true;
    }

    const handleCreateBoard = async (newBoard) => {
        setErrorMessage("");

        const {data, error} = await supabase
            .from("boards")
            .insert({
                ...newBoard,
                category: "일반",
                views: 0,
            })
            .select("id, title, content, author, category, views, created_at")
            .single();

        if (error) {
            setErrorMessage(error.message);
            return false;
        }

        setBoards((prevBoards) => [mapBoard(data), ...prevBoards]);
        return true;
    }

    const handleUpdateBoard = async (newBoard) => {
        setErrorMessage("");

        const {data, error} = await supabase
            .from("boards")
            .update({
                title: newBoard.title,
                content: newBoard.content,
                author: newBoard.author,
            })
            .eq("id", newBoard.id)
            .select("id, title, content, author, category, views, created_at")
            .single();

        if (error) {
            setErrorMessage(error.message);
            return false;
        }

        setBoards((prevBoards) =>
            prevBoards.map((board) =>
                board.id === newBoard.id ? mapBoard(data) : board
            )
        );
        return true;
    }

    return (
        <>
            <Header></Header>
            <div className={"min-h-screen bg-slate-50 px-5 pb-16 pt-24 text-slate-900"}>
                <div className={"mx-auto flex w-full max-w-5xl flex-col"}>
                    {errorMessage && (
                        <div className={"mb-4 w-full rounded-lg border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-600"}>
                            {errorMessage}
                        </div>
                    )}
                    {isLoading && (
                        <div className={"w-full rounded-lg border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm"}>
                            게시글을 불러오는 중입니다.
                        </div>
                    )}
                    {!isLoading && (
                    <Routes>
                        <Route path="/" element={<BoardListPage boards={boards} onDelete={handleDeleteBoard}/>}/>
                        <Route
                            path="/boards/new"
                            element={<BoardCreatePage onCreate={handleCreateBoard}/>}
                        />
                        <Route
                            path="/boards/:id/edit"
                            element={<BoardEditPage boards={boards} onUpdate={handleUpdateBoard}/>}
                        />
                    </Routes>
                    )}
                </div>
            </div>
        </>
    )
}

export default App

