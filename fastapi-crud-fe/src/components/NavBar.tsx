// import { useLocation, useNavigate } from "react-router-dom";

// export default function NavBar() {
//   const loc = useLocation();
//   const nav = useNavigate();
//   const token = localStorage.getItem("access_token");

//   if (!token || loc.pathname === "/login") return null;

//   const titleMap: Record<string, string> = {
//     "/dashboard": "Dashboard",
//     "/tasks": "Tasks",
//     "/users": "Users",
//   };
//   const title = titleMap[loc.pathname] ?? "";
//   const showBack = loc.pathname !== "/dashboard";

//   return (
//     <div className="w-full border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
//       <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
//         <div className="flex items-center gap-3">
//           {showBack && (
//             <button
//               onClick={() => nav("/dashboard")}
//               className="text-sm underline underline-offset-4"
//             >
//               Back
//             </button>
//           )}
//           <h1 className="text-base font-semibold">{title}</h1>
//         </div>
//         <div />
//       </div>
//     </div>
//   );
// }
import { useLocation, useNavigate } from "react-router-dom";

export default function NavBar() {
  const loc = useLocation();
  const nav = useNavigate();
  const token = localStorage.getItem("access_token");

  if (!token || loc.pathname === "/login") return null;

const titleMap: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/tasks": "Tasks",
  "/users": "Users",
  "/candidates": "Candidates",
  "/jobs": "Jobs",
  "/rank": "Ranking",
  "/screening": "Screening",
  "/audit": "JD Audit",
  "/schedule": "Schedule",
};

  // dynamic title for rank/screening paths
  let title = titleMap[loc.pathname] ?? "";
  if (loc.pathname.startsWith("/jobs/") && loc.pathname.endsWith("/rank")) {
    title = "Ranking";
  }
  if (loc.pathname.startsWith("/screenings/")) {
    title = "Screening";
  }

  const showBack = loc.pathname !== "/dashboard";

  return (
    <div className="w-full border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => nav("/dashboard")}
              className="text-sm underline underline-offset-4"
            >
              Back
            </button>
          )}
          <h1 className="text-base font-semibold">{title}</h1>
        </div>
        <div />
      </div>
    </div>
  );
}
