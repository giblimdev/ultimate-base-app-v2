/*
path :           app/actions/ingredient/softDeleteIngredient.ts
tag :            ["ingredient", "action", "soft-delete", "crud"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Soft delete : renseigne deletedAt. L'ingrédient reste
                 récupérable via restoreIngredient.
flow:            "use server" → parse id → prisma.ingredient.update
                 { deletedAt: new Date() } → revalidatePath.
ecosystem:       Ingredient = [ ...voir lib/validations/ingredient.ts... ]
relatedFiles:    ["@/lib/prisma", "@/app/actions/ingredient/restoreIngredient.ts"]
imports:         ["server-only", "zod", "@/lib/prisma", "next/cache"]
exports:         ["softDeleteIngredient"]
useBy:           ["@/components/ingredient/DeleteIngredientButton.tsx"]

userStories:     ["*en tant que je veux mettre un ingrédient à la corbeille"]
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

export type SoftDeleteIngredientResult =
  | { ok: true }
  | { ok: false; error: string };

export async function softDeleteIngredient(
  raw: unknown,
): Promise<SoftDeleteIngredientResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Identifiant invalide" };

  try {
    await prisma.ingredient.update({
      where: { id: parsed.data.id },
      data: { deletedAt: new Date() },
    });
    revalidatePath("/business/reciepe/ingredients");
    revalidatePath("/business/reciepe/ingredients/trash");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Suppression impossible",
    };
  }
}