// Force dynamic rendering to avoid static generation issues with useSearchParams
export const dynamic = "force-dynamic";

export default function CallbackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
