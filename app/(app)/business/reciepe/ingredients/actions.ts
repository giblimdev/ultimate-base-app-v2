/*
path :           app/(app)/business/reciepe/ingredients/actions.ts
tag :            ["ingredient", "action", "crud", "server-action"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions CRUD pour RecipeIngredient. Chaque mutation
                 valide l'entrée via Zod puis écrit dans prisma.recipeIngredient.
                 Pas de soft delete natif sur RecipeIngredient : le "soft delete"
                 est simulé par un déplacement dans la corbeille côté page
                 (filtre deletedAt n'existe pas sur ce modèle) — on expose donc
                 uniquement create/update/hardDelete/import + reorder. La
                 corbeille de la page ingredients affiche les recettes supprimées
                 pour permettre de retrouver les ingrédients via leur recette.

flow:            createIngredient → parse(createIngredientSchema) →
                 prisma.recipeIngredient.create → revalidate
                 updateIngredient → parse(updateIngredientSchema) → update
                 hardDeleteIngredient → delete
                 importIngredients → parse(importIngredientsSchema) → createMany
                 reorderIngredients → transaction update positions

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
                  "@/lib/validations/ingredient",
                  "@/components/ingredient/IngredientForm.tsx"]
imports:         ["next/cache",
                  "@/lib/db",
                  "@/lib/validations/ingredient"]
exports:         ["createIngredient",
                  "updateIngredient",
                  "hardDeleteIngredient",
                  "importIngredients",
                  "reorderIngredients"]
useBy:           ["@/components/ingredient/IngredientForm.tsx",
                  "@/components/ingredient/DeleteIngredientButton.tsx",
                  "@/components/ingredient/HardDeleteIngredientButton.tsx",
                  "@/components/ingredient/IngredientImportExport.tsx"]

userStories:     ["*en tant qu'utilisateur je veux gérer les ingrédients d'une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createIngredientSchema,
  updateIngredientSchema,
  importIngredientsSchema,
  type CreateIngredientInput,
  type UpdateIngredientInput,
  type ImportIngredientsInput,
} from "@/lib/validations/ingredient";

const LIST_PATH = "/business/reciepe/ingredients";
const RECIPES_PATH = "/business/reciepe";

function revalidateIngredientPaths(recipeId: string, id?: string) {
  revalidatePath(LIST_PATH);
  revalidatePath(`${RECIPES_PATH}/${recipeId}`);
  revalidatePath(`${RECIPES_PATH}/${recipeId}/edit`);
  if (id) {
    revalidatePath(`${LIST_PATH}/${id}`);
    revalidatePath(`${LIST_PATH}/${id}/edit`);
  }
}

export async function createIngredient(input: CreateIngredientInput) {
  const data = createIngredientSchema.parse(input);

  const created = await prisma.recipeIngredient.create({
    data: {
      recipeId: data.recipeId,
      ingredientCategory: data.ingredientCategory,
      name: data.name,
      description: data.description ?? null,
      quantity: data.quantity ?? null,
      unit: data.unit ?? null,
      position: data.position,
      allergen: data.allergen,
    },
    select: { id: true },
  });

  revalidateIngredientPaths(data.recipeId, created.id);
  return { ok: true as const, id: created.id };
}

export async function updateIngredient(input: UpdateIngredientInput) {
  const data = updateIngredientSchema.parse(input);

  await prisma.recipeIngredient.update({
    where: { id: data.id },
    data: {
      ingredientCategory: data.ingredientCategory,
      name: data.name,
      description: data.description ?? null,
      quantity: data.quantity ?? null,
      unit: data.unit ?? null,
      position: data.position,
      allergen: data.allergen,
    },
  });

  revalidateIngredientPaths(data.recipeId, data.id);
  return { ok: true as const, id: data.id };
}

export async function hardDeleteIngredient(id: string, recipeId: string) {
  await prisma.recipeIngredient.delete({ where: { id } });
  revalidateIngredientPaths(recipeId, id);
  return { ok: true as const };
}

export async function importIngredients(input: ImportIngredientsInput) {
  const data = importIngredientsSchema.parse(input);

  await prisma.recipeIngredient.createMany({
    data: data.ingredients.map((ing) => ({
      recipeId: data.recipeId,
      ingredientCategory: ing.ingredientCategory,
      name: ing.name,
      description: ing.description ?? null,
      quantity: ing.quantity ?? null,
      unit: ing.unit ?? null,
      position: ing.position,
      allergen: ing.allergen,
    })),
  });

  revalidateIngredientPaths(data.recipeId);
  return { ok: true as const, count: data.ingredients.length };
}

export async function reorderIngredients(
  recipeId: string,
  orderedIds: string[],
) {
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.recipeIngredient.update({
        where: { id },
        data: { position: index },
      }),
    ),
  );
  revalidateIngredientPaths(recipeId);
  return { ok: true as const };
}