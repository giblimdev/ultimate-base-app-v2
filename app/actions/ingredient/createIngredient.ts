/*
path :           app/actions/ingredient/createIngredient.ts
tag :            ["ingredient", "action", "create", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'une ligne RecipeIngredient. Valide
                 via createIngredientSchema puis écrit prisma.recipeIngredient
                 (colonnes réelles, plus de saveIngredients).

flow:            createIngredientAction(input) → parse(createIngredientSchema)
                 → prisma.recipeIngredient.create → revalidatePath → return id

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
exports:         ["createIngredientAction"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/actions.ts"]

userStories:     ["*en tant qu'utilisateur je veux créer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createIngredientSchema,
  type CreateIngredientInput,
} from "@/lib/validations/ingredient";

export async function createIngredientAction(input: CreateIngredientInput) {
  const data = createIngredientSchema.parse(input);

  const created = await prisma.recipeIngredient.create({
    data: {
      recipeId: data.recipeId,
      ingredientCategory: data.ingredientCategory,
      name: data.name,
      description: data.description ?? null,
      quantity: data.quantity ?? null,
      unit: data.unit ?? null,
      position: data.position,
      allergen: data.allergen,
    },
    select: { id: true },
  });

  revalidatePath("/business/reciepe/ingredients");
  revalidatePath(`/business/reciepe/ingredients/${created.id}`);
  revalidatePath(`/business/reciepe/ingredients/${created.id}/edit`);
  revalidatePath(`/business/reciepe/${data.recipeId}`);

  return { ok: true as const, id: created.id };
}