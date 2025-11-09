
import React, { useState } from 'react';
import { PlanStep, LogMessage } from './types';
import GoalInput from './components/GoalInput';
import PlanDisplay from './components/PlanDisplay';
import LogView from './components/LogView';
import { CodeIcon } from './components/icons/FileIcon';
import { GoogleGenAI, Type } from "@google/genai";

// Ensure the API key is available in the environment
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

// --- SECURITY WARNING ---
// Hardcoding API keys directly in the source code is a major security risk.
// This key will be visible to anyone who inspects the app's network requests or source.
// For production applications, use a backend proxy or a secure secret management solution.
const GITHUB_API_KEY = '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';
const GITHUB_API_HEADERS = {
    'Authorization': `token ${GITHUB_API_KEY}`,
    'Accept': 'application/vnd.github.v3+json',
};


const App: React.FC = () => {
  const [repoUrl, setRepoUrl] = useState<string | null>('https://github.com/google/generative-ai-docs');
  const [plan, setPlan] = useState<PlanStep[]>([]);
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handlePlanGeneration = async (goal: string, currentRepoUrl: string) => {
    if (!currentRepoUrl || isLoading) return;
    
    setIsLoading(true);
    setPlan([]);
    setLogs([
      { level: 'info', message: `Goal: "${goal}"`, timestamp: new Date() },
      { level: 'info', message: `Fetching repository info for ${currentRepoUrl}...`, timestamp: new Date() }
    ]);

    try {
      const url = new URL(currentRepoUrl);
      const pathParts = url.pathname.split('/').filter(Boolean);
      if (url.hostname !== 'github.com' || pathParts.length < 2) {
        throw new Error('Invalid GitHub repository URL. Format: https://github.com/owner/repo');
      }
      const [owner, repo] = pathParts;
      
      const repoInfoUrl = `https://api.github.com/repos/${owner}/${repo}`;
      const repoInfoResponse = await fetch(repoInfoUrl, { headers: GITHUB_API_HEADERS });
      if (!repoInfoResponse.ok) {
        const errorData = await repoInfoResponse.json().catch(() => ({ message: repoInfoResponse.statusText }));
        throw new Error(`GitHub API Error: ${errorData.message || repoInfoResponse.statusText}`);
      }
      const repoData = await repoInfoResponse.json();
      const defaultBranch = repoData.default_branch;

      setLogs(prev => [...prev, { level: 'info', message: `Found default branch: "${defaultBranch}". Fetching file list...`, timestamp: new Date() }]);

      const treeApiURL = `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`;
      const treeResponse = await fetch(treeApiURL, { headers: GITHUB_API_HEADERS });
      if (!treeResponse.ok) {
        const errorData = await treeResponse.json().catch(() => ({ message: treeResponse.statusText }));
        throw new Error(`GitHub API Error: ${errorData.message || treeResponse.statusText}`);
      }
      const treeData = await treeResponse.json();

      if (treeData.truncated) {
        setLogs(prev => [...prev, { level: 'info', message: `Warning: File list is truncated. Analyzing a subset of files.`, timestamp: new Date() }]);
      }
      
      const relevantFiles = treeData.tree
        .filter((item: any) => item.type === 'blob' && /\.(js|jsx|ts|tsx|json|html|css|md)$/i.test(item.path))
        .slice(0, 20); // Limit to 20 files to manage API usage and context size

      setLogs(prev => [...prev, { level: 'info', message: `Found ${relevantFiles.length} relevant files. Fetching content...`, timestamp: new Date() }]);

      const fileContentsPromises = relevantFiles.map(async (file: any) => {
        const blobResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs/${file.sha}`, { headers: GITHUB_API_HEADERS });
        if (!blobResponse.ok) {
            console.warn(`Could not fetch ${file.path}`);
            return null;
        }
        const blobData = await blobResponse.json();
        // Decode base64 content
        const content = atob(blobData.content.replace(/\n/g, ''));
        return { path: file.path, content };
      });
      
      const settledFileContents = await Promise.all(fileContentsPromises);
      const fileContents = settledFileContents.filter(Boolean) as { path: string; content: string; }[];

      setLogs(prev => [...prev, { level: 'info', message: `Analyzing ${fileContents.length} files with Gemini to generate a migration plan...`, timestamp: new Date() }]);

      const formattedFileContents = fileContents
        .map(file => `--- Path: ${file.path} ---\n${file.content}`)
        .join('\n\n');

      const systemInstruction = "You are an expert software engineer AI specializing in large-scale code migrations. Your task is to analyze a user's refactoring goal and the provided source code files to generate a high-level, step-by-step migration plan. The plan must be returned in the specified JSON format. For the 'tool' field in each step, you must only use one of the following values: 'git', 'npm', 'jscodeshift', 'test', 'fs'.";

      const schema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            step: { type: Type.STRING, description: 'A short summary of the step, often the command to run or file to edit.' },
            tool: { type: Type.STRING, description: "The tool to use: 'git', 'npm', 'jscodeshift', 'test', or 'fs'." },
            params: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Parameters for the tool command.' },
            description: { type: Type.STRING, description: 'A detailed explanation of what this step does and why.' }
          },
          required: ['step', 'tool', 'params', 'description']
        }
      };
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Refactoring Goal: ${goal}\n\nFile Contents:\n${formattedFileContents}`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: schema,
        },
      });

      const planResponse = JSON.parse(response.text) as PlanStep[];
      setPlan(planResponse);
      setLogs(prev => [...prev, { level: 'success', message: `Successfully generated a ${planResponse.length}-step migration plan.`, timestamp: new Date() }]);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setLogs(prev => [...prev, { level: 'error', message: `Failed to generate plan: ${errorMessage}`, timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex flex-col bg-gray-950 font-sans">
      <header className="bg-gray-900 border-b border-gray-700 px-4 py-2 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <CodeIcon className="w-8 h-8 text-blue-500" />
          <h1 className="text-xl font-bold text-gray-200">Google Morph</h1>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 flex-grow flex flex-col">
              <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <span className="text-blue-500 font-bold">1</span> Define Refactoring Goal
              </h2>
              <GoalInput 
                onGenerate={handlePlanGeneration}
                repoUrl={repoUrl}
                onRepoUrlChange={setRepoUrl}
                isLoading={isLoading}
              />
            </div>
             <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 flex-grow flex flex-col min-h-[200px]">
              <h2 className="text-lg font-semibold text-gray-100 mb-4 flex items-center gap-2">
                <span className="text-blue-500 font-bold">2</span> Review Migration Plan
              </h2>
              <PlanDisplay plan={plan} />
            </div>
        </div>
        <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-lg flex-grow flex flex-col h-[calc(100vh-150px)] lg:h-auto">
              <LogView logs={logs} />
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
