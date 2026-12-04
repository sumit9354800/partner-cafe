/** Current year, captured into the cached static shell (refreshes on each build/revalidation). */
export async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
