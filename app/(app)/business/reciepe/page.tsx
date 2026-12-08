/*
path :           app/(app)/business/reciepe/page.tsx
tag :            ["recipe", "page", "list", "crud", "import", "export", "dnd"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des recettes actives (deletedAt null), réordonnable
                 par drag & drop via RecipeSortableList. Conserve le
                 panneau import/export JSON. Rendu dynamique via <Suspense>.
flow:            RecipesPage → <Suspense> → RecipesList → connection() →
                 prisma.recipe.findMany({ where deletedAt null, orderBy
                 displayOrder }) → RecipeSortableList + RecipeImportExport.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/lib/db", "@/components/recipe/RecipeSortableList",
                  "@/components/recipe/RecipeImportExport"]
imports:         ["react", "next/server", "next/link", "@/lib/db",
                  "@/components/ui/button", "@/components/ui/card",
                  "@/components/recipe/RecipeSortableList",
                  "@/components/recipe/RecipeImportExport"]
exports:         ["default RecipesPage"]
useBy:           []

userStories:     ["*en tant que je veux lister, réordonner et importer/exporter les recettes"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { RecipeSortableList } from "@/components/recipe/RecipeSortableList";
import { RecipeImportExport } from "@/components/recipe/RecipeImportExport";

async function RecipesList() {
  await connection();

  const recipes = await prisma.recipe.findMany({
    where: { deletedAt: null },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Recettes
          </h1>
          <p className="text-sm text-muted-foreground">
            {recipes.length} recette{recipes.length > 1 ? "s" : ""} ·
            glissez pour réordonner
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/business/reciepe/new"
            className={buttonVariants({ size: "sm" })}
          >
            Nouvelle recette
          </Link>
          <Link
            href="/business/reciepe/trash"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Corbeille
          </Link>
        </div>
      </header>

      {recipes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucune recette</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Créez votre première recette ou importez un JSON ci-dessous.
          </CardContent>
        </Card>
      ) : (
        <RecipeSortableList
          recipes={recipes.map((r) => ({
            id: r.id,
            title: r.title,
            slug: r.slug,
            description: r.description,
            status: r.status,
            difficulty: r.difficulty,
            prepMinutes: r.prepMinutes,
            cookMinutes: r.cookMinutes,
            servings: r.servings,
          }))}
        />
      )}

      <RecipeImportExport exportJson={JSON.stringify(recipes, null, 2)} />
    </>
  );
}

export default function RecipesPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des recettes…
          </div>
        }
      >
        <RecipesList />
      </Suspense>
    </main>
  );
}