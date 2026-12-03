/*
path :           components/scrum/TaskBoard.tsx
tag :            ["scrum", "task", "board", "crud", "client", "json",
                  "view-mode", "dnd", "kanban"]
projectId:       <UltimateBaseApp>
type :           component
generic:         false

role:            Board CRUD des tâches d'un projet Scrum. Composant client.
                 Formulaire ajout, toggle done, suppression, JsonEditor
                 permissif, toolbar sticky + DnD vertical (list/grid) +
                 vue kanban (À faire / Terminé) via ScrumSortableView
                 branché sur reorderTasks + persistance du mode via
                 updateViewMode. Depuis cette version : plus de state local
                 `tasks` ni de useEffect de synchronisation (React 19 :
                 setState dans un effect = render en cascade). Le rendu lit
                 directement `initialTasks` ; après chaque mutation,
                 `router.refresh()` remonte le composant avec les
                 nouvelles props. Conserve intégralement le CRUD et le
                 JsonEditor existants. Reçoit userStories pour le select
                 de rattachement.
                 "use client" justifié : handlers, DndContext via
                 ScrumSortableView.

flow:            TaskBoard({ scrumId, initialTasks, userStories, mode,
                 onViewModePersist }) → formulaire ajout → addTask →
                 router.refresh() (remonte avec nouvelles props) →
                 ScrumSortableView (items=initialTasks,
                 renderItem=TaskItem, allowKanban,
                 renderKanban=TaskKanbanBoard) → DnD → reorderTasks →
                 router.refresh() → toggle done → updateTask → suppression
                 → removeTask → JsonEditor → onApply → boucle add/update →
                 router.refresh().

ecosystem:       Scrum = [
                   "@/app/(app)/scrum/actions/epic.ts",
                   "@/app/(app)/scrum/actions/feature.ts",
                   "@/app/(app)/scrum/actions/persona.ts",
                   "@/app/(app)/scrum/actions/project.ts",
                   "@/app/(app)/scrum/actions/sprint.ts",
                   "@/app/(app)/scrum/actions/task.ts",
                   "@/app/(app)/scrum/actions/us.ts",
                   "@/app/(app)/scrum/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/edit/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/epics/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/features/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/personas/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/project-detail-content.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/sprints/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx",
                   "@/app/(app)/scrum/projects/[projectId]/us/page.tsx",
                   "@/app/(app)/scrum/projects/new/page.tsx",
                   "@/app/(app)/scrum/projects/page.tsx",
                   "@/components/scrum/EpicBoard.tsx",
                   "@/components/scrum/FeatureBoard.tsx",
                   "@/components/scrum/JsonEditor.tsx",
                   "@/components/scrum/PersonaBoard.tsx",
                   "@/components/scrum/ProjectForm.tsx",
                   "@/components/scrum/ProjectSummaryCard.tsx",
                   "@/components/scrum/ScrumSortableView.tsx",
                   "@/components/scrum/SortableItem.tsx",
                   "@/components/scrum/SprintBoard.tsx",
                   "@/components/scrum/TaskBoard.tsx",
                   "@/components/scrum/TaskKanbanBoard.tsx",
                   "@/components/scrum/UserStoryBoard.tsx",
                   "@/components/scrum/ViewModeToggle.tsx",
                   "@/components/scrum/items/TaskItem.tsx",
                   "@/lib/scrum/access.ts",
                   "@/lib/scrum/defaults.ts",
                   "@/lib/scrum/json-io.ts",
                   "@/lib/scrum/mutations.ts",
                   "@/lib/scrum/queries.ts",
                   "@/lib/scrum/schema.ts",
                   "@/lib/scrum/types.ts",
                   "@/lib/scrum/use-reorderable-list.ts",
                   "@/lib/scrum/use-view-mode.ts",
                   "@/lib/scrum/view-mode.ts",
                 ]
relatedFiles:    ["@/app/(app)/scrum/actions/task.ts",
                  "@/components/scrum/ScrumSortableView.tsx",
                  "@/components/scrum/items/TaskItem.tsx",
                  "@/components/scrum/TaskKanbanBoard.tsx",
                  "@/lib/scrum/schema.ts",
                  "@/lib/scrum/types.ts"]
imports:         ["react", "next/navigation", "lucide-react",
                  "@/app/(app)/scrum/actions/task",
                  "@/lib/scrum/types", "@/lib/scrum/schema",
                  "@/components/scrum/JsonEditor",
                  "@/components/scrum/ScrumSortableView",
                  "@/components/scrum/items/TaskItem",
                  "@/components/scrum/TaskKanbanBoard",
                  "@/components/ui/button", "@/components/ui/input",
                  "@/components/ui/label", "@/components/ui/card",
                  "@/components/ui/select"]
exports:         ["TaskBoard", "TaskBoardProps"]
useBy:           ["@/app/(app)/scrum/projects/[projectId]/tasks/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux gérer les tâches d'un projet",
                  "*en tant qu'utilisateur je veux basculer list/grid/kanban et réordonner par DnD",
                  "*en tant qu'utilisateur je veux ajouter des tâches en collant un JSON simplifié"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✘false
*/

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Check } from "lucide-react";
import {
  addTask,
  updateTask,
  removeTask,
  reorderTasks,
} from "@/app/(app)/scrum/actions/task";
import type { Task, UserStory, ViewMode } from "@/lib/scrum/types";
import { taskImportArraySchema, type TaskImport } from "@/lib/scrum/schema";
import { JsonEditor } from "@/components/scrum/JsonEditor";
import { ScrumSortableView } from "@/components/scrum/ScrumSortableView";
import { TaskItem } from "@/components/scrum/items/TaskItem";
import { TaskKanbanBoard } from "@/components/scrum/TaskKanbanBoard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type TaskBoardProps = {
  scrumId: string;
  initialTasks: Task[];
  userStories: UserStory[];
  mode: ViewMode;
  onViewModePersist: (
    next: ViewMode,
  ) => Promise<{ ok: boolean; error?: string }>;
};

export function TaskBoard({
  scrumId,
  initialTasks,
  userStories,
  mode,
  onViewModePersist,
}: TaskBoardProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [newTitle, setNewTitle] = React.useState("");
  const [newUsId, setNewUsId] = React.useState<string>("__none__");

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setPending(true);
    setError(null);
    try {
      const result = await fn();
      if (!result.ok) {
        setError(result.error ?? "Une erreur est survenue.");
        return;
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await run(() =>
      addTask({
        scrumId,
        data: {
          title: newTitle.trim(),
          usId: newUsId === "__none__" ? null : newUsId,
        },
      }),
    );
    setNewTitle("");
    setNewUsId("__none__");
  };

  const toggleDone = async (task: Task) => {
    await run(() =>
      updateTask({
        scrumId,
        taskId: task.id,
        patch: { done: !task.done },
      }),
    );
  };

  const handleRemove = async (taskId: string) => {
    await run(() => removeTask({ scrumId, entity: "task", entityId: taskId }));
  };

  const handleJsonApply = async (parsed: unknown) => {
    const list = Array.isArray(parsed) ? (parsed as TaskImport[]) : [];
    setPending(true);
    setError(null);
    try {
      for (const item of list) {
        const exists = item.id
          ? initialTasks.some((t) => t.id === item.id)
          : false;
        if (exists && item.id) {
          await updateTask({
            scrumId,
            taskId: item.id,
            patch: {
              title: item.title,
              usId: item.usId,
              done: item.done,
            },
          });
        } else {
          await addTask({
            scrumId,
            data: {
              title: item.title,
              usId: item.usId,
              done: item.done,
            },
          });
        }
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur JSON.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-2 text-xs text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Ajouter une tâche</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-title">Titre</Label>
              <Input
                id="task-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                disabled={pending}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>User Story</Label>
              <Select
                value={newUsId}
                onValueChange={(v) => setNewUsId(v ?? "__none__")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aucune" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Aucune</SelectItem>
                  {userStories.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={pending || !newTitle.trim()}
            >
              <Plus className="size-4" aria-hidden />
              Ajouter
            </Button>
          </form>
        </CardContent>
      </Card>

      <ScrumSortableView
        items={initialTasks}
        initialMode={mode}
        allowKanban
        renderKanban={(items) => <TaskKanbanBoard tasks={items} />}
        onReorder={async (ids) => {
          const r = await reorderTasks(scrumId, ids);
          return r.ok ? { ok: true } : { ok: false, error: r.error };
        }}
        onViewModePersist={onViewModePersist}
        renderItem={(task) => (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => toggleDone(task)}
              disabled={pending}
              className="flex items-center gap-2 text-left"
              aria-label={task.done ? "Marquer non faite" : "Marquer faite"}
            >
              <span
                className={`inline-flex size-4 items-center justify-center rounded border ${
                  task.done
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border"
                }`}
              >
                {task.done && <Check className="size-3" aria-hidden />}
              </span>
              <TaskItem task={task} />
            </button>
            <Button
              size="icon-xs"
              variant="ghost"
              onClick={() => handleRemove(task.id)}
              disabled={pending}
              aria-label="Supprimer"
            >
              <Trash2 className="size-3" aria-hidden />
            </Button>
          </div>
        )}
      />

      <JsonEditor<TaskImport[]>
        label="Coller un JSON pour ajouter/modifier des tâches (id/position optionnels)"
        value={initialTasks}
        schema={taskImportArraySchema as never}
        onApply={handleJsonApply}
        disabled={pending}
      />
    </div>
  );
}
