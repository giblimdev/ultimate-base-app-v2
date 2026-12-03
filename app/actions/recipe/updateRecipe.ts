/*
path :           app/actions/recipe/updateRecipe.ts
tag :            ["recipe", "action", "update", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de mise à jour d'une Recipe. Valide via
                 updateRecipeSchema puis remplace les relations ingredients/steps
                 dans une transaction. Écrit les colonnes réelles (plus de
                 saveReciepes ni de workspaceId fantôme).

flow:            updateRecipeAction(input) → parse(updateRecipeSchema) →
                 $transaction(deleteMany ingredients + deleteMany steps +
                 update recipe avec nested create) → revalidatePath → return id

ecosystem:       Recipe = [
                   "@/app/(app)/business/reciepe/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/actions.ts",
                   "@/app/(app)/business/reciepe/new/page.tsx",
                   "@/app/(app)/business/reciepe/page.tsx",
                   "@/app/(app)/business/reciepe/trash/page.tsx",
                   "@/app/actions/recipe/bulkImportRecipes.ts",
                   "@/app/actions/recipe/createRecipe.ts",
                   "@/app/actions/recipe/hardDeleteRecipe.ts",
                   "@/app/actions/recipe/reorderRecipes.ts",
                   "@/app/actions/recipe/restoreRecipe.ts",
                   "@/app/actions/recipe/softDeleteRecipe.ts",
                   "@/app/actions/recipe/updateRecipe.ts",
                   "@/components/recipe/DeleteRecipeButton.tsx",
                   "@/components/recipe/HardDeleteRecipeButton.tsx",
                   "@/components/recipe/RecipeCard.tsx",
                   "@/components/recipe/RecipeForm.tsx",
                   "@/components/recipe/RecipeImportExport.tsx",
                   "@/components/recipe/RestoreRecipeButton.tsx",
                   "@/lib/json-templates/recipe.ts",
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/lib/db",
                  "@/lib/validations/recipe.ts"]
imports:         ["next/cache",
                  "@/lib/db",
                  "@/lib/validations/recipe"]
exports:         ["updateRecipeAction"]
useBy:           ["@/app/(app)/business/reciepe/actions.ts"]

userStories:     ["*en tant qu'utilisateur je veux éditer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  updateRecipeSchema,
  type UpdateRecipeInput,
} from "@/lib/validations/recipe";

export async function updateRecipeAction(input: UpdateRecipeInput) {
  const data = updateRecipeSchema.parse(input);

  await prisma.$transaction(async (tx) => {
    await tx.recipeIngredient.deleteMany({ where: { recipeId: data.id } });
    await tx.recipeStep.deleteMany({ where: { recipeId: data.id } });

    await tx.recipe.update({
      where: { id: data.id },
      data: {
        workspaceId: data.workspaceId ?? null,
        teamId: data.teamId ?? null,
        displayOrder: data.displayOrder,
        category: data.category,
        cuisine: data.cuisine,
        difficulty: data.difficulty,
        language: data.language,
        title: data.title,
        slug: data.slug,
        description: data.description ?? null,
        status: data.status,
        prepMinutes: data.prepMinutes ?? null,
        cookMinutes: data.cookMinutes ?? null,
        servings: data.servings ?? null,
        allergen: data.allergen,
        ingredients: {
          create: data.ingredients.map((ing) => ({
            ingredientCategory: ing.ingredientCategory,
            name: ing.name,
            description: ing.description ?? null,
            quantity: ing.quantity ?? null,
            unit: ing.unit ?? null,
            position: ing.position,
            allergen: ing.allergen,
          })),
        },
        steps: {
          create: data.steps.map((step) => ({
            position: step.position,
            instruction: step.instruction,
            durationMin: step.durationMin ?? null,
          })),
        },
      },
    });
  });

  revalidatePath("/business/reciepe");
  revalidatePath(`/business/reciepe/${data.id}`);
  revalidatePath(`/business/reciepe/${data.id}/edit`);

  return { ok: true as const, id: data.id };
}