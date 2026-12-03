/*
path :           components/ingredient/IngredientCard.tsx
tag :            ["ingredient", "component", "card", "list"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte de présentation d'une ligne RecipeIngredient. Reçoit des
                 props typées (plus de saveIngredients). Slot actions pour les
                 boutons delete/hard-delete. Lien édition vers
                 /business/reciepe/ingredients/[id]/edit.

flow:            IngredientCard → Card avec header (nom + badge catégorie) +
                 quantité/unité + description + allergènes + actions.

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
relatedFiles:    ["@/components/ui/card",
                  "@/components/ui/badge",
                  "@/app/(app)/business/reciepe/ingredients/page.tsx"]
imports:         ["react",
                  "next/link",
                  "@/components/ui/card",
                  "@/components/ui/badge"]
exports:         ["IngredientCard", "IngredientCardProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir une carte ingrédient dans la liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type IngredientCardProps = {
  id: string;
  recipeId: string;
  name: string;
  ingredientCategory: string;
  description: string | null;
  quantity: number | null;
  unit: string | null;
  allergen: string[];
  actions?: React.ReactNode;
};

export function IngredientCard({
  id,
  recipeId,
  name,
  ingredientCategory,
  description,
  quantity,
  unit,
  allergen,
  actions,
}: IngredientCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="truncate text-base">
            <Link
              href={`/business/reciepe/ingredients/${id}/edit?recipeId=${recipeId}`}
              className="hover:underline"
            >
              {name}
            </Link>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {quantity != null ? `${quantity} ` : ""}
            {unit ?? ""}
          </p>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        {description ? (
          <p className="line-clamp-3 text-sm text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap gap-1.5">
          <Badge variant="secondary">{ingredientCategory}</Badge>
          {allergen.map((a) => (
            <Badge key={a} variant="outline">
              {a}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}