/*
path :           app/(app)/business/reciepe/ingredients/trash/page.tsx
tag :            ["ingredient", "page", "trash", "crud"]
projectId:       <UltimateBaseApp>
type :           page
generic:         false

role:            Corbeille des ingrédients. Comme RecipeIngredient n'a pas de
                 deletedAt, la corbeille affiche les recettes en corbeille
                 (deletedAt != null) : chaque carte renvoie vers les ingrédients
                 de la recette (via recipeId) pour permettre de les consulter
                 une fois la recette restaurée. Aucun bouton hard-delete global
                 pour éviter les suppressions accidentelles en cascade.

flow:            TrashIngredientsPage → <Suspense> → TrashIngredientsList
                 (connection() → prisma.recipe.findMany where deletedAt not
                 null → liste de cartes recette avec lien vers ingrédients).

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
relatedFiles:    ["@/lib/db",
                  "@/components/ui/card",
                  "@/components/ui/button"]
imports:         ["react",
                  "next/server",
                  "next/link",
                  "@/lib/db",
                  "@/components/ui/card",
                  "@/components/ui/button"]
exports:         ["default TrashIngredientsPage"]
useBy:           []

userStories:     ["*en tant que je veux comprendre où sont mes ingrédients supprimés"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { prisma } from "@/lib/db";

async function TrashIngredientsList() {
  await connection();

  const recipes = await prisma.recipe.findMany({
    where: { deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
    select: { id: true, title: true, deletedAt: true },
  });

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Corbeille — Ingrédients
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Les ingrédients suivent leur recette</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
          <p>
            Un ingrédient n&apos;existe pas seul : il appartient à une recette.
            Pour retrouver les ingrédients d&apos;une recette supprimée,
            restaurez d&apos;abord la recette depuis la corbeille des recettes.
          </p>
          <Link href="/business/reciepe/trash" className={buttonVariants({ size: "sm" })}>
            Corbeille des recettes
          </Link>
        </CardContent>
      </Card>

      <h2 className="text-lg font-semibold">Recettes en corbeille</h2>
      {recipes.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucune recette en corbeille</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Aucune recette supprimée, donc aucun ingrédient à retrouver.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <Card key={recipe.id}>
              <CardHeader>
                <CardTitle className="text-base">{recipe.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
                <p>
                  Restaurez cette recette pour retrouver ses ingrédients dans
                  la liste.
                </p>
                <Link
                  href="/business/reciepe/trash"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Voir la corbeille des recettes
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export default function TrashIngredientsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de la corbeille…
          </div>
        }
      >
        <TrashIngredientsList />
      </Suspense>
    </main>
  );
}