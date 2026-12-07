/*
path :           app/actions/team/updateTeam.ts
tag :            ["team", "action", "update", "crud", "workspace"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'une Team.
flow:            "use server" → updateTeamSchema → prisma.team.update →
                 prisma.workspace.findUnique(slug) → revalidatePath.
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/validations/workspace", "@/lib/db"]
imports:         ["server-only", "@/lib/validations/workspace", "@/lib/db",
                  "next/cache"]
exports:         ["updateTeam"]
useBy:           ["@/components/workspace/TeamForm.tsx"]

userStories:     ["*en tant que je veux modifier une équipe"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { updateTeamSchema } from "@/lib/validations/workspace";
import { prisma } from "@/lib/db";

export type UpdateTeamResult = { ok: true } | { ok: false; error: string };

export async function updateTeam(raw: unknown): Promise<UpdateTeamResult> {
  const parsed = updateTeamSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Entrée invalide",
    };
  }

  const { id, ...data } = parsed.data;

  try {
    const updated = await prisma.team.update({
      where: { id },
      data,
      select: {
        workspaceId: true,
        workspace: { select: { slug: true } },
      },
    });

    const slug = updated.workspace.slug;
    revalidatePath(`/business/workspace/${slug}/teams`);
    revalidatePath(`/business/workspace/${slug}/teams/${id}`);
    revalidatePath(`/business/workspace/${slug}/teams/${id}/edit`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Mise à jour impossible",
    };
  }
}