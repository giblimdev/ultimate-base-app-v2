/*
path :           app/actions/recipe/bulkImportRecipes.ts
tag :            ["recipe", "action", "bulk-import", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action d'import bulk de recettes. Valide via
                 bulkImportRecipesSchema (= importRecipesSchema) puis crée chaque
                 recette avec nested ingredients/steps. Réponse : ids créés.

flow:            bulkImportRecipesAction(input) → parse(bulkImportRecipesSchema)
                 → boucle prisma.recipe.create → revalidatePath → return ids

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
exports:         ["bulkImportRecipesAction"]
useBy:           ["@/components/recipe/RecipeImportExport.tsx"]

userStories:     ["*en tant qu'utilisateur je veux importer plusieurs recettes"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  bulkImportRecipesSchema,
  type BulkImportRecipesInput,
  type RecipeContentInput,
} from "@/lib/validations/recipe";

export async function bulkImportRecipesAction(input: BulkImportRecipesInput) {
  const { recipes } = bulkImportRecipesSchema.parse(input);

  const createdIds: string[] = [];

  for (const recipe of recipes) {
    const content: RecipeContentInput = recipe;
    const row = await prisma.recipe.create({
      data: {
        workspaceId: recipe.workspaceId ?? null,
        teamId: recipe.teamId ?? null,
        displayOrder: content.displayOrder,
        category: content.category,
        cuisine: content.cuisine,
        difficulty: content.difficulty,
        language: content.language,
        title: content.title,
        slug: content.slug,
        description: content.description ?? null,
        status: content.status,
        prepMinutes: content.prepMinutes ?? null,
        cookMinutes: content.cookMinutes ?? null,
        servings: content.servings ?? null,
        allergen: content.allergen,
        ingredients: {
          create: content.ingredients.map((ing) => ({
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
          create: content.steps.map((step) => ({
            position: step.position,
            instruction: step.instruction,
            durationMin: step.durationMin ?? null,
          })),
        },
      },
      select: { id: true },
    });
    createdIds.push(row.id);
  }

  revalidatePath("/business/reciepe");
  return { ok: true as const, ids: createdIds };
}