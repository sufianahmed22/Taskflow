import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { Button, Avatar } from '../ui';
import { useWorkspace } from '../../context/WorkspaceContext';
import MentionTextarea from '../common/MentionTextarea';
import MentionText from '../common/MentionText';
import { peopleFromMembers, mentionIdsFor } from '../../utils/mentions';
import {
  MessageSquare,
  Send,
  Trash2,
  Users,
  Sparkles,
  Shield,
} from 'lucide-react';

export const ProjectDiscussionSection = ({ projectId, isOwner }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const { members } = useWorkspace();
  const people = peopleFromMembers(members, user?._id);
  const [picked, setPicked] = useState([]);

  const [discussions, setDiscussions] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  const fetchDiscussions = async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      setError('');
      const res = await api.get(`/projects/${projectId}/discussions`);
      setDiscussions(res.data.data.discussions || []);
    } catch (err) {
      console.error('Failed to load project discussions:', err);
      setError('Failed to load project discussions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, [projectId]);

  // Real-time listener for discussion updates
  useEffect(() => {
    if (!socket) return;

    const handleNewDiscussion = (discussion) => {
      if (discussion.projectId === projectId) {
        setDiscussions((prev) => {
          if (prev.some((d) => d._id === discussion._id)) return prev;
          return [...prev, discussion];
        });
      }
    };

    const handleDeletedDiscussion = ({ discussionId }) => {
      setDiscussions((prev) => prev.filter((d) => d._id !== discussionId));
    };

    socket.on('project:discussion_created', handleNewDiscussion);
    socket.on('project:discussion_deleted', handleDeletedDiscussion);

    return () => {
      socket.off('project:discussion_created', handleNewDiscussion);
      socket.off('project:discussion_deleted', handleDeletedDiscussion);
    };
  }, [socket, projectId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [discussions]);

  const handlePostDiscussion = async (e) => {
    e.preventDefault();
    if (!content.trim() || submitting) return;

    try {
      setSubmitting(true);
      setError('');
      const res = await api.post(`/projects/${projectId}/discussions`, {
        content: content.trim(),
        mentions: mentionIdsFor(content.trim(), picked),
      });
      const newMsg = res.data.data.discussion;
      setDiscussions((prev) => {
        if (prev.some((d) => d._id === newMsg._id)) return prev;
        return [...prev, newMsg];
      });
      setContent('');
      setPicked([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post message');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDiscussion = async (discussionId) => {
    try {
      await api.delete(`/projects/${projectId}/discussions/${discussionId}`);
      setDiscussions((prev) => prev.filter((d) => d._id !== discussionId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete message');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Project Discussion Board
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Collaborative team thread for announcements, questions, feedback, and milestones.
          </p>
        </div>

        <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
          {discussions.length} Messages
        </span>
      </div>

      {/* Messages Feed */}
      <div className="max-h-[420px] min-h-[220px] overflow-y-auto space-y-3.5 pr-2">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400 font-medium">
            Loading discussions...
          </div>
        ) : discussions.length === 0 ? (
          <div className="py-16 text-center text-slate-400 dark:text-slate-500 space-y-2">
            <MessageSquare className="w-8 h-8 mx-auto opacity-40 text-indigo-500" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              No discussions yet
            </p>
            <p className="text-[11px] max-w-sm mx-auto">
              Start a thread to communicate project expectations, share progress, or ask questions with the team and supervisor.
            </p>
          </div>
        ) : (
          discussions.map((msg) => {
            const isSelf = msg.authorId?._id === user?._id;
            const canDelete = isSelf || isOwner;

            return (
              <div
                key={msg._id}
                className={`flex items-start gap-3 text-xs ${
                  isSelf ? 'flex-row-reverse' : ''
                }`}
              >
                <Avatar name={msg.authorId?.name} size="sm" />

                <div
                  className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl border transition-all ${
                    isSelf
                      ? 'bg-indigo-600 text-white border-indigo-700 rounded-tr-xs shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 border-slate-200/80 dark:border-slate-700/80 rounded-tl-xs'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 mb-1 ${
                      isSelf ? 'justify-end' : 'justify-between'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span
                        className={`font-bold text-[11px] truncate ${
                          isSelf ? 'text-indigo-100' : 'text-slate-900 dark:text-slate-200'
                        }`}
                      >
                        {msg.authorId?.name}
                      </span>
                      {msg.authorId?.isSuperAdmin && (
                        <span className="text-[9px] font-black uppercase tracking-wider px-1 py-0.2 rounded bg-amber-400 text-slate-900">
                          Observer
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] ${
                          isSelf ? 'text-indigo-200' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>

                      {canDelete && (
                        <button
                          onClick={() => handleDeleteDiscussion(msg._id)}
                          className={`p-0.5 rounded transition-colors cursor-pointer ${
                            isSelf
                              ? 'text-indigo-200 hover:text-white'
                              : 'text-slate-400 hover:text-rose-500'
                          }`}
                          title="Delete message"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p
                    className={`text-xs whitespace-pre-wrap leading-relaxed ${
                      isSelf ? 'text-indigo-50' : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <MentionText text={msg.content} people={people} mentionClass="font-bold underline" />
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
          {error}
        </p>
      )}

      {/* Post message bar */}
      {!user?.isSuperAdmin && (
        <form onSubmit={handlePostDiscussion} className="flex items-center gap-2 pt-2 w-full">
          <MentionTextarea
            multiline={false}
            label="Write a message to the project team. Type @ to mention someone."
            placeholder="Write a message to the team... Type @ to mention someone"
            value={content}
            onChange={setContent}
            onPick={(p) => setPicked((prev) => [...prev, p])}
            people={people}
            disabled={submitting}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={submitting}
            leftIcon={Send}
            disabled={!content.trim()}
          >
            Send
          </Button>
        </form>
      )}
    </div>
  );
};

export default ProjectDiscussionSection;
