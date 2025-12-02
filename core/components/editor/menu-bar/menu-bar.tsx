import { useCurrentEditor } from "@tiptap/react";
import { Redo, Undo } from "lucide-react";

import { HeadingMenuItems } from "./heading-menu-items";
import { ListMenuItems } from "./list-menu-items";
import { MediaMenuItems } from "./media-menu-items";
import { MenuBarItem } from "./menu-bar-item";
import { TextAlignMenuItems } from "./text-align-menu-items";
import { TextColorMenuItems } from "./text-color-menu-items";
import { TextFormatMenuItems } from "./text-format-menu-items";

export function MenuBar() {
  const { editor } = useCurrentEditor();

  if (!editor) {
    return null;
  }

  return (
    <div className="sticky top-0 z-10 mb-2 flex flex-wrap border-b bg-background p-1">
      {/* undo */}
      <MenuBarItem
        disabled={!editor.can().chain().focus().undo().run()}
        tooltip="元に戻す"
        onClick={() => editor.chain().focus().undo().run()}
      >
        <Undo className="size-4" />
      </MenuBarItem>

      {/* redo */}
      <MenuBarItem
        disabled={!editor.can().chain().focus().redo().run()}
        tooltip="やり直し"
        onClick={() => editor.chain().focus().redo().run()}
      >
        <Redo className="size-4" />
      </MenuBarItem>

      {/* Headings */}
      <HeadingMenuItems editor={editor} />

      {/* テキスト装飾 */}
      <TextFormatMenuItems editor={editor} />

      {/* テキスト配置 */}
      <TextAlignMenuItems editor={editor} />

      {/* リスト */}
      <ListMenuItems editor={editor} />

      {/* テキストカラー */}
      <TextColorMenuItems editor={editor} />

      {/* メディア */}
      <MediaMenuItems editor={editor} />

      {/* テキストカラー */}
    </div>
  );
}
