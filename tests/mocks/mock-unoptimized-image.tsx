// biome-ignore lint/suspicious/noExplicitAny: <explanation>
const UnoptimizedImage = (props: any) => {
  // biome-ignore lint/a11y/useAltText: <explanation>
  return <img {...props} />;
};
export default UnoptimizedImage;
