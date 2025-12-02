/* eslint-disable jsx-a11y/alt-text */
import type { Editor } from "@tiptap/react";
import { AlignCenter, AlignLeft, AlignRight, ChevronDown } from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/core/components/ui/dropdown-menu";
import { DropdownEditorMenuItem } from "./drop-down-editor-menu-item";

export function TextAlignMenuItems({ editor }: { editor: Editor }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="ghost">
            <AlignLeft className="mr-1 size-4" />
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>文章の配置</DropdownMenuLabel>
          <DropdownMenuGroup>
            {/* 左寄せ */}
            <DropdownEditorMenuItem
              disabled={
                !editor.can().chain().focus().setTextAlign("left").run()
              }
              icon={<AlignLeft className="size-4" />}
              label="左寄せ"
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
            />
            {/* 中央 */}
            <DropdownEditorMenuItem
              disabled={
                !editor.can().chain().focus().setTextAlign("center").run()
              }
              icon={<AlignCenter className="size-4" />}
              label="中央揃え"
              onClick={() =>
                editor.chain().focus().setTextAlign("center").run()
              }
            />
            {/* 右寄せ */}
            <DropdownEditorMenuItem
              disabled={
                !editor.can().chain().focus().setTextAlign("right").run()
              }
              icon={<AlignRight className="size-4" />}
              label="右寄せ"
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
