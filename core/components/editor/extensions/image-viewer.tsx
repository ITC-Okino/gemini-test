/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
/**
 * resisable-imageの表示専用版
 */
import TipTapImage from "@tiptap/extension-image";
import {
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";

const ImageViewerTemplate = ({ node }: NodeViewProps) => {
  return (
    <NodeViewWrapper data-drag-handle draggable as="div">
      <div
        style={{
          overflow: "hidden",
          position: "relative",
          display: "inline-block",
          // Weird! Basically tiptap/prose wraps this in a span and the line height causes an annoying buffer.
          lineHeight: "0px",
        }}
      >
        {/* biome-ignore lint/a11y/useAltText: <explanation> */}
        <img
          {...node.attrs}
          style={{
            cursor: "default",
          }}
        />
      </div>
    </NodeViewWrapper>
  );
};

export default TipTapImage.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: { renderHTML: ({ width }) => ({ width }) },
      height: { renderHTML: ({ height }) => ({ height }) },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ImageViewerTemplate);
  },
}).configure({ inline: true });
