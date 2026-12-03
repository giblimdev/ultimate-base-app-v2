/*
path :           app/(app)/business/reciepe/ingredients/[id]/edit/page.tsx
tag :            ["ingredient", "page", "edit", "crud"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page d'édition d'une ligne RecipeIngredient. Charge la ligne
                 et rend IngredientForm mode edit. 404 si introuvable. recipeId
                 est lu depuis la ligne (pas besoin de query).

flow:            EditIngredientPage → <Suspense> → EditIngredientContent
                 (await params → connection() → findUnique → notFound() →
                 build IngredientLineInput → IngredientForm mode edit).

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
                  "@/components/ingredient/IngredientForm",
                  "@/lib/validations/ingredient"]
imports:         ["react",
                  "next/server",
                  "next/navigation",
                  "@/lib/db",
                  "@/components/ingredient/IngredientForm",
                  "@/lib/validations/ingredient"]
exports:         ["default EditIngredientPage"]
useBy:           []

userStories:     ["*en tant que je veux éditer un ingrédient d'une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { IngredientForm } from "@/components/ingredient/IngredientForm";
import type { IngredientLineInput } from "@/lib/validations/ingredient";

type PageProps = { params: Promise<{ id: string }> };

async function EditIngredientContent({ params }: PageProps) {
  const { id } = await params;
  await connection();

  const ingredient = await prisma.recipeIngredient.findUnique({
    where: { id },
  });
  if (!ingredient) notFound();

  const line: IngredientLineInput = {
    ingredientCategory:
      ingredient.ingredientCategory as IngredientLineInput["ingredientCategory"],
    name: ingredient.name,
    description: ingredient.description,
    quantity: ingredient.quantity,
    unit: ingredient.unit,
    position: ingredient.position,
    allergen: ingredient.allergen as IngredientLineInput["allergen"],
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Éditer l&apos;ingrédient
      </h1>
      <IngredientForm
        mode="edit"
        recipeId={ingredient.recipeId}
        initial={{ id: ingredient.id, line }}
      />
    </>
  );
}

export default function EditIngredientPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement de l&apos;ingrédient…
          </div>
        }
      >
        <EditIngredientContent params={params} />
      </Suspense>
    </main>
  );
}