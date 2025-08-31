import { useEffect, useState } from "react";
import api from "../api";
import type { Task } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import TaskForm from "../forms/TaskForm";
import { Switch } from "@/components/ui/switch";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get<Task[]>("/tasks");
      setTasks(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createTask(payload: { title: string; description?: string }) {
    await api.post("/tasks", payload, {
      headers: { "Content-Type": "application/json" },
    });
    await load();
  }

  async function patchTask(id: number, payload: Partial<Task>) {
    // Try PATCH first
    try {
      await api.patch(`/tasks/${id}`, payload, {
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      // Fallback to PUT with partial payload if your backend only accepts PUT
      await api.put(`/tasks/${id}`, payload, {
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  async function updateTask(id: number, payload: Partial<Task>) {
    // optimistic UI
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...payload } : t))
    );
    try {
      await patchTask(id, payload);
    } catch {
      // reload on failure
      await load();
    }
  }

  async function deleteTask(id: number) {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Your Tasks</CardTitle>
          <Dialog>
            <DialogTrigger asChild>
              <Button>Create Task</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Task</DialogTitle>
              </DialogHeader>
              <TaskForm onSubmit={createTask} submitText="Create" />
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Done</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>{t.id}</TableCell>
                    <TableCell>{t.title}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {t.description}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={t.completed}
                        onCheckedChange={(checked) =>
                          updateTask(t.id, { completed: checked })
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Dialog onOpenChange={(o) => !o && setEditing(null)}>
                        <DialogTrigger asChild>
                          <Button
                            variant="secondary"
                            onClick={() => setEditing(t)}
                          >
                            Edit
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit Task</DialogTitle>
                          </DialogHeader>
                          {editing && (
                            <TaskForm
                              initial={editing}
                              submitText="Update"
                              onSubmit={async (payload) => {
                                await updateTask(editing.id, payload);
                              }}
                            />
                          )}
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="destructive"
                        onClick={() => deleteTask(t.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
