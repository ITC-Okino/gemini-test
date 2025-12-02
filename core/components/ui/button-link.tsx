"use client";

import { Button, type ButtonProps } from "@/core/components/ui/button";
import { useRouter } from "next/navigation";

interface Props extends ButtonProps {
  disabled?: boolean;
  href?: string;
  children: React.ReactNode;
  back?: boolean;
}

export default function ButtonLink({
  disabled,
  href,
  back,
  children,
  ...props
}: Props) {
  const router = useRouter();
  return (
    <Button
      disabled={disabled}
      {...props}
      onClick={(e) => {
        e.preventDefault();
        if (href) {
          router.push(href);
        } else if (back) {
          router.back();
        }
      }}
    >
      {children}
    </Button>
  );
}
