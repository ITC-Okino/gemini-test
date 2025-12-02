import type { Editor } from "@tiptap/react";
import { ChevronDown, List, ListOrdered } from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/core/components/ui/dropdown-menu";
import { DropdownEditorMenuItem } from "./drop-down-editor-menu-item";

export function ListMenuItems({ editor }: { editor: Editor }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="ghost">
            <List className="mr-1 size-4" />
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>箇条書き</DropdownMenuLabel>
          <DropdownMenuGroup>
            {/* bullet list */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<List className="size-4" />}
              label="箇条書き"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            />
            {/* ordered list */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<ListOrdered className="size-4" />}
              label="番号付き箇条書き"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
