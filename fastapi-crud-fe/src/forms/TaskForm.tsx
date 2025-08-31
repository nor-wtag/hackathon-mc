import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Task } from "../types";

interface Props {
  initial?: Partial<Task>;
  onSubmit: (payload: { title: string; description?: string }) => Promise<void> | void;
  submitText?: string;
}

export default function TaskForm({ initial, onSubmit, submitText = "Save" }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (initial?.title) setTitle(initial.title);
    if (initial?.description) setDescription(initial.description);
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({ title, description: description || undefined });
    setTitle("");
    setDescription("");
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="desc">Description</Label>
        <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <Button type="submit">{submitText}</Button>
    </form>
  );
}