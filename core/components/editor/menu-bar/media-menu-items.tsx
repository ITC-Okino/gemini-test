/* eslint-disable jsx-a11y/alt-text */
import type { Editor } from "@tiptap/react";
import { ChevronDown, Image, Link, Minus, Plus, Youtube } from "lucide-react";

import { Button } from "@/core/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/core/components/ui/dropdown-menu";
import { imageUploadInputElementId } from "../constants";
import { DropdownEditorMenuItem } from "./drop-down-editor-menu-item";

export function MediaMenuItems({ editor }: { editor: Editor }) {
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="ghost">
            <Plus className="mr-1 size-4" />
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>挿入</DropdownMenuLabel>
          <DropdownMenuGroup>
            {/* リンク */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Link className="size-4" />}
              label="リンク"
              onClick={() => {
                const link = prompt("リンクを入力してください");
                if (link) {
                  editor.commands.setLink({ href: link });
                }
              }}
            />
            {/* 画像 */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Image className="size-4" />}
              label="画像"
              onClick={() => {
                const inputEle = document.getElementById(
                  imageUploadInputElementId,
                );
                if (inputEle) {
                  inputEle.click();
                }
              }}
            />

            {/* Youtube */}
            <DropdownEditorMenuItem
              disabled={false}
              icon={<Youtube className="size-4" />}
              label="Youtube"
              onClick={() => {
                const url = prompt("YoutubeのURLを入力してください");

                if (url) {
                  editor.commands.setYoutubeVideo({
                    src: url,
                    // width: Math.max(320, parseInt(widthRef.current.value, 10)) || 640,

                    // height:
                    //   Math.max(180, parseInt(heightRef.current.value, 10)) || 480,
                  });
                }
              }}
            />
            {/* 水平線 */}
            <DropdownMenuGroup>
              {/* horizontal rule */}
              <DropdownEditorMenuItem
                disabled={
                  !editor.can().chain().focus().setHorizontalRule().run()
                }
                icon={<Minus className="size-4" />}
                label="水平線"
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
              />
            </DropdownMenuGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
