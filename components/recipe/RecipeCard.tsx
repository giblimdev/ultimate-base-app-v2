/*
path :           components/recipe/RecipeCard.tsx
tag :            ["recipe", "component", "card", "list"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Carte de présentation d'une recette (titre, méta, badges, lien
                 détail). Reçoit un slot actions pour les boutons delete/restore.

flow:            RecipeCard → rend Card avec header (titre + badges) + description
                 tronquée + footer actions.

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
relatedFiles:    ["@/components/ui/card",
                  "@/components/ui/badge",
                  "@/app/(app)/business/reciepe/page.tsx"]
imports:         ["react",
                  "next/link",
                  "@/components/ui/card",
                  "@/components/ui/badge"]
exports:         ["RecipeCard", "RecipeCardProps"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx",
                  "@/app/(app)/business/reciepe/trash/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux voir une carte recette dans la liste"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export type RecipeCardProps = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: string;
  difficulty: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number | null;
  actions?: React.ReactNode;
};

export function RecipeCard({
  id,
  title,
  slug,
  description,
  status,
  difficulty,
  prepMinutes,
  cookMinutes,
  servings,
  actions,
}: RecipeCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="truncate text-base">
            <Link href={`/business/reciepe/${id}`} className="hover:underline">
              {title}
            </Link>
          </CardTitle>
          <p className="font-mono text-xs text-muted-foreground">/{slug}</p>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        {description ? (
          <p className="line-clamp-3 text-sm text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap gap-1.5">
          <Badge variant="secondary">{status}</Badge>
          <Badge variant="outline">{difficulty}</Badge>
          {prepMinutes != null ? <Badge variant="outline">Prépa {prepMinutes} min</Badge> : null}
          {cookMinutes != null ? <Badge variant="outline">Cuisson {cookMinutes} min</Badge> : null}
          {servings != null ? <Badge variant="outline">{servings} portions</Badge> : null}
        </div>
      </CardContent>
    </Card>
  );
}