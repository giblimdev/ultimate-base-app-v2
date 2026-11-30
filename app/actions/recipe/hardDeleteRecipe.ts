/*
path :           app/actions/recipe/hardDeleteRecipe.ts
tag :            ["recipe", "action", "hard-delete", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Suppression définitive d'une SaveReciepes déjà en corbeille.
                 Refuse si deletedAt est null (sécurité).
flow:            "use server" → zod id → findUnique deletedAt → delete →
                 revalidatePath.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["hardDeleteRecipe"]
useBy:           ["@/components/recipe/HardDeleteRecipeButton.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement une recette"]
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

export type HardDeleteRecipeResult = { ok: true } | { ok: false; error: string };

export async function hardDeleteRecipe(
  raw: unknown,
): Promise<HardDeleteRecipeResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const found = await prisma.saveReciepes.findUnique({
      where: { id: parsed.data.id },
      select: { deletedAt: true },
    });
    if (!found) return { ok: false, error: "Recette introuvable" };
    if (!found.deletedAt) {
      return { ok: false, error: "La recette n'est pas dans la corbeille" };
    }

    await prisma.saveReciepes.delete({ where: { id: parsed.data.id } });
    revalidatePath("/business/reciepe/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Suppression impossible",
    };
  }
}