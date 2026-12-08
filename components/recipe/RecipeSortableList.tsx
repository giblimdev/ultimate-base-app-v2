/*
path :           components/recipe/RecipeSortableList.tsx
tag :            ["recipe", "component", "list", "dnd", "sortable", "ui"]
projectId:       <UltimateBaseApp>
type:            component
generic:         false

role:            Liste verticale réordonnable de Recipe via @dnd-kit/sortable.
                 Chaque ligne affiche une poignée, l'image, le titre, le
                 statut, et les actions (Voir / Éditer / Supprimer).
                 Au drop, appelle reorderRecipes(ids) et met à jour l'état
                 local de façon optimiste.
flow:            RecipeSortableList({ recipes, workspaceSlug? }) →
                 DndContext + SortableContext → lignes draggable →
                 onDragEnd → reorderRecipes → toast.
ecosystem:       Recipe = [ ...voir lib/validations/recipe.ts... ]
relatedFiles:    ["@/app/actions/recipe/reorderRecipes",
                  "@/components/ui/button", "@/components/ui/badge"]
imports:         ["react", "@dnd-kit/core", "@dnd-kit/sortable",
                  "@dnd-kit/utilities", "@/components/ui/button",
                  "@/components/ui/badge",
                  "@/app/actions/recipe/reorderRecipes", "sonner"]
exports:         ["RecipeSortableList", "RecipeSortableListProps"]
useBy:           ["@/app/(app)/business/reciepe/page.tsx"]

userStories:     ["*en tant que je veux réordonner mes recettes par drag & drop"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
"use client";

import * as React from "react";
import Link from "next/link";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { reorderRecipes } from "@/app/actions/recipe/reorderRecipes";
import { toast } from "sonner";

export type RecipeListItem = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  status: string;
  difficulty: string;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number | null;
};

export type RecipeSortableListProps = {
  recipes: RecipeListItem[];
};

function SortableRow({ recipe }: { recipe: RecipeListItem }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: recipe.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background p-3 ${
        isDragging ? "shadow-lg" : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-muted active:cursor-grabbing"
          aria-label="Réordonner"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden
          >
            <circle cx="5" cy="3" r="1.2" />
            <circle cx="11" cy="3" r="1.2" />
            <circle cx="5" cy="8" r="1.2" />
            <circle cx="11" cy="8" r="1.2" />
            <circle cx="5" cy="13" r="1.2" />
            <circle cx="11" cy="13" r="1.2" />
          </svg>
        </button>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold">{recipe.title}</h3>
          {recipe.description ? (
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {recipe.description}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary" className="text-[10px]">
          {recipe.status}
        </Badge>
        <Badge variant="outline" className="text-[10px]">
          {recipe.difficulty}
        </Badge>
        {recipe.prepMinutes != null ? (
          <Badge variant="outline" className="text-[10px] tabular-nums">
            Prépa {recipe.prepMinutes} min
          </Badge>
        ) : null}
        {recipe.cookMinutes != null ? (
          <Badge variant="outline" className="text-[10px] tabular-nums">
            Cuisson {recipe.cookMinutes} min
          </Badge>
        ) : null}
        {recipe.servings != null ? (
          <Badge variant="outline" className="text-[10px] tabular-nums">
            {recipe.servings} portions
          </Badge>
        ) : null}
        <Link
          href={`/business/reciepe/${recipe.id}`}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Voir
        </Link>
        <Link
          href={`/business/reciepe/${recipe.id}/edit`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Éditer
        </Link>
      </div>
    </div>
  );
}

export function RecipeSortableList({ recipes }: RecipeSortableListProps) {
  const [items, setItems] = React.useState(recipes);
  const [pending, startTransition] = React.useTransition();

  React.useEffect(() => {
    setItems(recipes);
  }, [recipes]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((r) => r.id === active.id);
    const newIndex = items.findIndex((r) => r.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    startTransition(async () => {
      const result = await reorderRecipes({
        ids: reordered.map((r) => r.id),
      });
      if (!result.ok) {
        // rollback
        setItems(items);
        toast.error(result.error);
      } else {
        toast.success("Ordre enregistré");
      }
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((r) => r.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className={`flex flex-col gap-2 ${pending ? "opacity-70" : ""}`}>
          {items.map((recipe) => (
            <SortableRow key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}