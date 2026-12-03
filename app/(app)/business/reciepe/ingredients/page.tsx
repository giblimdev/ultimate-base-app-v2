/*
path :           app/(app)/business/reciepe/ingredients/page.tsx
tag :            ["ingredient", "page", "list", "crud", "import", "export"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Liste des ingrédients d'une recette (filtre recipeId en query).
                 Sans recipeId → état vide avec lien vers les recettes.
                 Affiche IngredientCard + DeleteIngredientButton +
                 IngredientImportExport. Rendu dynamique via <Suspense>.

flow:            IngredientsPage → <Suspense> → IngredientsList
                 (searchParams → recipeId → connection() →
                 prisma.recipeIngredient.findMany where recipeId →
                 serializeIngredientsToImportJson → cartes + import/export).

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
                  "@/components/ingredient/IngredientCard",
                  "@/components/ingredient/DeleteIngredientButton",
                  "@/components/ingredient/IngredientImportExport",
                  "@/lib/ingredient/serialize-ingredients"]
imports:         ["react",
                  "next/server",
                  "next/link",
                  "@/lib/db",
                  "@/components/ui/button",
                  "@/components/ui/card",
                  "@/components/ingredient/IngredientCard",
                  "@/components/ingredient/DeleteIngredientButton",
                  "@/components/ingredient/IngredientImportExport",
                  "@/lib/ingredient/serialize-ingredients"]
exports:         ["default IngredientsPage"]
useBy:           []

userStories:     ["*en tant que je veux lister et importer/exporter les ingrédients d'une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db";
import { IngredientCard } from "@/components/ingredient/IngredientCard";
import { DeleteIngredientButton } from "@/components/ingredient/DeleteIngredientButton";
import { IngredientImportExport } from "@/components/ingredient/IngredientImportExport";
import { serializeIngredientsToImportJson } from "@/lib/ingredient/serialize-ingredients";

type SearchParams = Promise<{ recipeId?: string }>;

async function IngredientsList({ searchParams }: { searchParams: SearchParams }) {
  const { recipeId } = await searchParams;
  await connection();

  if (!recipeId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Aucune recette sélectionnée</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
          <p>
            Les ingrédients sont rattachés à une recette. Ouvrez une recette
            puis cliquez sur « Ingrédients » pour les gérer.
          </p>
          <Link href="/business/reciepe" className={buttonVariants({ size: "sm" })}>
            Voir les recettes
          </Link>
        </CardContent>
      </Card>
    );
  }

  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { id: true, title: true, deletedAt: true },
  });

  if (!recipe || recipe.deletedAt) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recette introuvable</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Cette recette n&apos;existe pas ou a été supprimée.
        </CardContent>
      </Card>
    );
  }

  const ingredients = await prisma.recipeIngredient.findMany({
    where: { recipeId },
    orderBy: { position: "asc" },
  });

  const jsonExport = serializeIngredientsToImportJson(recipeId, ingredients);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ingrédients — {recipe.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {ingredients.length} ingrédient{ingredients.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/business/reciepe/ingredients/new?recipeId=${recipeId}`}
            className={buttonVariants({ size: "sm" })}
          >
            Nouvel ingrédient
          </Link>
          <Link
            href={`/business/reciepe/${recipeId}`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour à la recette
          </Link>
        </div>
      </header>

      {ingredients.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aucun ingrédient</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Ajoutez votre premier ingrédient ou importez un JSON ci-dessous.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ingredients.map((ing) => (
            <IngredientCard
              key={ing.id}
              id={ing.id}
              recipeId={recipeId}
              name={ing.name}
              ingredientCategory={ing.ingredientCategory}
              description={ing.description}
              quantity={ing.quantity}
              unit={ing.unit}
              allergen={ing.allergen}
              actions={
                <DeleteIngredientButton id={ing.id} recipeId={recipeId} />
              }
            />
          ))}
        </div>
      )}

      <IngredientImportExport recipeId={recipeId} exportJson={jsonExport} />
    </>
  );
}

export default function IngredientsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement des ingrédients…
          </div>
        }
      >
        <IngredientsList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}