/*
path :           app/actions/recipe/createRecipe.ts
tag :            ["recipe", "action", "create", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Action de création d'une Recipe. Valide via
                 createRecipeSchema puis écrit prisma.recipe (colonnes réelles)
                 avec nested create ingredients/steps. Revalide les chemins.

flow:            createRecipeAction(input) → parse(createRecipeSchema) →
                 prisma.recipe.create({ data: colonnes + nested }) →
                 revalidatePath → return id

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
exports:         ["createRecipeAction"]
useBy:           ["@/app/(app)/business/reciepe/actions.ts"]

userStories:     ["*en tant qu'utilisateur je veux créer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createRecipeSchema,
  type CreateRecipeInput,
} from "@/lib/validations/recipe";

export async function createRecipeAction(input: CreateRecipeInput) {
  const data = createRecipeSchema.parse(input);

  const created = await prisma.recipe.create({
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
    select: { id: true },
  });

  revalidatePath("/business/reciepe");
  revalidatePath(`/business/reciepe/${created.id}`);
  revalidatePath(`/business/reciepe/${created.id}/edit`);

  return { ok: true as const, id: created.id };
}