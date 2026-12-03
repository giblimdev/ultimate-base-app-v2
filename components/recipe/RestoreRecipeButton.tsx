/*
path :           components/recipe/RestoreRecipeButton.tsx
tag :            ["recipe", "component", "restore"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de restauration d'une recette (deletedAt = null).

flow:            RestoreRecipeButton → onClick → restoreRecipe(id) → toast → refresh.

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
exports:         ["RestoreRecipeButton", "RestoreRecipeButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/trash/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux restaurer une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import { restoreRecipe } from "@/app/(app)/business/reciepe/actions";
import { Button } from "@/components/ui/button";

export type RestoreRecipeButtonProps = { id: string };

export function RestoreRecipeButton({ id }: RestoreRecipeButtonProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  const onClick = async () => {
    setPending(true);
    try {
      await restoreRecipe(id);
      toast.success("Recette restaurée");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  };

  return (
    <Button type="button" size="sm" variant="outline" disabled={pending} onClick={onClick}>
      <RotateCcw className="mr-1 h-4 w-4" /> Restaurer
    </Button>
  );
}