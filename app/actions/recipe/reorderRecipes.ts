/*
path :           app/actions/recipe/reorderRecipes.ts
tag :            ["recipe", "action", "reorder", "dnd", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Réordonne les Recipe via drag & drop. Met à jour
                 displayOrder dans une transaction, dans l'ordre du
                 tableau d'ids fourni.
flow:            "use server" → zod { ids: string[] } →
                 prisma.$transaction(update each displayOrder) →
                 revalidatePath (/business/reciepe).
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db"]
imports:         ["server-only", "zod", "@/lib/db", "next/cache"]
exports:         ["reorderRecipes", "ReorderRecipesResult"]
useBy:           ["@/components/recipe/RecipeSortableList.tsx"]

userStories:     ["*en tant que je veux réordonner mes recettes par drag & drop"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use server";

import "server-only";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

const schema = z.object({
  ids: z.array(z.string().cuid()).min(1),
});

export type ReorderRecipesResult = { ok: true } | { ok: false; error: string };

export async function reorderRecipes(
  raw: unknown,
): Promise<ReorderRecipesResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Entrée invalide" };

  try {
    await prisma.$transaction(
      parsed.data.ids.map((id, index) =>
        prisma.recipe.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );
    revalidatePath("/business/reciepe");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Réordonnancement impossible",
    };
  }
}