/*
path :           app/(app)/business/reciepe/ingredients/new/page.tsx
tag :            ["ingredient", "page", "create", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'une ligne RecipeIngredient. Exige recipeId
                 en query. Rend IngredientForm mode create.

flow:            NewIngredientPage → <Suspense> → NewIngredientContent
                 (searchParams → recipeId → connection() → header →
                 IngredientForm mode create recipeId).

ecosystem:       Ingredient = [
                   "@/app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/actions.ts",
                   "@/app/(app)/business/reciepe/ingredients/new/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/page.tsx",
                   "@/app/(app)/business/reciepe/ingredients/trash/page.tsx",
                   "@/components/ingredient/DeleteIngredientButton.tsx",
                   "@/components/ingredient/HardDeleteIngredientButton.tsx",
                   "@/components/ingredient/IngredientCard.tsx",
                   "@/components/ingredient/IngredientForm.tsx",
                   "@/components/ingredient/IngredientImportExport.tsx",
                   "@/components/ingredient/RestoreIngredientButton.tsx",
                   "@/lib/ingredient/serialize-ingredients.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/components/ingredient/IngredientForm"]
imports:         ["react",
                  "next/server",
                  "@/components/ingredient/IngredientForm",
                  "@/components/ui/card"]
exports:         ["default NewIngredientPage"]
useBy:           []

userStories:     ["*en tant que je veux créer un ingrédient d'une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { IngredientForm } from "@/components/ingredient/IngredientForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SearchParams = Promise<{ recipeId?: string }>;

async function NewIngredientContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { recipeId } = await searchParams;
  await connection();

  if (!recipeId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recette requise</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Ouvrez une recette puis cliquez sur « Ingrédients » pour en ajouter.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouvel ingrédient
      </h1>
      <IngredientForm mode="create" recipeId={recipeId} />
    </>
  );
}

export default function NewIngredientPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewIngredientContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}