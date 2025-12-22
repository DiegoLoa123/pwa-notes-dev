import type { Components } from "react-markdown";

export const markDown: Components = {
  h1: ({ node, ...props }) => (
    <h1
      className="text-2xl font-semibold border-b border-amber-300/40 pb-1 mb-3"
      {...props}
    />
  ),
  h2: ({ node, ...props }) => (
    <h2
      className="text-xl font-semibold mt-4 mb-2"
      {...props}
    />
  ),
  p: ({ node, ...props }) => (
    <p className="mb-2 leading-relaxed" {...props} 
      style={{ overflowWrap: "anywhere", wordBreak: "break-word" }}/>
  ),
  li: ({ node, ...props }) => (
    <li className="ml-4 list-disc mb-1" {...props} />
  ),
  code: ({ inline, className, children, ...props }: any) => {
    if (inline) {
      return (
        <code
          className="px-1 rounded bg-black/20 text-amber-200 text-[0.85em]"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <pre className="p-2 rounded bg-black/40 text-amber-100 text-xs overflow-auto">
        <code {...props}>{children}</code>
      </pre>
    );
  },
  a: ({ node, ...props }) => (
    <a
      className="text-amber-300 underline hover:text-amber-200"
      target="_blank"
      rel="noreferrer"
      {...props}
    />
  ),
};
