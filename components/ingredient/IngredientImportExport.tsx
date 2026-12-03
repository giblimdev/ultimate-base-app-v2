/*
path :           components/ingredient/IngredientImportExport.tsx
tag :            ["ingredient", "component", "import", "export", "json"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Panneau import/export JSON des ingrédients d'une recette.
                 Reçoit recipeId + exportJson (déjà sérialisé côté serveur).
                 Import parse via parseIngredientsJson puis importIngredients.

flow:            IngredientImportExport → onglet export (copier/download) /
                 onglet import (textarea → parseIngredientsJson →
                 importIngredients → toast → refresh).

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
relatedFiles:    ["@/lib/ingredient/serialize-ingredients",
                  "@/app/(app)/business/reciepe/ingredients/actions",
                  "@/components/ui/card",
                  "@/components/ui/button"]
imports:         ["react",
                  "next/navigation",
                  "sonner",
                  "lucide-react",
                  "@/app/(app)/business/reciepe/ingredients/actions",
                  "@/lib/ingredient/serialize-ingredients",
                  "@/components/ui/card",
                  "@/components/ui/button"]
exports:         ["IngredientImportExport", "IngredientImportExportProps"]
useBy:           ["@/app/(app)/business/reciepe/ingredients/page.tsx"]

userStories:     ["*en tant qu'utilisateur je veux importer/exporter les ingrédients d'une recette"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Upload, Download } from "lucide-react";
import { importIngredients } from "@/app/(app)/business/reciepe/ingredients/actions";
import { parseIngredientsJson } from "@/lib/ingredient/serialize-ingredients";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export type IngredientImportExportProps = {
  recipeId: string;
  exportJson: string;
};

export function IngredientImportExport({
  recipeId,
  exportJson,
}: IngredientImportExportProps) {
  const router = useRouter();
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
    a.download = "ingredients.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async () => {
    setPending(true);
    try {
      const parsed = parseIngredientsJson(importText);
      if (parsed.recipeId !== recipeId) {
        toast.error("Le recipeId du JSON ne correspond pas à la recette courante");
        return;
      }
      await importIngredients(parsed);
      toast.success(`${parsed.ingredients.length} ingrédient(s) importé(s)`);
      setImportText("");
      router.refresh();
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
            <Button type="button" size="sm" variant="outline" onClick={copyExport}>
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
            placeholder='{ "recipeId": "...", "ingredients": [ ... ] }'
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