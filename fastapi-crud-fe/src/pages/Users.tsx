import { useEffect, useState } from "react";
import api from "../api";
import type { Task, UserLite } from "../types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function UsersPage() {
  const [users, setUsers] = useState<UserLite[]>([]);
  const [selected, setSelected] = useState<UserLite | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  async function loadUsers() {
    const { data } = await api.get<UserLite[]>("/users");
    setUsers(data);
  }

  async function loadTasksForUser(userId: number) {
    // assuming you have /users/{id}/tasks
    const { data } = await api.get<Task[]>(`/users/${userId}/tasks`);
    setTasks(data);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-4 grid md:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow
                  key={u.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelected(u);
                    loadTasksForUser(u.id);
                  }}
                >
                  <TableCell>{u.id}</TableCell>
                  <TableCell>{u.username}</TableCell>
                  <TableCell>{u.role}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{selected ? `${selected.username}'s Tasks` : "Select a user"}</CardTitle>
        </CardHeader>
        <CardContent>
          {selected ? (
            tasks.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Done</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>{t.id}</TableCell>
                      <TableCell>{t.title}</TableCell>
                      <TableCell>{t.completed ? "Yes" : "No"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p>No tasks for this user.</p>
            )
          ) : (
            <p>—</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}