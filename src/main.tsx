import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "./index.css";

import AppLayout from "./layouts/AppLayout";
import FeedPage from "./pages/FeedPage";
import BoardsPage from "./pages/BoardsPage";
import BoardPage from "./pages/BoardPage";
import TagsPage from "./pages/TagsPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import RequireAuth from "./components/RequireAuth";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AppProvider from "./layouts/AppProvider";

const router = createBrowserRouter([
  { path: "/login", element: <LoginPage />},

  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppProvider />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <FeedPage /> },
              { path: "boards", element: <BoardsPage /> },
              { path: "tags", element: <TagsPage /> },
            ],
          },
          { path: "/boards/:boardId", element: <BoardPage /> },
        ],
      },
    ],
  },
  {path: "*", element: <NotFoundPage />},
  {path: "/forgot-password", element: <ForgotPasswordPage />},
  {path: "/reset-password", element: <ResetPasswordPage />},
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);