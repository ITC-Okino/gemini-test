import { useCurrentEditor } from "@tiptap/react";
import type { PutBlobResult } from "@vercel/blob";

import { useToast } from "@/core/components/ui/use-toast";
import { imageUploadInputElementId } from "../constants";

export function ImageUploadInput() {
  const { editor } = useCurrentEditor();
  const { toast } = useToast();

  if (!editor) {
    return null;
  }

  return (
    <input
      className="hidden"
      id={imageUploadInputElementId}
      type="file"
      onChange={async (event) => {
        if (!event.target.files) {
          return;
        }
        const file = event.target.files[0];

        // ファイル種別のチェック、画像ファイルのみ受け入れ
        const acceptedMimeTypes = ["image/"];
        const mimeType = file.type;
        if (!acceptedMimeTypes.find((mime) => mimeType?.startsWith(mime))) {
          toast({
            title: "画像のアップロードに失敗しました。",
            description:
              "画像のアップロードに失敗しました。画像ファイルをアップロードしてください。",
          });
          return;
        }

        const search = new URLSearchParams();
        // pathの一番最後のIDを利用する
        const id = location.pathname.split("/").pop();

        search.append("filename", `editor/${id}/${file.name}`);

        const response = await fetch(
          `/api/v1/blob-upload?${search.toString()}`,
          {
            method: "POST",
            body: file,
          },
        );
        if (response.ok) {
          const newBlob = (await response.json()) as PutBlobResult;
          // エディタに挿入
          editor.commands.setImage({ src: newBlob.url, alt: file.name });
        } else {
          toast({
            title: "画像のアップロードに失敗しました。",
            description:
              "画像のアップロードに失敗しました。4MB以下の画像を選択してください。",
          });
        }
      }}
    />
  );
}
