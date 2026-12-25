import { Mark } from "@/components/icons";

export default function Loading() {
  return (
    <main className="loading" role="status">
      <Mark />
      <p className="lead">Reading your commit messages…</p>
    </main>
  );
}
