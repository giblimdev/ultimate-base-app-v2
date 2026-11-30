/*
path :           app/(app)/business/workspace/[id]/page.tsx
tag :            ["workspace", "page", "detail", "crud", "tenant"]
projectId:       <UltimateBaseApp>
type:            page
generic:         false

role:            Page détail d'un Workspace. Affiche les infos + liens vers
                 ses teams et son édition.
flow:            WorkspaceDetailPage → <Suspense> → WorkspaceDetailContent
                 (await params → connection() → findUnique → notFound()).
ecosystem:       Workspace = [ ...voir lib/validations/workspace.ts... ]
relatedFiles:    ["@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
imports:         ["react", "next/server", "next/link", "next/navigation",
                  "@/lib/db", "@/components/ui/card", "@/components/ui/badge",
                  "@/components/ui/button"]
exports:         ["default WorkspaceDetailPage"]
useBy:           []

userStories:     ["*en tant que je veux consulter un workspace"]
status:          wip
pathChecked:     ✘false
metaDataChecked: ✘false
scriptChecked:   ✘false
*/
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

type PageProps = { params: Promise<{ id: string }> };

async function WorkspaceDetailContent({ params }: PageProps) {
  const { id } = await params;
  await connection();

  const ws = await prisma.workspace.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      status: true,
      createdAt: true,
      _count: { select: { teams: true, members: true, invitations: true } },
    },
  });
  if (!ws) notFound();

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {ws.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            /{ws.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/business/workspace/${ws.id}/edit`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Éditer
          </Link>
          <Link
            href={`/business/workspace/${ws.id}/teams`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Équipes
          </Link>
          <Link
            href="/business/workspace"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Retour
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">{ws.status}</Badge>
        <Badge variant="outline">{ws._count.teams} équipes</Badge>
        <Badge variant="outline">{ws._count.members} membres</Badge>
        <Badge variant="outline">{ws._count.invitations} invitations</Badge>
      </div>

      {ws.description ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Description</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {ws.description}
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}

export default function WorkspaceDetailPage({ params }: PageProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">
            Chargement du workspace…
          </div>
        }
      >
        <WorkspaceDetailContent params={params} />
      </Suspense>
    </main>
  );
}