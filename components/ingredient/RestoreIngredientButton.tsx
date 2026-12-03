/*
path :           components/ingredient/RestoreIngredientButton.tsx
tag :            ["ingredient", "component", "restore"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de restauration d'un ingrédient. Comme RecipeIngredient
                 n'a pas de deletedAt, ce bouton est conservé pour compatibilité
                 mais désactivé (no-op visuel) : il affiche un toast informatif.
                 La corbeille ingrédients affiche les recettes en corbeille.

flow:            RestoreIngredientButton → onClick → toast("Restaurez la recette
                 parente pour retrouver l'ingrédient").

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
relatedFiles:    ["@/components/ui/button"]
imports:         ["react",
                  "sonner",
                  "lucide-react",
                  "@/components/ui/button"]
exports:         ["RestoreIngredientButton", "RestoreIngredientButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/trash/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux comprendre comment restaurer un ingrédient"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export type RestoreIngredientButtonProps = { id: string };

export function RestoreIngredientButton({ id }: RestoreIngredientButtonProps) {
  const onClick = () => {
    toast.info(
      "Les ingrédients suivent leur recette : restaurez la recette parente pour les retrouver.",
    );
  };

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={onClick}
      aria-label="Restaurer l'ingrédient"
      data-id={id}
    >
      <RotateCcw className="mr-1 h-4 w-4" /> Restaurer
    </Button>
  );
}