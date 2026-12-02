import { cookies } from "next/headers";
import { AttemptsProvider } from "@/components/assessments/attempts-provider";
import { AppShell } from "@/components/layout/app-shell";
import { ProgressProvider } from "@/components/learning/progress-provider";
import { WorkspaceProvider } from "@/components/workspace/workspace-provider";
import { loadCloudAttempts } from "@/features/assessments/cloud";
import type { QuizAttempt } from "@/features/assessments/types";
import { loadCloudProgress } from "@/features/progress/cloud";
import type { ProgressMap } from "@/features/progress/types";
import { loadCloudWorkspace } from "@/features/workspace/cloud";
import { emptyWorkspace, type WorkspaceData } from "@/features/workspace/types";
import { getProgressMode } from "@/lib/auth/session";
import { getServerSupabase } from "@/lib/supabase/server";
import { THEME_COOKIE, resolveTheme } from "@/lib/theme";

export default async function AcademyLayout({ children }: LayoutProps<"/">) {
  const theme = resolveTheme((await cookies()).get(THEME_COOKIE)?.value);
  const { mode, user } = await getProgressMode();

  let records: ProgressMap = {};
  let attempts: QuizAttempt[] = [];
  let workspace: WorkspaceData = emptyWorkspace();
  let progressLoadFailed = false;
  let attemptsLoadFailed = false;
  let workspaceLoadFailed = false;
  if (mode === "cloud" && user) {
    const supabase = await getServerSupabase();
    const [progress, loadedAttempts, loadedWorkspace] = supabase
      ? await Promise.all([loadCloudProgress(supabase, user.id), loadCloudAttempts(supabase, user.id), loadCloudWorkspace(supabase, user.id)])
      : [null, null, null];
    if (progress?.ok) records = progress.data;
    else progressLoadFailed = true;
    if (loadedAttempts) attempts = loadedAttempts;
    else attemptsLoadFailed = true;
    if (loadedWorkspace) workspace = loadedWorkspace;
    else workspaceLoadFailed = true;
  }

  const key = `${mode}:${user?.id ?? "-"}`;
  // Providers wrap the shell so the header can show what is still waiting to sync.
  return (
    <ProgressProvider key={`p:${key}`} mode={mode} initialRecords={records} loadFailed={progressLoadFailed}>
      <AttemptsProvider key={`a:${key}`} mode={mode} initialAttempts={attempts} loadFailed={attemptsLoadFailed}>
        <WorkspaceProvider key={`w:${key}`} mode={mode} initial={workspace} loadFailed={workspaceLoadFailed} scope={key}>
          <AppShell theme={theme} mode={mode} user={user} cacheOwner={key}>
            {children}
          </AppShell>
        </WorkspaceProvider>
      </AttemptsProvider>
    </ProgressProvider>
  );
}
