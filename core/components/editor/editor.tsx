"use client";

import "./editor.css";

import { EditorProvider } from "@tiptap/react";
import { debounce } from "es-toolkit";

// import { EditorBubbleMenu } from "./editor-bubble-menu";
import { extensions } from "./extensions";
import { MenuBar } from "./menu-bar";
import { ImageUploadInput } from "./menu-bar/image-uplaod-input";

type Props = {
  content: string; // 初期値。html
  editable: boolean; // 編集可能かどうか
  placeholder?: string;
  onChange: (cotent: string, text: string) => void; // 保存時のコールバック。htmlを受け取る
};

export default function Editor(props: Props) {
  const onChangeDebeunced = debounce(props.onChange, 300);
  return (
    <EditorProvider
      autofocus={"end"}
      content={props.content}
      editable={props.editable}
      editorProps={{
        attributes: {
          class: "prose focus:outline-none p-4",
        },
      }}
      extensions={extensions({ placeholder: props.placeholder, mode: "edit" })}
      slotBefore={
        <>
          <MenuBar />
          {/* ファイルのアップロードで必要なhidden項目 */}
          <ImageUploadInput />
          {/* <EditorBubbleMenu /> */}
        </>
      }
      onUpdate={({ editor }) => {
        // 変更時に1秒間隔でprops.onSaveを呼び出す
        // 負荷低減のため、debounceを使っている
        const html = editor.getHTML();
        const text = editor.getText();
        onChangeDebeunced(html, text);
      }}
    >
      {" "}
    </EditorProvider>
  );
}
