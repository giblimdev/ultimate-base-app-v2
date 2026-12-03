/*
path :           components/recipe/DeleteRecipeButton.tsx
tag :            ["recipe", "component", "delete", "soft-delete"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Bouton de soft delete d'une recette (deletedAt = now).
                 Confirme via window.confirm puis appelle softDeleteRecipe.

flow:            DeleteRecipeButton → onClick → confirm → softDeleteRecipe(id)
                 → toast → router.refresh.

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
exports:         ["DeleteRecipeButton", "DeleteRecipeButtonProps"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux supprimer une recette"]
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
import { softDeleteRecipe } from "@/app/(app)/business/reciepe/actions";
import { Button } from "@/components/ui/button";

export type DeleteRecipeButtonProps = { id: string };

export function DeleteRecipeButton({ id }: DeleteRecipeButtonProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  const onClick = async () => {
    if (!window.confirm("Déplacer cette recette dans la corbeille ?")) return;
    setPending(true);
    try {
      await softDeleteRecipe(id);
      toast.success("Recette déplacée dans la corbeille");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setPending(false);
    }
  };

  return (
    <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={onClick} aria-label="Supprimer la recette">
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}