// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../api";
// import type { MeResponse } from "../types";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";

// export default function DashboardPage() {
//   const [me, setMe] = useState<MeResponse | null>(null);
//   const nav = useNavigate();

//   useEffect(() => {
//     (async () => {
//       try {
//         const { data } = await api.get<MeResponse>("/dashboard");
//         // normalize role to lowercase once
//         const role = String((data as any).role).toLowerCase() as
//           | "admin"
//           | "user";
//         const normalized: MeResponse = { ...data, role };

//         setMe(normalized);
//         localStorage.setItem("role", role);
//         localStorage.setItem("user_id", String(data.id));
//         localStorage.setItem("username", data.username);
//       } catch {
//         localStorage.clear();
//         nav("/login", { replace: true });
//       }
//     })();
//   }, [nav]);
//   function logout() {
//     localStorage.clear();
//     nav("/login", { replace: true });
//   }

//   if (!me) return <div className="max-w-5xl mx-auto p-4">Loading...</div>;
//   const isAdmin = String(me.role).toLowerCase() === "admin";

//   return (
//     <div className="max-w-5xl mx-auto p-4 space-y-4">
//       <div className="flex items-center justify-between">
//         <div>
//           <h2 className="text-xl font-semibold">Welcome, {me.username}</h2>
//           <p className="text-sm text-muted-foreground">Role: {me.role}</p>
//         </div>
//         <Button variant="secondary" onClick={logout}>
//           Logout
//         </Button>
//       </div>

//       <div className="grid sm:grid-cols-2 gap-4">
//         <Card className="hover:shadow-sm">
//           <CardHeader>
//             <CardTitle>Tasks</CardTitle>
//           </CardHeader>
//           <CardContent className="space-y-2">
//             <p className="text-sm text-muted-foreground">
//               View and manage your tasks.
//             </p>
//             <Button onClick={() => nav("/tasks")}>Go to Tasks</Button>
//           </CardContent>
//         </Card>
//         {isAdmin && (
//           <Card className="hover:shadow-sm">
//             <CardHeader>
//               <CardTitle>Users</CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-2">
//               <p className="text-sm text-muted-foreground">
//                 Manage users & view their tasks.
//               </p>
//               <Button onClick={() => nav("/users")}>Go to Users</Button>
//             </CardContent>
//           </Card>
//         )}
//       </div>
//     </div>
//   );
// }
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import type { MeResponse } from "../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const nav = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<MeResponse>("/dashboard");
        const role = String((data as any).role).toLowerCase() as "admin" | "user";
        const normalized: MeResponse = { ...data, role };
        setMe(normalized);
        localStorage.setItem("role", role);
        localStorage.setItem("user_id", String(data.id));
        localStorage.setItem("username", data.username);
      } catch {
        localStorage.clear();
        nav("/login", { replace: true });
      }
    })();
  }, [nav]);

  function logout() {
    localStorage.clear();
    nav("/login", { replace: true });
  }

  if (!me) return <div className="max-w-5xl mx-auto p-4">Loading...</div>;
  const isAdmin = String(me.role).toLowerCase() === "admin";

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Welcome, {me.username}</h2>
          <p className="text-sm text-muted-foreground">Role: {me.role}</p>
        </div>
        <Button variant="secondary" onClick={logout}>
          Logout
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {/* Tasks (kept from your original) */}
        {/* <Card className="hover:shadow-sm">
          <CardHeader>
            <CardTitle>Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              View and manage your tasks.
            </p>
            <Button onClick={() => nav("/tasks")}>Go to Tasks</Button>
          </CardContent>
        </Card> */}

        {/* Users (admin only, kept) */}
        {isAdmin && (
          <Card className="hover:shadow-sm">
            <CardHeader>
              <CardTitle>Users</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Manage users & view their tasks.
              </p>
              <Button onClick={() => nav("/users")}>Go to Users</Button>
            </CardContent>
          </Card>
        )}

        {/* Candidates (everyone) */}
        <Card className="hover:shadow-sm">
          <CardHeader>
            <CardTitle>Candidates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Submit a candidate or browse existing candidates.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => nav("/dashboard/candidates/new")}>
                Fill Candidate Form
              </Button>
              <Button variant="outline" onClick={() => nav("/dashboard/candidates")}>
                View Candidates
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Jobs (everyone; admin gets Create) */}
        <Card className="hover:shadow-sm">
          <CardHeader>
            <CardTitle>Jobs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Explore open roles{isAdmin ? " or create a new job." : "."}
            </p>
            <div className="flex gap-2">
              <Button onClick={() => nav("/dashboard/jobs")}>Browse Jobs</Button>
              {isAdmin && (
                <Button variant="outline" onClick={() => nav("/dashboard/jobs/new")}>
                  Create Job
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
