/*
path :           lib/validations/workspace.ts
tag :            ["workspace", "tenant", "team", "validation", "zod", "slug"]
projectId:       <UltimateBaseApp>
type:            helper
generic:         true

role:            Schémas Zod du domaine Workspace (tenant) et Team.
                 Couvre : création, mise à jour, soft/hard delete, bulk import.
                 Aligné sur le schéma Prisma réel : Workspace n'a pas de
                 deletedAt → soft delete via status ARCHIVED. Team a
                 displayOrder, slug, @@unique([workspaceId, slug]).
                 IMPORTANT : le slug d'une Team n'est PAS dans le schéma
                 d'entrée — il est généré côté serveur dans createTeam à
                 partir du name (slugify + ensureUniqueSlug).
flow:            workspaceBaseSchema → createWorkspaceSchema →
                 updateWorkspaceSchema → bulkImportWorkspacesSchema ;
                 teamBaseSchema (sans slug) → createTeamSchema →
                 updateTeamSchema.
ecosystem:       Workspace = [
                   "@/app/(app)/business/workspace/[wslug]/edit/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[teamId]/edit/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/[teamId]/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/new/page.tsx",
                   "@/app/(app)/business/workspace/[wslug]/teams/page.tsx",
                   "@/app/(app)/business/workspace/new/page.tsx",
                   "@/app/(app)/business/workspace/page.tsx",
                   "@/app/(app)/business/workspace/trash/page.tsx",
                   "@/app/actions/workspace/bulkImportWorkspaces.ts",
                   "@/app/actions/workspace/createWorkspace.ts",
                   "@/app/actions/workspace/hardDeleteWorkspace.ts",
                   "@/app/actions/workspace/restoreWorkspace.ts",
                   "@/app/actions/workspace/softDeleteWorkspace.ts",
                   "@/app/actions/workspace/updateWorkspace.ts",
                   "@/app/actions/team/createTeam.ts",
                   "@/app/actions/team/hardDeleteTeam.ts",
                   "@/app/actions/team/restoreTeam.ts",
                   "@/app/actions/team/softDeleteTeam.ts",
                   "@/app/actions/team/updateTeam.ts",
                   "@/components/workspace/DeleteWorkspaceButton.tsx",
                   "@/components/workspace/HardDeleteWorkspaceButton.tsx",
                   "@/components/workspace/RestoreWorkspaceButton.tsx",
                   "@/components/workspace/TeamCard.tsx",
                   "@/components/workspace/TeamForm.tsx",
                   "@/components/workspace/WorkspaceCard.tsx",
                   "@/components/workspace/WorkspaceForm.tsx",
                   "@/components/workspace/WorkspaceImportExport.tsx",
                   "@/lib/workspace/serialize-workspaces.ts",
                   "@/lib/validations/workspace.ts",
                 ]
relatedFiles:    ["@/lib/db"]
imports:         ["zod"]
exports:         ["createWorkspaceSchema", "updateWorkspaceSchema",
                  "bulkImportWorkspacesSchema",
                  "createTeamSchema", "updateTeamSchema",
                  "CreateWorkspaceInput", "UpdateWorkspaceInput",
                  "BulkImportWorkspacesInput",
                  "CreateTeamInput", "UpdateTeamInput"]
useBy:           ["@/app/actions/workspace/createWorkspace.ts",
                  "@/app/actions/workspace/updateWorkspace.ts",
                  "@/app/actions/workspace/bulkImportWorkspaces.ts",
                  "@/app/actions/team/createTeam.ts",
                  "@/app/actions/team/updateTeam.ts",
                  "@/components/workspace/WorkspaceForm.tsx",
                  "@/components/workspace/TeamForm.tsx"]

userStories:     ["*en tant que je veux valider les workspaces et les teams côté serveur",
                  "*en tant que je veux que le slug des équipes soit généré automatiquement"]
status:          wip
pathChecked:     ✔true
metaDataChecked: ✔true
scriptChecked:   ✔true
*/
import { z } from "zod";

/* ─────────────────────────────────────────────
   Workspace
   ───────────────────────────────────────────── */
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const workspaceBaseSchema = z.object({
  name: z.string().trim().min(1, "Le nom est requis").max(120),
  slug: z
    .string()
    .trim()
    .min(1, "Le slug est requis")
    .max(80)
    .regex(slugRegex, "Slug invalide : minuscules, chiffres et tirets"),
  description: z.string().trim().max(1000).optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]).default("ACTIVE"),
});

export const createWorkspaceSchema = workspaceBaseSchema;

export const updateWorkspaceSchema = workspaceBaseSchema
  .partial()
  .extend({ id: z.string().cuid("Identifiant invalide") });

export const bulkImportWorkspacesSchema = z.object({
  items: z.array(workspaceBaseSchema).min(1),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
export type BulkImportWorkspacesInput = z.infer<
  typeof bulkImportWorkspacesSchema
>;

/* ─────────────────────────────────────────────
   Team
   ─────────────────────────────────────────────
   Le champ `slug` n'est PAS exposé en entrée : il est généré côté serveur
   dans createTeam (slugify(name) + ensureUniqueSlug dans le périmètre
   workspaceId). En édition, le slug reste figé (les URLs partagées ne
   cassent pas quand on renomme une équipe).
   ───────────────────────────────────────────── */
const teamBaseSchema = z.object({
  workspaceId: z.string().cuid("Workspace invalide"),
  name: z.string().trim().min(1, "Le nom est requis").max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  displayOrder: z.number().int().nonnegative().default(0),
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]).default("ACTIVE"),
});

export const createTeamSchema = teamBaseSchema;

export const updateTeamSchema = teamBaseSchema
  .partial()
  .extend({ id: z.string().cuid("Identifiant invalide") });

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
