import { cn } from "@/core/lib/utils";

export function TypographyH1(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h1 className={cn("scroll-m-20 text-h1", props.className)}>
      {props.children}
    </h1>
  );
}

export function TypographyH2(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cn("scroll-m-20 text-h2", props.className)}>
      {props.children}
    </h2>
  );
}

export function TypographyH3(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3 className={cn("scroll-m-20 text-h3", props.className)}>
      {props.children}
    </h3>
  );
}

export function TypographyP(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-p [&:not(:first-child)]:mt-6", props.className)}>
      {props.children}
    </p>
  );
}

export function TypographyBlockquote(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <blockquote className={cn("mt-6 border-l-2 pl-6 italic", props.className)}>
      {props.children}
    </blockquote>
  );
}

export function TypographyList(props: {
  items: React.ReactNode[];
  className?: string;
}) {
  return (
    <ul className={cn("my-6 ml-6 list-disc [&>li]:mt-2", props.className)}>
      {props.items.map((each, index) => (
        <li key={index}>{each}</li>
      ))}
    </ul>
  );
}

export function TypographyInlineCode(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <code
      className={cn(
        "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono font-semibold text-sm",
        props.className,
      )}
    >
      {props.children}
    </code>
  );
}

export function TypographyLead(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-muted-foreground text-xl", props.className)}>
      {props.children}
    </p>
  );
}

export function TypographyLarge(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("text-lg", props.className)}>{props.children}</div>;
}

export function TypographySmall(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <small className={cn("text-sm", props.className)}>{props.children}</small>
  );
}

export function TypographyMuted(props: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-muted-foreground text-sm", props.className)}>
      {props.children}
    </p>
  );
}
