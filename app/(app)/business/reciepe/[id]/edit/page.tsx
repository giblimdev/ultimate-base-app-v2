/*
path :           app/(app)/business/reciepe/[id]/edit/page.tsx
tag :            ["recipe", "page", "edit", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une recette. Charge prisma.recipe (relations
                 incluses) et rend RecipeForm mode edit. 404 si introuvable ou
                 supprimée.

flow:            EditRecipePage → <Suspense> → EditRecipeContent
                 (await params → connection() → findUnique include →
                 notFound() → build RecipeContentInput → RecipeForm mode edit).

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
relatedFiles:    ["@/lib/db",
                  "@/components/recipe/RecipeForm",
                  "@/lib/validations/recipe"]
imports:         ["react",
                  "next/server",
                  "next/navigation",
                  "@/lib/db",
                  "@/components/recipe/RecipeForm",
                  "@/lib/validations/recipe"]
exports:         ["default EditRecipePage"]
useBy:           []

userStories:     ["*en tant que je veux éditer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { RecipeForm } from "@/components/recipe/RecipeForm";
import type { RecipeContentInput } from "@/lib/validations/recipe";

type PageProps = { params: Promise<{ id: string }> };

async function EditRecipeContent({ params }: PageProps) {
  const { id } = await params;
  await connection();

  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: {
      ingredients: { orderBy: { position: "asc" } },
      steps: { orderBy: { position: "asc" } },
    },
  });
  if (!recipe || recipe.deletedAt) notFound();

  const content: RecipeContentInput = {
    title: recipe.title,
    slug: recipe.slug,
    description: recipe.description,
    category: recipe.category,
    cuisine: recipe.cuisine,
    difficulty: recipe.difficulty as RecipeContentInput["difficulty"],
    language: recipe.language,
    status: recipe.status as RecipeContentInput["status"],
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    servings: recipe.servings,
    displayOrder: recipe.displayOrder,
    allergen: recipe.allergen as RecipeContentInput["allergen"],
    ingredients: recipe.ingredients.map((ing) => ({
      ingredientCategory: ing.ingredientCategory as RecipeContentInput["ingredients"][number]["ingredientCategory"],
      name: ing.name,
      description: ing.description,
      quantity: ing.quantity,
      unit: ing.unit,
      position: ing.position,
      allergen: ing.allergen as RecipeContentInput["ingredients"][number]["allergen"],
    })),
    steps: recipe.steps.map((s) => ({
      position: s.position,
      instruction: s.instruction,
      durationMin: s.durationMin,
    })),
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Éditer la recette</h1>
      <RecipeForm mode="edit" initial={{ id: recipe.id, content }} />
    </>
  );
}

export default function EditRecipePage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-sm text-muted-foreground">Chargement de la recette…</div>}>
        <EditRecipeContent params={params} />
      </Suspense>
    </main>
  );
}