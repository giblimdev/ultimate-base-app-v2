/*
path :           app/actions/recipe/softDeleteRecipe.ts
tag :            ["recipe", "action", "soft-delete", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete d'une SaveReciepes (deletedAt → now).
flow:            "use server" → zod id → prisma.saveReciepes.update →
                 revalidatePath.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["softDeleteRecipe"]
useBy:           ["@/components/recipe/DeleteRecipeButton.tsx"]

userStories:     ["*en tant que je veux mettre une recette à la corbeille"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

const schema = z.object({ id: z.string().cuid() });

export type SoftDeleteRecipeResult = { ok: true } | { ok: false; error: string };

export async function softDeleteRecipe(
  raw: unknown,
): Promise<SoftDeleteRecipeResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    await prisma.saveReciepes.update({
      where: { id: parsed.data.id },
      data: { deletedAt: new Date() },
    });
    revalidatePath("/business/reciepe");
    revalidatePath("/business/reciepe/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Suppression impossible",
    };
  }
}