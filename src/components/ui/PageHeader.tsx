import React from 'react';
import { Plus } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  count?: number;
  onAdd?: () => void;
  addLabel?: string;
  children?: React.ReactNode;
}

export default function PageHeader({ title, count, onAdd, addLabel = 'Add New', children }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          {title}
          {count !== undefined && (
            <span className="ml-2 text-sm font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{count}</span>
          )}
        </h2>
      </div>
      <div className="flex items-center gap-3">
        {children}
        {onAdd && (
          <button
            onClick={onAdd}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <Plus size={16} />
            {addLabel}
          </button>
        )}
      </div>
    </div>
  );
}
