/*
path :           app/actions/recipe/restoreRecipe.ts
tag :            ["recipe", "action", "restore", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Restaure une SaveReciepes (deletedAt → null).
flow:            "use server" → zod id → prisma.saveReciepes.update →
                 revalidatePath.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["restoreRecipe"]
useBy:           ["@/components/recipe/RestoreRecipeButton.tsx"]

userStories:     ["*en tant que je veux restaurer une recette"]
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

export type RestoreRecipeResult = { ok: true } | { ok: false; error: string };

export async function restoreRecipe(raw: unknown): Promise<RestoreRecipeResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    await prisma.saveReciepes.update({
      where: { id: parsed.data.id },
      data: { deletedAt: null },
    });
    revalidatePath("/business/reciepe");
    revalidatePath("/business/reciepe/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Restauration impossible",
    };
  }
}