import { siteConfig } from "@/app/_config/site-config";
import type { ErrorCardFallbackButtonProps } from "./error-card-fallback-button";
import ErrorCardFallbackButton from "./error-card-fallback-button";

export interface ErrorCardProps {
  code?: string;
  title: string;
  description?: string;
  fallbackButtons?: ErrorCardFallbackButtonProps[];
}

export default function ErrorCard({
  code,
  title,
  description,
  fallbackButtons,
}: ErrorCardProps) {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-9 rounded-xl bg-background px-6 py-8 sm:px-10 sm:py-10">
      <div>
        <img alt={siteConfig.name} src="/images/logo.svg" className="h-8" />
      </div>

      <div className="flex flex-col gap-4">
        {code ? (
          <h1 className="font-semibold text-2xl text-muted-foreground">
            {code}
          </h1>
        ) : null}

        <h2 className="font-semibold text-xl sm:text-2xl">{title}</h2>

        {description ? (
          <p className="whitespace-pre-line">{description}</p>
        ) : null}
      </div>

      {fallbackButtons && fallbackButtons.length > 0 ? (
        <div className="flex w-full flex-col gap-4 sm:flex-row">
          {fallbackButtons.map((button) => (
            <ErrorCardFallbackButton key={button.label} {...button} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
