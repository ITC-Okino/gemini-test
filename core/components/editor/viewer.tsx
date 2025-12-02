"use client";

import "./editor.css";

import { EditorContent, useEditor } from "@tiptap/react";

import { extensions } from "./extensions/extensions";

type Props = {
  content: string; // html contents
};
export default function Viewer(props: Props) {
  const editor = useEditor({
    content: props.content,
    editable: false,
    extensions: extensions({ mode: "view" }),
    editorProps: {
      attributes: {
        class: "prose focus:outline-none p-4",
      },
    },
  });

  return (
    <div className="break-all">
      <EditorContent editor={editor} />
    </div>
  );
}
