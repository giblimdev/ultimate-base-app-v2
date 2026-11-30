/*
path :           app/(app)/business/workspace/new/page.tsx
tag :            ["workspace", "page", "create", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page de création d'un Workspace. Rend WorkspaceForm.
flow:            NewWorkspacePage → <Suspense> → NewWorkspaceContent
                 (await connection() → WorkspaceForm create).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/components/workspace/WorkspaceForm.tsx"]
imports:         ["react", "next/server", "@/components/workspace/WorkspaceForm"]
exports:         ["default NewWorkspacePage"]
useBy:           []

userStories:     ["*en tant que je veux créer un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import { WorkspaceForm } from "@/components/workspace/WorkspaceForm";

async function NewWorkspaceContent() {
  await connection();
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Nouveau workspace
      </h1>
      <WorkspaceForm mode="create" />
    </>
  );
}

export default function NewWorkspacePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du formulaire…
          </div>
        }
      >
        <NewWorkspaceContent />
      </Suspense>
    </main>
  );
}