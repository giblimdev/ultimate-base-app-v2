/*
path :           components/recipe/HardDeleteRecipeButton.tsx
tag :            ["recipe", "component", "hard-delete"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de suppression définitive d'une recette.

flow:            HardDeleteRecipeButton → onClick → confirm → hardDeleteRecipe(id)
                 → toast → refresh.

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
relatedFiles:    ["@/app/(app)/business/reciepe/actions",
                  "@/components/ui/button"]
imports:         ["react",
                  "next/navigation",
                  "sonner",
                  "lucide-react",
                  "@/app/(app)/business/reciepe/actions",
                  "@/components/ui/button"]
exports:         ["HardDeleteRecipeButton", "HardDeleteRecipeButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/trash/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux supprimer définitivement une recette"]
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
import { hardDeleteRecipe } from "@/app/(app)/business/reciepe/actions";
import { Button } from "@/components/ui/button";

export type HardDeleteRecipeButtonProps = { id: string };

export function HardDeleteRecipeButton({ id }: HardDeleteRecipeButtonProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  const onClick = async () => {
    if (!window.confirm("Supprimer définitivement cette recette ? Action irréversible.")) return;
    setPending(true);
    try {
      await hardDeleteRecipe(id);
      toast.success("Recette supprimée définitivement");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  };

  return (
    <Button type="button" size="sm" variant="destructive" disabled={pending} onClick={onClick}>
      <Trash2 className="mr-1 h-4 w-4" /> Supprimer
    </Button>
  );
}