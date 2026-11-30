/*
path :           app/actions/ingredient/hardDeleteIngredient.ts
tag :            ["ingredient", "action", "hard-delete", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Suppression définitive d'un Ingredient déjà en corbeille.
                 Refuse si deletedAt est null (sécurité).
flow:            "use server" → parse id → findUnique deletedAt → delete →
                 revalidatePath.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/prisma"]
imports:         ["server-only", "zod", "@/lib/prisma", "next/cache"]
exports:         ["hardDeleteIngredient"]
useBy:           ["@/components/ingredient/HardDeleteIngredientButton.tsx"]

userStories:     ["*en tant que je veux supprimer définitivement un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import "server-only";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

const schema = z.object({ id: z.string().cuid() });

export type HardDeleteIngredientResult =
  | { ok: true }
  | { ok: false; error: string };

export async function hardDeleteIngredient(
  raw: unknown,
): Promise<HardDeleteIngredientResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    const found = await prisma.ingredient.findUnique({
      where: { id: parsed.data.id },
      select: { deletedAt: true },
    });
    if (!found) return { ok: false, error: "Ingrédient introuvable" };
    if (!found.deletedAt) {
      return { ok: false, error: "L'ingrédient n'est pas dans la corbeille" };
    }

    await prisma.ingredient.delete({ where: { id: parsed.data.id } });
    revalidatePath("/business/reciepe/ingredients/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Suppression impossible",
    };
  }
}