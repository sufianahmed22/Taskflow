import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Badge, Avatar } from '../ui';
import {
  Search,
  FolderKanban,
  CheckSquare,
  Users,
  X,
  ArrowRight,
  Loader2,
  Calendar,
} from 'lucide-react';

export const GlobalSearchModal = ({ isOpen, onClose }) => {
  const { currentWorkspace } = useWorkspace();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({
    projects: [],
    tasks: [],
    members: [],
  });

  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setResults({ projects: [], tasks: [], members: [] });
    }
  }, [isOpen]);

  // Handle global keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open handled by parent or state
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced search query
  useEffect(() => {
    if (!query.trim() || !currentWorkspace?._id) {
      setResults({ projects: [], tasks: [], members: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(
          `/workspaces/${currentWorkspace._id}/search?q=${encodeURIComponent(
            query.trim()
          )}`
        );
        setResults(res.data.data);
      } catch (err) {
        console.error('Workspace search failed:', err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query, currentWorkspace?._id]);

  if (!isOpen) return null;

  const totalResults =
    results.projects.length + results.tasks.length + results.members.length;

  const handleSelectProject = (projectId) => {
    onClose();
    navigate(`/projects/${projectId}`);
  };

  const handleSelectTask = (task) => {
    onClose();
    const pId = task.projectId?._id || task.projectId;
    navigate(`/tasks?projectId=${pId}&taskId=${task._id}`);
  };

  const handleSelectMember = () => {
    onClose();
    navigate('/settings');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-start justify-center p-4 pt-16 sm:pt-24 text-center">
        <div
          className="relative transform overflow-hidden rounded-3xl bg-white text-left shadow-2xl transition-all w-full max-w-2xl border border-slate-200/90 dark:bg-slate-900 dark:border-slate-800/90"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Header Bar */}
          <div className="flex items-center px-4 py-3.5 border-b border-slate-100 gap-3 dark:border-slate-800">
            <Search className="w-5 h-5 text-indigo-600 shrink-0 dark:text-indigo-400" />
            <input
              ref={inputRef}
              type="text"
              placeholder={`Search in ${currentWorkspace?.name || 'workspace'}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full text-sm font-medium bg-transparent focus:outline-hidden placeholder-slate-400 text-slate-800 dark:text-slate-100"
            />
            {loading ? (
              <Loader2 className="w-4 h-4 text-indigo-500 animate-spin shrink-0" />
            ) : query ? (
              <button
                onClick={() => setQuery('')}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg dark:hover:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 shrink-0 dark:bg-slate-800 dark:border-slate-800">
                ESC
              </span>
            )}
          </div>

          {/* Results Container */}
          <div className="max-h-[60vh] overflow-y-auto p-4 space-y-6">
            {!query.trim() && (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Search className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium">
                  Type to search projects, tasks, labels, and team members
                </p>
                <p className="text-[11px] text-slate-400">
                  Tip: Filter tasks by typing keywords or status
                </p>
              </div>
            )}

            {query.trim() && !loading && totalResults === 0 && (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  No matches found for "{query}"
                </p>
                <p className="text-xs">Try different keywords or check spelling</p>
              </div>
            )}

            {/* Projects Category */}
            {results.projects.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-400 px-2">
                  <FolderKanban className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Projects ({results.projects.length})</span>
                </div>
                <div className="space-y-1">
                  {results.projects.map((proj) => (
                    <div
                      key={proj._id}
                      onClick={() => handleSelectProject(proj._id)}
                      className="group flex items-center justify-between p-3 rounded-2xl hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30 cursor-pointer border border-transparent hover:border-indigo-100 transition-all dark:hover:border-indigo-800"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                          style={{ backgroundColor: proj.color || '#6366f1' }}
                        />
                        <div className="truncate">
                          <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors dark:text-slate-100 dark:group-hover:text-indigo-400">
                            {proj.name}
                          </h4>
                          {proj.description && (
                            <p className="text-[11px] text-slate-400 truncate">
                              {proj.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <Badge variant={proj.status} size="sm">
                        {proj.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tasks Category */}
            {results.tasks.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-400 px-2">
                  <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Tasks ({results.tasks.length})</span>
                </div>
                <div className="space-y-1">
                  {results.tasks.map((task) => (
                    <div
                      key={task._id}
                      onClick={() => handleSelectTask(task)}
                      className="group flex items-center justify-between p-3 rounded-2xl hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30 cursor-pointer border border-transparent hover:border-indigo-100 transition-all dark:hover:border-indigo-800"
                    >
                      <div className="space-y-1 min-w-0 flex-1 mr-3">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 truncate transition-colors dark:text-slate-100 dark:group-hover:text-indigo-400">
                            {task.title}
                          </h4>
                          <Badge variant={task.priority} size="sm">
                            {task.priority}
                          </Badge>
                          <Badge variant={task.status} size="sm">
                            {task.status}
                          </Badge>
                        </div>
                        {task.projectId?.name && (
                          <p className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor:
                                  task.projectId.color || '#6366f1',
                              }}
                            />
                            {task.projectId.name}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-all shrink-0 dark:group-hover:text-indigo-400" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Members Category */}
            {results.members.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-400 px-2">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Team Members ({results.members.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.members.map((member) => (
                    <div
                      key={member._id}
                      onClick={handleSelectMember}
                      className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30 cursor-pointer border border-transparent hover:border-indigo-100 transition-all dark:hover:border-indigo-800"
                    >
                      <Avatar
                        name={member.name}
                        src={member.avatar}
                        size="sm"
                      />
                      <div className="truncate min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate dark:text-slate-100">
                          {member.name}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {member.email}
                        </p>
                      </div>
                      <Badge variant="default" size="sm" className="ml-auto capitalize">
                        {member.role}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Footer Navigation Hint */}
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 dark:bg-slate-800/60 dark:border-slate-800">
            <span>Press ESC to close</span>
            <span className="font-medium text-indigo-600 dark:text-indigo-400">
              TaskFlow Instant Search
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
