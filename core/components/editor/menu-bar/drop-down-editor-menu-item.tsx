import { Button } from "@/core/components/ui/button";
import { DropdownMenuItem } from "@/core/components/ui/dropdown-menu";

// 汎用のメニュー項目
export function DropdownEditorMenuItem({
  onClick,
  disabled,
  icon,
  label,
}: {
  onClick: () => void;
  disabled: boolean;
  icon: React.ReactNode;
  label: React.ReactNode;
}) {
  return (
    <DropdownMenuItem disabled={disabled} onClick={onClick}>
      <Button className="mr-2" size="icon" variant="outline">
        {icon}
      </Button>
      {label}
    </DropdownMenuItem>
  );
}
