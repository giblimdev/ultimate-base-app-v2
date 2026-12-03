/*
path :           app/(app)/business/reciepe/new/page.tsx
tag :            ["recipe", "page", "create", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'une recette. Rend RecipeForm mode create.
                 Rendu dynamique via <Suspense> (cacheComponents: true).

flow:            NewRecipePage → <Suspense> → NewRecipeContent → connection()
                 → header → RecipeForm mode create.

ecosystem:       Recipe = [
                   "@/app/(app)/business/reciepe/[id]/edit/page.tsx",
                   "@/app/(app)/business/reciepe/[id]/page.tsx",
                   "@/app/(app)/business/reciepe/actions.ts",
                   "@/app/(app)/business/reciepe/new/page.tsx",
                   "@/app/(app)/business/reciepe/page.tsx",
                   "@/app/(app)/business/reciepe/trash/page.tsx",
                   "@/components/recipe/DeleteRecipeButton.tsx",
                   "@/components/recipe/HardDeleteRecipeButton.tsx",
                   "@/components/recipe/RecipeCard.tsx",
                   "@/components/recipe/RecipeForm.tsx",
                   "@/components/recipe/RecipeImportExport.tsx",
                   "@/components/recipe/RestoreRecipeButton.tsx",
                   "@/lib/recipe/serialize-recipes.ts",
                   "@/lib/validations/recipe.ts",
                 ]
relatedFiles:    ["@/components/recipe/RecipeForm"]
imports:         ["react", "next/server", "@/components/recipe/RecipeForm"]
exports:         ["default NewRecipePage"]
useBy:           []

userStories:     ["*en tant que je veux créer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { RecipeForm } from "@/components/recipe/RecipeForm";

async function NewRecipeContent() {
  await connection();
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Nouvelle recette</h1>
      <RecipeForm mode="create" />
    </>
  );
}

export default function NewRecipePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-sm text-muted-foreground">Chargement du formulaire…</div>}>
        <NewRecipeContent />
      </Suspense>
    </main>
  );
}