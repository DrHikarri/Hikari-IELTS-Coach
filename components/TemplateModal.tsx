import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import Spinner from './Spinner';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: string | null;
  isLoading: boolean;
  onShowAnother: () => void;
}

const renderTemplateContent = (text: string | null) => {
    if (!text) return null;
    
    // Split by **bold** markers, keeping the delimiters
    const parts = text.split(/(\*\*.*?\*\*)/g);

    return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            // It's a bold part, render it as such
            return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        // It's a regular text part
        return <span key={index}>{part}</span>;
    });
};


const TemplateModal: React.FC<TemplateModalProps> = ({ isOpen, onClose, template, isLoading, onShowAnother }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-bold text-sky-600 dark:text-sky-400">Essay Template</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={onShowAnother}
              disabled={isLoading}
              className="bg-slate-500 text-white px-3 py-1.5 text-sm rounded-md hover:bg-slate-600 disabled:bg-slate-400 flex items-center gap-2"
            >
              <RefreshCw size={14} /> Show Another
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-gray-700">
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="p-6 overflow-y-auto">
          {isLoading && !template ? (
            <div className="flex justify-center items-center h-48">
              <Spinner />
            </div>
          ) : (
             <div className="whitespace-pre-wrap font-sans text-base leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-gray-900/50 p-4 rounded-md">
                 {isLoading ? 'Generating new template...' : renderTemplateContent(template)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateModal;