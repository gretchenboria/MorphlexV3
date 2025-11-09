
import React from 'react';
import { PlanStep } from '../types';
import { CodeIcon, TerminalIcon, ZapIcon } from './icons/ZapIcon';
import { FileIcon } from './icons/FileIcon';


const toolIcons: { [key in PlanStep['tool']]: React.ReactNode } = {
  git: <CodeIcon className="w-5 h-5 text-red-400" />,
  npm: <TerminalIcon className="w-5 h-5 text-green-400" />,
  jscodeshift: <ZapIcon className="w-5 h-5 text-yellow-400" />,
  test: <TerminalIcon className="w-5 h-5 text-purple-400" />,
  fs: <FileIcon className="w-5 h-5 text-blue-400" />,
};

interface PlanDisplayProps {
  plan: PlanStep[];
}

const PlanDisplay: React.FC<PlanDisplayProps> = ({ plan }) => {
  if (plan.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
        <ZapIcon className="w-12 h-12 mb-4 text-gray-700" />
        <p className="font-semibold">No migration plan generated yet.</p>
        <p className="text-sm">Enter a goal and repository URL to generate a plan with AI.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 overflow-y-auto h-full">
      <ul className="space-y-3">
        {plan.map((step, index) => (
          <li key={index} className="p-4 bg-gray-800 rounded-lg flex items-start space-x-4">
            <div className="flex-shrink-0 pt-1 text-gray-500">{toolIcons[step.tool]}</div>
            <div className="flex-grow">
              <p className="font-semibold text-gray-200 break-all">{step.step}</p>
              {step.description && <p className="text-sm text-gray-400 mt-1">{step.description}</p>}
              <code className="text-xs text-gray-400 bg-gray-900 px-2 py-1 rounded-md mt-2 inline-block font-mono">{step.tool} {step.params.join(' ')}</code>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PlanDisplay;
