/*
path :           components/workspace/TeamForm.tsx
tag :            ["team", "component", "form", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Formulaire client de création / édition d'une Team.
flow:            TeamForm({ mode, workspaceId, initial }) → onSubmit →
                 createTeam | updateTeam → toast → redirect.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/app/actions/team/createTeam.ts",
                  "@/app/actions/team/updateTeam.ts",
                  "@/lib/validations/workspace"]
imports:         ["react", "next/navigation", "@/components/ui/button",
                  "@/components/ui/input", "@/components/ui/label",
                  "@/components/ui/textarea",
                  "@/components/ui/select",
                  "@/lib/validations/workspace",
                  "@/app/actions/team/createTeam",
                  "@/app/actions/team/updateTeam", "sonner"]
exports:         ["TeamForm", "TeamFormProps"]
useBy:           ["@/app/(app)/business/workspace/[id]/teams/new/page.tsx",
                  "@/app/(app)/business/workspace/[id]/teams/[teamId]/edit/page.tsx"]

userStories:     ["*en tant que je veux créer ou éditer une équipe"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CreateTeamInput } from "@/lib/validations/workspace";
import { createTeam } from "@/app/actions/team/createTeam";
import { updateTeam } from "@/app/actions/team/updateTeam";
import { toast } from "sonner";

export type TeamFormProps =
  | { mode: "create"; workspaceId: string; initial?: undefined }
  | {
      mode: "edit";
      workspaceId: string;
      initial: { id: string } & Omit<CreateTeamInput, "workspaceId">;
    };

export function TeamForm({ workspaceId, ...rest }: TeamFormProps) {
  const router = useRouter();
  const initial =
    rest.mode === "edit"
      ? rest.initial
      : {
          name: "",
          slug: "",
          description: null as string | null,
          displayOrder: 0,
          status: "ACTIVE" as CreateTeamInput["status"],
        };

  const [name, setName] = React.useState(initial.name);
  const [slug, setSlug] = React.useState(initial.slug);
  const [description, setDescription] = React.useState(
    initial.description ?? "",
  );
  const [displayOrder, setDisplayOrder] = React.useState(initial.displayOrder);
  const [status, setStatus] = React.useState(initial.status);
  const [pending, startTransition] = React.useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTransition(async () => {
      const payload = {
        workspaceId,
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim() === "" ? null : description.trim(),
        displayOrder: Number(displayOrder) || 0,
        status,
      };

      const result =
        rest.mode === "create"
          ? await createTeam(payload)
          : await updateTeam({ id: rest.initial.id, ...payload });

      if (result.ok) {
        toast.success("Équipe enregistrée");
        router.push(`/business/workspace/${workspaceId}/teams`);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-name">Nom</Label>
        <Input
          id="team-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex. Marketing"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-slug">Slug</Label>
        <Input
          id="team-slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase())}
          placeholder="ex. marketing"
          aria-describedby="team-slug-help"
          required
        />
        <p id="team-slug-help" className="text-xs text-muted-foreground">
          Unique dans le workspace. Minuscules, chiffres et tirets.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-description">Description (optionnel)</Label>
        <Textarea
          id="team-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-order">Ordre d&apos;affichage</Label>
        <Input
          id="team-order"
          type="number"
          min={0}
          value={displayOrder}
          onChange={(e) => setDisplayOrder(Number(e.target.value))}
          aria-describedby="team-order-help"
        />
        <p id="team-order-help" className="text-xs text-muted-foreground">
          Nombre plus petit = affiché en premier.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="team-status">Statut</Label>
        <Select
          value={status}
          onValueChange={(v) => setStatus(v as CreateTeamInput["status"])}
        >
          <SelectTrigger id="team-status">
            <SelectValue placeholder="Choisir un statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Actif</SelectItem>
            <SelectItem value="INACTIVE">Inactif</SelectItem>
            <SelectItem value="ARCHIVED">Archivé</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            router.push(`/business/workspace/${workspaceId}/teams`)
          }
          disabled={pending}
        >
          Annuler
        </Button>
      </div>
    </form>
  );
}