import React from 'react';

interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
  variant?: 'pills' | 'underline';
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = '',
  variant = 'underline',
}) => {
  return (
    <div className={`flex border-b border-slate-100 dark:border-slate-800 ${className}`}>
      <nav className="-mb-px flex space-x-6" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          
          if (variant === 'underline') {
            return (
              <button
                key={tab.id}
                onClick={() => onChange(tab.id)}
                className={`
                  cursor-pointer py-4 px-1 border-b-2 font-sans font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap
                  ${isActive 
                    ? 'border-blue-600 text-blue-600 dark:border-blue-500 dark:text-blue-400' 
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200'
                  }
                `}
              >
                {tab.icon && <span className="w-4 h-4 flex items-center justify-center">{tab.icon}</span>}
                {tab.label}
              </button>
            );
          } else {
            // Pills variant
            return (
              <button
                key={tab.id}
                onClick={() => onChange(tab.id)}
                className={`
                  cursor-pointer my-2 px-3 py-1.5 font-sans font-medium text-xs rounded-lg flex items-center gap-2 transition-all whitespace-nowrap
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                  }
                `}
              >
                {tab.icon && <span className="w-3.5 h-3.5 flex items-center justify-center">{tab.icon}</span>}
                {tab.label}
              </button>
            );
          }
        })}
      </nav>
    </div>
  );
};
