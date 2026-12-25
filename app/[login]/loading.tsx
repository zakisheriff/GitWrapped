import { Mark } from "@/components/icons";

export default function Loading() {
  return (
    <main className="loading" role="status">
      <Mark />
      <span className="sr-only">Loading</span>
    </main>
  );
}
