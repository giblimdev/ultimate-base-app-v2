/*
path :           app/(app)/business/reciepe/[id]/page.tsx
tag :            ["recipe", "page", "detail", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'une recette active. Affiche titre, description,
                 méta, ingrédients, étapes, allergènes. Liens Éditer / Retour.

flow:            RecipeDetailPage → <Suspense> → RecipeDetailContent
                 (await params → connection() → prisma.recipe.findUnique
                 include relations → notFound() → rendu lecture seule).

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
                  "@/components/ui/card",
                  "@/components/ui/badge",
                  "@/components/ui/button"]
imports:         ["react",
                  "next/server",
                  "next/link",
                  "next/navigation",
                  "@/lib/db",
                  "@/components/ui/card",
                  "@/components/ui/badge",
                  "@/components/ui/button"]
exports:         ["default RecipeDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

type PageProps = { params: Promise<{ id: string }> };

async function RecipeDetailContent({ params }: PageProps) {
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

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{recipe.title}</h1>
          {recipe.description ? (
            <p className="mt-1 text-sm text-muted-foreground">{recipe.description}</p>
          ) : null}
        </div>
        <div className="flex gap-2">
          <Link href={`/business/reciepe/${recipe.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            Éditer
          </Link>
          <Link href="/business/reciepe" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Retour
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">{recipe.status}</Badge>
        <Badge variant="outline">{recipe.difficulty}</Badge>
        {recipe.prepMinutes != null ? <Badge variant="secondary" className="tabular-nums">Prépa {recipe.prepMinutes} min</Badge> : null}
        {recipe.cookMinutes != null ? <Badge variant="secondary" className="tabular-nums">Cuisson {recipe.cookMinutes} min</Badge> : null}
        {recipe.servings != null ? <Badge variant="outline" className="tabular-nums">{recipe.servings} portions</Badge> : null}
      </div>

      {recipe.allergen.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {recipe.allergen.map((a) => (
            <Badge key={a} variant="outline">{a}</Badge>
          ))}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ingrédients</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1.5">
          {recipe.ingredients.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun ingrédient.</p>
          ) : (
            recipe.ingredients.map((ing) => (
              <div key={ing.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate">
                  {ing.name}
                  {ing.description ? <span className="ml-1 text-xs text-muted-foreground">({ing.description})</span> : null}
                </span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {ing.quantity ?? ""} {ing.unit ?? ""}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Étapes</CardTitle>
        </CardHeader>
        <CardContent>
          {recipe.steps.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune étape.</p>
          ) : (
            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
              {recipe.steps.map((step) => (
                <li key={step.id}>
                  {step.instruction}
                  {step.durationMin != null ? <span className="ml-2 text-xs text-muted-foreground">({step.durationMin} min)</span> : null}
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </>
  );
}

export default function RecipeDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-sm text-muted-foreground">Chargement de la recette…</div>}>
        <RecipeDetailContent params={params} />
      </Suspense>
    </main>
  );
}