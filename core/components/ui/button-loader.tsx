import { Loader2 } from "lucide-react";

export function ButtonLoader(props: { loading: boolean }) {
  return props.loading ? (
    <Loader2 className="mr-2 size-4 animate-spin" />
  ) : null;
}
