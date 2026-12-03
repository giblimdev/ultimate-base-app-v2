/*
path :           components/ingredient/DeleteIngredientButton.tsx
tag :            ["ingredient", "component", "delete", "hard-delete"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de suppression d'une ligne RecipeIngredient. Comme
                 RecipeIngredient n'a pas de deletedAt, on effectue une
                 suppression définitive après confirmation. Nom conservé pour
                 compatibilité avec les imports existants.

flow:            DeleteIngredientButton → onClick → confirm →
                 hardDeleteIngredient(id, recipeId) → toast → router.refresh.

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
relatedFiles:    ["@/app/(app)/business/reciepe/ingredients/actions",
                  "@/components/ui/button"]
imports:         ["react",
                  "next/navigation",
                  "sonner",
                  "lucide-react",
                  "@/app/(app)/business/reciepe/ingredients/actions",
                  "@/components/ui/button"]
exports:         ["DeleteIngredientButton", "DeleteIngredientButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux supprimer un ingrédient d'une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { hardDeleteIngredient } from "@/app/(app)/business/reciepe/ingredients/actions";
import { Button } from "@/components/ui/button";

export type DeleteIngredientButtonProps = {
  id: string;
  recipeId: string;
};

export function DeleteIngredientButton({
  id,
  recipeId,
}: DeleteIngredientButtonProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  const onClick = async () => {
    if (!window.confirm("Supprimer cet ingrédient ?")) return;
    setPending(true);
    try {
      await hardDeleteIngredient(id, recipeId);
      toast.success("Ingrédient supprimé");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  };

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      disabled={pending}
      onClick={onClick}
      aria-label="Supprimer l'ingrédient"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}