/* eslint-disable jsx-a11y/alt-text */
import type { Editor } from "@tiptap/react";
import {
  Bold,
  ChevronDown,
  Italic,
  Quote,
  Strikethrough,
  Type,
  Underline,
} from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/core/components/ui/dropdown-menu";
import { DropdownEditorMenuItem } from "./drop-down-editor-menu-item";

export function TextFormatMenuItems({ editor }: { editor: Editor }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="ghost">
            <Type className="mr-1 size-4" />
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>テキスト整形</DropdownMenuLabel>
          <DropdownMenuGroup>
            {/* bold */}
            <DropdownEditorMenuItem
              disabled={!editor.can().chain().focus().toggleBold().run()}
              icon={<Bold className="size-4" />}
              label="太字"
              onClick={() => editor.chain().focus().toggleBold().run()}
            />
            {/* Italic */}
            <DropdownEditorMenuItem
              disabled={!editor.can().chain().focus().toggleItalic().run()}
              icon={<Italic className="size-4" />}
              label="斜体"
              onClick={() => editor.chain().focus().toggleItalic().run()}
            />
            {/* Underline */}
            <DropdownEditorMenuItem
              disabled={!editor.can().chain().focus().toggleUnderline().run()}
              icon={<Underline className="size-4" />}
              label="下線"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
            />
            {/* Strike */}
            <DropdownEditorMenuItem
              disabled={!editor.can().chain().focus().toggleStrike().run()}
              icon={<Strikethrough className="size-4" />}
              label="取り消し線"
              onClick={() => editor.chain().focus().toggleStrike().run()}
            />
            {/* Block Quote */}
            <DropdownEditorMenuItem
              disabled={!editor.can().chain().focus().toggleBlockquote().run()}
              icon={<Quote className="size-4" />}
              label="引用"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
            />
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
