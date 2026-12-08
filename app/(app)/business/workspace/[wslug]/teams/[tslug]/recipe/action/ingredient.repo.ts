/*
path :           app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts
tag :            ["action", "ingredient", "crud", "server-action", "autocomplete"]
projectId:       <UltimateBaseApp>
type:            action
generic:         false

role:            Server Actions pour le référentiel Ingredient (global, non
                 scopé par workspace dans le schéma). Fournit le CRUD et la
                 recherche par nom pour l'autocomplete de ingredient-picker.
                 Contrôle d'authentification obligatoire ; aucune vérification
                 multi-tenant car Ingredient n'a pas de workspaceId.

flow:            ingredient-picker → searchIngredientsAction(query) → auth →
                 prisma.ingredient.findMany({ where: name contains }) → retour.
                 createIngredientAction → auth → schema → transaction (create +
                 M2M allergens + M2M categories) → revalidate.

ecosystem:       Ingredient = [
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/IngredientCategory.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/allergen.ts",
                   "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/action/ingredient.repo.ts",
                   "@/lib/constants.ts",
                   "@/lib/validations/ingredient.ts",
                 ]
relatedFiles:    ["@/lib/db.ts",
                  "@/lib/auth/auth.ts",
                  "@/lib/validations/ingredient.ts"]
imports:         ["next/cache",
                  "next/headers",
                  "@/lib/db",
                  "@/lib/auth/auth",
                  "@/lib/validations/ingredient"]
exports:         ["createIngredientAction",
                  "updateIngredientAction",
                  "deleteIngredientAction",
                  "searchIngredientsAction",
                  "getIngredientAction",
                  "listIngredientsAction",
                  "IngredientOption"]
useBy:           ["@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-picker.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/components/ingredient-form.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/page.tsx",
                  "@/app/(app)/business/workspace/[wslug]/teams/[tslug]/recipe/ingredients/[islug]/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux rechercher un ingrédient par nom et en créer un à la volée"]
status:          planned
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth/auth";
import { ingredientSchema } from "@/lib/validations/ingredient";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    throw new Error("Vous devez être connecté");
  }
  return session.user;
}

/**
 * Convertit les issues Zod v4 en Record<path, messages[]>.
 * Zod v4 type `issue.path` en PropertyKey[] (string | number | symbol) ;
 * on convertit chaque segment en string avant le join pour rester
 * compatible avec les noms de champs de formulaire.
 */
function zodToFieldErrors(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of issues) {
    const key =
      issue.path.map((segment) => String(segment)).join(".") || "_root";
    if (!out[key]) out[key] = [];
    out[key].push(issue.message);
  }
  return out;
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Une erreur inattendue est survenue";
}

function ingredientsPath(wslug: string, tslug: string): string {
  return `/business/workspace/${wslug}/teams/${tslug}/recipe/ingredients`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Création
// ─────────────────────────────────────────────────────────────────────────────

export async function createIngredientAction(
  wslug: string,
  tslug: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = ingredientSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    await requireUser();

    const { allergenIds, categoryIds, ...data } = parsed.data;

    const ingredient = await prisma.ingredient.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        imageUrl: data.imageUrl ?? null,
        defaultUnit: data.defaultUnit ?? null,
        unitPrice: data.unitPrice,
        displayOrder: data.displayOrder,
        allergens: allergenIds.length
          ? { connect: allergenIds.map((id) => ({ id })) }
          : undefined,
        ingredientCategories: categoryIds.length
          ? { connect: categoryIds.map((id) => ({ id })) }
          : undefined,
      },
      select: { id: true },
    });

    revalidatePath(ingredientsPath(wslug, tslug));
    return { success: true, data: { id: ingredient.id } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Mise à jour
// ─────────────────────────────────────────────────────────────────────────────

export async function updateIngredientAction(
  wslug: string,
  tslug: string,
  id: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = ingredientSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Certains champs sont invalides",
      fieldErrors: zodToFieldErrors(parsed.error.issues),
    };
  }

  try {
    await requireUser();

    const { allergenIds, categoryIds, ...data } = parsed.data;

    const ingredient = await prisma.ingredient.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description ?? null,
        imageUrl: data.imageUrl ?? null,
        defaultUnit: data.defaultUnit ?? null,
        unitPrice: data.unitPrice,
        displayOrder: data.displayOrder,
        allergens: { set: allergenIds.map((aId) => ({ id: aId })) },
        ingredientCategories: { set: categoryIds.map((cId) => ({ id: cId })) },
      },
      select: { id: true },
    });

    revalidatePath(ingredientsPath(wslug, tslug));
    revalidatePath(`${ingredientsPath(wslug, tslug)}/${id}`);
    return { success: true, data: { id: ingredient.id } };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Suppression (dure — onDelete: SetNull côté RecipeIngredient)
// ─────────────────────────────────────────────────────────────────────────────

export async function deleteIngredientAction(
  wslug: string,
  tslug: string,
  id: string,
): Promise<ActionResult> {
  try {
    await requireUser();
    await prisma.ingredient.delete({ where: { id } });
    revalidatePath(ingredientsPath(wslug, tslug));
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: errorMessage(error) };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Autocomplete
// ─────────────────────────────────────────────────────────────────────────────

export type IngredientOption = {
  id: string;
  name: string;
  defaultUnit: string | null;
  unitPrice: number;
};

export async function searchIngredientsAction(
  query: string,
  limit = 20,
): Promise<IngredientOption[]> {
  try {
    await requireUser();
    const trimmed = query.trim();
    const results = await prisma.ingredient.findMany({
      where: trimmed
        ? { name: { contains: trimmed, mode: "insensitive" } }
        : undefined,
      orderBy: [{ name: "asc" }],
      take: Math.min(limit, 50),
      select: { id: true, name: true, defaultUnit: true, unitPrice: true },
    });
    return results.map((r) => ({
      id: r.id,
      name: r.name,
      defaultUnit: r.defaultUnit,
      unitPrice: Number(r.unitPrice),
    }));
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Lecture d'un ingrédient
// ─────────────────────────────────────────────────────────────────────────────

export async function getIngredientAction(id: string) {
  try {
    await requireUser();
    return await prisma.ingredient.findUnique({
      where: { id },
      include: { allergens: true, ingredientCategories: true },
    });
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Liste complète
// ─────────────────────────────────────────────────────────────────────────────

export async function listIngredientsAction() {
  try {
    await requireUser();
    return await prisma.ingredient.findMany({
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: { allergens: true, ingredientCategories: true },
    });
  } catch {
    return [];
  }
}
