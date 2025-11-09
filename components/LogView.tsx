
import React, { useEffect, useRef } from 'react';
import { LogMessage, LogLevel } from '../types';
import { TerminalIcon } from './icons/TerminalIcon';

interface LogViewProps {
  logs: LogMessage[];
}

const levelStyles: { [key in LogLevel]: string } = {
  stdout: 'text-gray-400',
  stderr: 'text-red-400',
  info: 'text-blue-400',
  success: 'text-green-400',
  error: 'text-red-500 font-bold',
};

const LogView: React.FC<LogViewProps> = ({ logs }) => {
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="h-full flex flex-col bg-gray-900">
      <div className="px-4 py-2 border-b border-gray-800 text-sm font-semibold text-gray-300 flex items-center gap-2">
        <TerminalIcon className="w-4 h-4" />
        Live Logs
      </div>
      <div ref={logContainerRef} className="flex-grow overflow-y-auto p-4 font-mono text-xs">
        {logs.map((log, index) => (
          <div key={index} className="flex">
            <span className="text-gray-600 mr-2">{log.timestamp.toLocaleTimeString()}</span>
            <span className={`${levelStyles[log.level]} whitespace-pre-wrap break-all`}>
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LogView;
