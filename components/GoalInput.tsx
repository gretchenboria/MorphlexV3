
import React, { useState } from 'react';
import { ZapIcon } from './icons/ZapIcon';
import { GithubIcon } from './icons/FileIcon';

const REFACTORING_EXAMPLES = [
  {
    title: 'Deprecating react-google-login',
    description: 'Migrating from a deprecated library to a newer authentication SDK.',
    link: 'https://github.com/anthonyjgrove/react-google-login/issues/564',
  },
  {
    title: 'Flutter Web Google Sign-In Deprecation',
    description: 'Addressing platform-specific deprecations in web-based authentication flows.',
    link: 'https://github.com/flutter/flutter/issues/88084',
  },
  {
    title: 'Large-scale React Hooks Migration',
    description: 'A case study on migrating a large codebase from class components to hooks.',
    link: 'https://craft.faire.com/the-worlds-longest-react-hooks-migration-8f357cdcdbe9',
  },
  {
    title: 'Codebase Migration to a Monorepo',
    description: 'Insights on refactoring a large React application into an Nx monorepo for better scalability.',
    link: 'https://beaussan.io/blog/migrating-large-react-codebase-to-nx/',
  },
];


interface GoalInputProps {
  onGenerate: (goal: string, repoUrl: string) => void;
  repoUrl: string | null;
  onRepoUrlChange: (url: string) => void;
  isLoading: boolean;
}

const GoalInput: React.FC<GoalInputProps> = ({ onGenerate, repoUrl, onRepoUrlChange, isLoading }) => {
  const [goal, setGoal] = useState('Migrate from the deprecated \'gapi.auth2\' to the new Google Identity Services library for authentication.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goal.trim() && repoUrl) {
      onGenerate(goal.trim(), repoUrl);
    }
  };

  const handleExampleClick = (title: string) => {
      setGoal(`Help me with a migration similar to: ${title}.`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 h-full">
      <div>
        <label htmlFor="goal" className="block text-base font-medium text-gray-300 mb-2">
          Describe your refactoring goal
        </label>
        <textarea
          id="goal"
          rows={4}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="e.g., 'Migrate this component from the old GAPI to the new Firebase Auth SDK' or 'Refactor this class component to use React Hooks and improve state management.'"
          className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-800 disabled:cursor-not-allowed text-gray-200 placeholder-gray-500 text-sm"
          disabled={isLoading}
        />
      </div>

      <div>
        <h3 className="text-base font-medium text-gray-300 mb-2">Common Migration Scenarios</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            {REFACTORING_EXAMPLES.map((example) => (
                <div key={example.title} className="p-3 bg-gray-800 border border-gray-700 rounded-md">
                    <button type="button" onClick={() => handleExampleClick(example.title)} className="font-semibold text-blue-400 hover:underline text-left" disabled={isLoading}>
                        {example.title}
                    </button>
                    <p className="text-gray-400 text-xs mt-1">{example.description} <a href={example.link} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-400">[source]</a></p>
                </div>
            ))}
        </div>
      </div>

      <div className="flex-grow flex flex-col">
        <label htmlFor="repo-url" className="block text-base font-medium text-gray-300 mb-2">
          Provide Context via GitHub Repository
        </label>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <GithubIcon className="w-5 h-5 text-gray-400" />
            </div>
            <input
                id="repo-url"
                type="text"
                value={repoUrl || ''}
                onChange={(e) => onRepoUrlChange(e.target.value)}
                placeholder="https://github.com/your-org/your-repo"
                className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-200 placeholder-gray-500 text-sm"
                disabled={isLoading}
            />
        </div>
      </div>

      <button
        type="submit"
        disabled={!goal.trim() || !repoUrl || isLoading}
        className="mt-auto flex w-full items-center justify-center px-4 py-3 font-semibold text-white bg-blue-500 rounded-md hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors text-base"
      >
        <ZapIcon className="w-5 h-5 mr-2" />
        {isLoading ? 'Analyzing Repository...' : 'Generate Migration Plan'}
      </button>
    </form>
  );
};

export default GoalInput;
