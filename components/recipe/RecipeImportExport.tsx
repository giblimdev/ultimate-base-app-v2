/*
path :           components/recipe/RecipeImportExport.tsx
tag :            ["recipe", "component", "import", "export", "json"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Panneau import/export JSON des recettes. Affiche un textarea
                 pré-rempli (exportJson) copiable, et un textarea d'import qui
                 parse via parseRecipesJson puis appelle importRecipes.

flow:            RecipeImportExport → onglet export (copier/download) / onglet
                 import (textarea → parseRecipesJson → importRecipes → toast).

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
relatedFiles:    ["@/lib/recipe/serialize-recipes",
                  "@/app/(app)/business/reciepe/actions",
                  "@/components/ui/card",
                  "@/components/ui/button"]
imports:         ["react",
                  "sonner",
                  "lucide-react",
                  "@/app/(app)/business/reciepe/actions",
                  "@/lib/recipe/serialize-recipes",
                  "@/components/ui/card",
                  "@/components/ui/button"]
exports:         ["RecipeImportExport", "RecipeImportExportProps"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux importer/exporter mes recettes en JSON"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { toast } from "sonner";
import { Copy, Upload, Download } from "lucide-react";
import { importRecipes } from "@/app/(app)/business/reciepe/actions";
import { parseRecipesJson } from "@/lib/reciepe/serialize-recipes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export type RecipeImportExportProps = { exportJson: string };

export function RecipeImportExport({ exportJson }: RecipeImportExportProps) {
  const [importText, setImportText] = React.useState("");
  const [pending, setPending] = React.useState(false);

  const copyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      toast.success("JSON copié");
    } catch {
      toast.error("Impossible de copier");
    }
  };

  const downloadExport = () => {
    const blob = new Blob([exportJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "recipes.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async () => {
    setPending(true);
    try {
      const parsed = parseRecipesJson(importText);
      await importRecipes(parsed);
      toast.success(`${parsed.recipes.length} recette(s) importée(s)`);
      setImportText("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "JSON invalide");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Export</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <textarea
            readOnly
            value={exportJson}
            rows={12}
            className="w-full rounded-md border border-border bg-muted/40 px-2 py-1 font-mono text-xs"
          />
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={copyExport}
            >
              <Copy className="mr-1 h-4 w-4" /> Copier
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={downloadExport}
            >
              <Download className="mr-1 h-4 w-4" /> Télécharger
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Import</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={12}
            placeholder='{ "recipes": [ ... ] }'
            className="w-full rounded-md border border-border bg-background px-2 py-1 font-mono text-xs"
          />
          <Button
            type="button"
            size="sm"
            disabled={pending || importText.trim().length === 0}
            onClick={onImport}
          >
            <Upload className="mr-1 h-4 w-4" /> Importer
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
