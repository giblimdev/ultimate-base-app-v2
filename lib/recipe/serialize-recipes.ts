/*
path :           lib/recipe/serialize-recipes.ts
tag :            ["recipe", "serialize", "json", "export", "import"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Sérialise des Recipe (Prisma, relations ingredients/steps
                 incluses) en JSON compatible avec importRecipesSchema /
                 bulkImportRecipesSchema. Produit workspaceId et teamId (requis
                 par createRecipeSchema utilisé dans l'import). Ne lève jamais
                 côté export. Fournit aussi parseRecipesJson.

flow:            serializeRecipesToImportJson(recipes) → map →
                 CreateRecipeInput[] → { recipes } → JSON.stringify
                 parseRecipesJson(raw) → JSON.parse → importRecipesSchema.parse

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
relatedFiles:    ["@/lib/validations/recipe.ts",
                  "@/app/(app)/business/reciepe/page.tsx",
                  "@/components/recipe/RecipeImportExport.tsx"]
imports:         ["@/lib/validations/recipe"]
exports:         ["serializeRecipesToImportJson", "parseRecipesJson"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx",
                  "@/components/recipe/RecipeImportExport.tsx"]

userStories:     ["*en tant que développeur je veux exporter/importer les recettes en JSON"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import {
  importRecipesSchema,
  type CreateRecipeInput,
  type ImportRecipesInput,
} from "@/lib/validations/recipe";

type RecipeRowWithRelations = {
  id: string;
  workspaceId: string | null;
  teamId: string | null;
  displayOrder: number;
  category: string;
  cuisine: string;
  difficulty: string;
  language: string;
  title: string;
  slug: string;
  description: string | null;
  status: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number | null;
  allergen: string[];
  ingredients: Array<{
    ingredientCategory: string;
    name: string;
    description: string | null;
    quantity: number | null;
    unit: string | null;
    position: number;
    allergen: string[];
  }>;
  steps: Array<{
    position: number;
    instruction: string;
    durationMin: number | null;
  }>;
};

export function serializeRecipesToImportJson(
  recipes: RecipeRowWithRelations[],
): string {
  const payload: ImportRecipesInput = {
    recipes: recipes.map<CreateRecipeInput>((r) => ({
      workspaceId: r.workspaceId,
      teamId: r.teamId,
      title: r.title,
      slug: r.slug,
      description: r.description ?? null,
      category: r.category,
      cuisine: r.cuisine,
      difficulty: r.difficulty as CreateRecipeInput["difficulty"],
      language: r.language,
      status: r.status as CreateRecipeInput["status"],
      prepMinutes: r.prepMinutes,
      cookMinutes: r.cookMinutes,
      servings: r.servings,
      displayOrder: r.displayOrder,
      allergen: r.allergen as CreateRecipeInput["allergen"],
      ingredients: r.ingredients.map((ing) => ({
        ingredientCategory:
          ing.ingredientCategory as CreateRecipeInput["ingredients"][number]["ingredientCategory"],
        name: ing.name,
        description: ing.description,
        quantity: ing.quantity,
        unit: ing.unit,
        position: ing.position,
        allergen:
          ing.allergen as CreateRecipeInput["ingredients"][number]["allergen"],
      })),
      steps: r.steps.map((s) => ({
        position: s.position,
        instruction: s.instruction,
        durationMin: s.durationMin,
      })),
    })),
  };

  return JSON.stringify(payload, null, 2);
}

export function parseRecipesJson(raw: string): ImportRecipesInput {
  const json = JSON.parse(raw) as unknown;
  return importRecipesSchema.parse(json);
}