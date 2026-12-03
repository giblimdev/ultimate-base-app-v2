/*
path :           components/ingredient/HardDeleteIngredientButton.tsx
tag :            ["ingredient", "component", "hard-delete"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de suppression définitive d'une ligne RecipeIngredient
                 (même effet que DeleteIngredientButton, variante destructive).
                 Conservé pour compatibilité avec les imports existants.

flow:            HardDeleteIngredientButton → onClick → confirm →
                 hardDeleteIngredient(id, recipeId) → toast → refresh.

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
exports:         ["HardDeleteIngredientButton", "HardDeleteIngredientButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/trash/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux supprimer définitivement un ingrédient"]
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

export type HardDeleteIngredientButtonProps = {
  id: string;
  recipeId: string;
};

export function HardDeleteIngredientButton({
  id,
  recipeId,
}: HardDeleteIngredientButtonProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  const onClick = async () => {
    if (!window.confirm("Supprimer définitivement cet ingrédient ?")) return;
    setPending(true);
    try {
      await hardDeleteIngredient(id, recipeId);
      toast.success("Ingrédient supprimé définitivement");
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
      variant="destructive"
      disabled={pending}
      onClick={onClick}
    >
      <Trash2 className="mr-1 h-4 w-4" /> Supprimer
    </Button>
  );
}