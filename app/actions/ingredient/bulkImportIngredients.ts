/*
path :           app/actions/ingredient/bulkImportIngredients.ts
tag :            ["ingredient", "action", "bulk-import", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action d'import bulk d'ingrédients pour une recette.
                 Valide via bulkImportIngredientsSchema (= importIngredientsSchema)
                 puis createMany sur prisma.recipeIngredient.

flow:            bulkImportIngredientsAction(input) →
                 parse(bulkImportIngredientsSchema) → prisma.recipeIngredient
                 .createMany → revalidatePath → return count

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
exports:         ["bulkImportIngredientsAction"]
useBy:           ["@/components/ingredient/IngredientImportExport.tsx"]

userStories:     ["*en tant qu'utilisateur je veux importer plusieurs ingrédients"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  bulkImportIngredientsSchema,
  type BulkImportIngredientsInput,
  type IngredientLineInput,
} from "@/lib/validations/ingredient";

export async function bulkImportIngredientsAction(
  input: BulkImportIngredientsInput,
) {
  const data = bulkImportIngredientsSchema.parse(input);

  await prisma.recipeIngredient.createMany({
    data: data.ingredients.map((line: IngredientLineInput) => ({
      recipeId: data.recipeId,
      ingredientCategory: line.ingredientCategory,
      name: line.name,
      description: line.description ?? null,
      quantity: line.quantity ?? null,
      unit: line.unit ?? null,
      position: line.position,
      allergen: line.allergen,
    })),
  });

  revalidatePath("/business/reciepe/ingredients");
  revalidatePath(`/business/reciepe/${data.recipeId}`);

  return { ok: true as const, count: data.ingredients.length };
}