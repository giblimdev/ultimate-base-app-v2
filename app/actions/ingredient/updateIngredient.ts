/*
path :           app/actions/ingredient/updateIngredient.ts
tag :            ["ingredient", "action", "update", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'une ligne RecipeIngredient.
                 Valide via updateIngredientSchema puis écrit les colonnes
                 réelles (plus de saveIngredients). recipeId immuable.

flow:            updateIngredientAction(input) → parse(updateIngredientSchema)
                 → prisma.recipeIngredient.update → revalidatePath → return id

ecosystem:       Ingredient = [
                   "@/app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/actions.ts",
                   "@/app/(app)/business/reciepe/ingredients/new/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/trash/page.tsx",
                   "@/app/actions/ingredient/bulkImportIngredients.ts",
                   "@/app/actions/ingredient/createIngredient.ts",
                   "@/app/actions/ingredient/hardDeleteIngredient.ts",
                   "@/app/actions/ingredient/restoreIngredient.ts",
                   "@/app/actions/ingredient/softDeleteIngredient.ts",
                   "@/app/actions/ingredient/updateIngredient.ts",
                   "@/components/ingredient/DeleteIngredientButton.tsx",
                   "@/components/ingredient/HardDeleteIngredientButton.tsx",
                   "@/components/ingredient/IngredientCard.tsx",
                   "@/components/ingredient/IngredientForm.tsx",
                   "@/components/ingredient/IngredientImportExport.tsx",
                   "@/components/ingredient/RestoreIngredientButton.tsx",
                   "@/lib/ingredient/serialize-ingredients.ts",
                   "@/lib/json-templates/ingredient.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/lib/db",
                  "@/lib/validations/ingredient.ts"]
imports:         ["next/cache",
                  "@/lib/db",
                  "@/lib/validations/ingredient"]
exports:         ["updateIngredientAction"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/actions.ts"]

userStories:     ["*en tant qu'utilisateur je veux éditer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  updateIngredientSchema,
  type UpdateIngredientInput,
} from "@/lib/validations/ingredient";

export async function updateIngredientAction(input: UpdateIngredientInput) {
  const data = updateIngredientSchema.parse(input);

  await prisma.recipeIngredient.update({
    where: { id: data.id },
    data: {
      ingredientCategory: data.ingredientCategory,
      name: data.name,
      description: data.description ?? null,
      quantity: data.quantity ?? null,
      unit: data.unit ?? null,
      position: data.position,
      allergen: data.allergen,
    },
  });

  revalidatePath("/business/reciepe/ingredients");
  revalidatePath(`/business/reciepe/ingredients/${data.id}`);
  revalidatePath(`/business/reciepe/ingredients/${data.id}/edit`);
  revalidatePath(`/business/reciepe/${data.recipeId}`);

  return { ok: true as const, id: data.id };
}