import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <ReactMarkdown
      components={{
        h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mt-6 mb-4 text-slate-800 border-b pb-2" {...props} />,
        h2: ({ node, ...props }) => <h2 className="text-xl font-semibold mt-5 mb-3 text-slate-800" {...props} />,
        h3: ({ node, ...props }) => <h3 className="text-lg font-medium mt-4 mb-2 text-slate-700" {...props} />,
        p: ({ node, ...props }) => <p className="mb-4 text-slate-600 leading-relaxed" {...props} />,
        ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-4 text-slate-600 space-y-1" {...props} />,
        ol: ({ node, ...props }) => <ol className="list-decimal pl-6 mb-4 text-slate-600 space-y-1" {...props} />,
        li: ({ node, ...props }) => <li className="pl-1" {...props} />,
        strong: ({ node, ...props }) => <strong className="font-semibold text-slate-900" {...props} />,
        blockquote: ({ node, ...props }) => (
          <blockquote className="border-l-4 border-indigo-500 pl-4 py-1 my-4 bg-indigo-50 italic text-slate-700 rounded-r" {...props} />
        ),
        code: ({ node, inline, ...props }: any) => 
          inline ? (
            <code className="bg-slate-100 text-pink-600 px-1 py-0.5 rounded text-sm font-mono" {...props} />
          ) : (
            <pre className="bg-slate-800 text-slate-50 p-4 rounded-lg overflow-x-auto mb-4 text-sm font-mono">
              <code {...props} />
            </pre>
          ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
};