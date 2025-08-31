import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import LoginPage from "./pages/Login";
import DashboardPage from "./pages/Dashboard";
import CandidatesPage from "./pages/Candidates";
import JobsPage from "./pages/Jobs";
import RankPage from "./pages/Rank";
import ScreeningPage from "./pages/Screening";
import AuditPage from "./pages/Audit";
import SchedulePage from "./pages/Schedule";
import ProtectedRoute from "./components/ProtectedRoute";
import "./index.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { path: "/login", element: <LoginPage /> },

      {
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },

      // // existing pages
      // {
      //   path: "/tasks",
      //   element: (
      //     <ProtectedRoute>
      //       <TasksPage />
      //     </ProtectedRoute>
      //   ),
      // },

      // {
      //   path: "dashboard/users",
      //   element: (
      //     <ProtectedRoute requireRole="admin">
      //       <UsersPage />
      //     </ProtectedRoute>
      //   ),
      // },

      // new
      {
        path: "dashboard/candidates",
        element: (
          <ProtectedRoute>
            <CandidatesPage />
          </ProtectedRoute>
        ),
      },

      {
        path: "dashboard/jobs",
        element: (
          <ProtectedRoute>
            <JobsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "dashboard/rank",
        element: (
          <ProtectedRoute requireRole="admin">
            <RankPage />
          </ProtectedRoute>
        ),
      },

      {
        path: "dashboard/screening",
        element: (
          <ProtectedRoute>
            <ScreeningPage />
          </ProtectedRoute>
        ),
      },

      {
        path: "/audit",
        element: (
          <ProtectedRoute requireRole="admin">
            <AuditPage />
          </ProtectedRoute>
        ),
      },

      {
        path: "dashboard/schedule",
        element: (
          <ProtectedRoute>
            <SchedulePage />
          </ProtectedRoute>
        ),
      },

      { index: true, element: <LoginPage /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
