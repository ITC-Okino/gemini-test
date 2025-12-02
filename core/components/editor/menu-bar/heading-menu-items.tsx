import type { Editor } from "@tiptap/react";
import {
  ChevronDown,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Pilcrow,
} from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/core/components/ui/dropdown-menu";
import { DropdownEditorMenuItem } from "./drop-down-editor-menu-item";

export function HeadingMenuItems({ editor }: { editor: Editor }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="ghost">
            <Heading className="mr-1 size-4" />
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownEditorMenuItem
            disabled={false}
            icon={<Pilcrow className="size-4" />}
            label="段落"
            onClick={() => editor.chain().focus().setParagraph().run()}
          />
          <DropdownMenuSeparator />
          <DropdownMenuLabel>見出し</DropdownMenuLabel>
          <DropdownMenuGroup>
            {/* 見出し１ */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Heading1 className="size-4" />}
              label="見出し1"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 1 }).run()
              }
            />
            {/* 見出し2 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Heading2 className="size-4" />}
              label="見出し2"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
            />

            {/* 見出し3 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Heading3 className="size-4" />}
              label="見出し3"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
            />
            {/* 見出し4 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Heading4 className="size-4" />}
              label="見出し4"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 4 }).run()
              }
            />

            {/* 見出し5 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Heading4 className="size-4" />}
              label="見出し5"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 5 }).run()
              }
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
