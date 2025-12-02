// biome-ignore lint/suspicious/noExplicitAny: <explanation>
const UnoptimizedLink = (props: any) => {
  return <a {...props} />;
};
export default UnoptimizedLink;
