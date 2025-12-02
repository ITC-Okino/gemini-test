import type { Editor } from "@tiptap/react";
import { ChevronDown, Palette, PenTool } from "lucide-react";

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

export function TextColorMenuItems({ editor }: { editor: Editor }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="ghost">
            <Palette className="mr-1 size-4" />
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>テキストカラー</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {/* 黒 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<PenTool className="size-4 text-black" />}
              label={<span className="text-black">テキストカラー：黒</span>}
              onClick={() =>
                editor.chain().focus().setColor("rgb(0 0 0)").run()
              }
            />
            {/* 赤 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<PenTool className="size-4 text-red-400" />}
              label={<span className="text-red-400">テキストカラー：赤</span>}
              onClick={() =>
                editor.chain().focus().setColor("rgb(248 113 113)").run()
              }
            />
            {/* 青 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<PenTool className="size-4 text-blue-400" />}
              label={<span className="text-blue-400">テキストカラー：青</span>}
              onClick={() =>
                editor.chain().focus().setColor("rgb(96 165 250)").run()
              }
            />
            {/* 黄 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<PenTool className="size-4 text-yellow-400" />}
              label={
                <span className="text-yellow-400">テキストカラー：黄</span>
              }
              onClick={() =>
                editor.chain().focus().setColor("rgb(250 204 21)").run()
              }
            />
            {/* 緑 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<PenTool className="size-4 text-green-400" />}
              label={<span className="text-green-400">テキストカラー：緑</span>}
              onClick={() =>
                editor.chain().focus().setColor("rgb(74 222 128)").run()
              }
            />
            {/* 紫 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<PenTool className="size-4 text-purple-400" />}
              label={
                <span className="text-purple-400">テキストカラー：紫</span>
              }
              onClick={() =>
                editor.chain().focus().setColor("rgb(192 132 252)").run()
              }
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
