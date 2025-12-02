import { Color } from "@tiptap/extension-color";
import Dropcursor from "@tiptap/extension-dropcursor";
import Link from "@tiptap/extension-link";
import ListItem from "@tiptap/extension-list-item";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import TextStyle from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import Youtube from "@tiptap/extension-youtube";
import type { Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import ImageViewer from "./image-viewer";
import ResizableImage from "./resizable-image";

export function extensions({
  placeholder,
  mode,
}: {
  placeholder?: string;
  mode: "view" | "edit";
}): Extensions {
  const extensions: Extensions = [
    Color.configure({ types: [TextStyle.name, ListItem.name] }),
    TextStyle,
    Dropcursor,
    StarterKit.configure({
      bulletList: {
        keepMarks: true,
        keepAttributes: false, // Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
      },
      orderedList: {
        keepMarks: true,
        keepAttributes: false, // Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
      },
    }),
    Placeholder.configure({
      placeholder: placeholder ?? "ここから記入...",
    }),
    Link.configure({
      openOnClick: false,
      autolink: true,
    }),
    Youtube.configure({
      //@ts-ignore
      width: "100%",
      //@ts-ignore
      height: "100%",
    }),
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    Underline,
  ];
  if (mode === "view") {
    extensions.push(ImageViewer);
  } else {
    extensions.push(ResizableImage);
  }
  return extensions;
}
