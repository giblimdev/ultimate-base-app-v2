/*
path :           app/actions/ingredient/restoreIngredient.ts
tag :            ["ingredient", "action", "restore", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Restaure un Ingredient depuis la corbeille (deletedAt → null).
flow:            "use server" → parse id → prisma.ingredient.update
                 { deletedAt: null } → revalidatePath.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/prisma", "@/app/actions/ingredient/softDeleteIngredient.ts"]
imports:         ["server-only", "zod", "@/lib/prisma", "next/cache"]
exports:         ["restoreIngredient"]
useBy:           ["@/components/ingredient/RestoreIngredientButton.tsx"]

userStories:     ["*en tant que je veux restaurer un ingrédient"]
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

export type RestoreIngredientResult =
  | { ok: true }
  | { ok: false; error: string };

export async function restoreIngredient(
  raw: unknown,
): Promise<RestoreIngredientResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    await prisma.ingredient.update({
      where: { id: parsed.data.id },
      data: { deletedAt: null },
    });
    revalidatePath("/business/reciepe/ingredients");
    revalidatePath("/business/reciepe/ingredients/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Restauration impossible",
    };
  }
}