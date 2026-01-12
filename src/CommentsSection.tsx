import React, { useState, useEffect } from 'react';
import { Comment } from './types';

interface CommentsSectionProps {
  taskId: string;
}

const API_URL = import.meta.env.VITE_SUPABASE_URL + '/functions/v1/comments-api';

export const CommentsSection: React.FC<CommentsSectionProps> = ({ taskId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [taskId]);

  const fetchComments = async () => {
    try {
      const response = await fetch(`${API_URL}/task/${taskId}`);
      const data = await response.json();
      setComments(data || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: taskId, content: newComment }),
      });

      if (response.ok) {
        setNewComment('');
        await fetchComments();
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditComment = async (id: string) => {
    if (!editContent.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/comments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editContent }),
      });

      if (response.ok) {
        setEditingId(null);
        setEditContent('');
        await fetchComments();
      }
    } catch (error) {
      console.error('Error updating comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (id: string) => {
    if (!confirm('Delete this comment?')) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/comments/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchComments();
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.heading}>Comments</h3>

      <form onSubmit={handleAddComment} style={styles.form}>
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          style={styles.textarea}
          disabled={loading}
        />
        <button type="submit" style={styles.button} disabled={loading}>
          Add Comment
        </button>
      </form>

      <div style={styles.commentsList}>
        {comments.length === 0 ? (
          <p style={styles.emptyText}>No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} style={styles.commentItem}>
              {editingId === comment.id ? (
                <div style={styles.editContainer}>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    style={styles.editTextarea}
                    disabled={loading}
                  />
                  <div style={styles.editButtons}>
                    <button
                      onClick={() => handleEditComment(comment.id)}
                      style={styles.saveButton}
                      disabled={loading}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      style={styles.cancelButton}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p style={styles.commentContent}>{comment.content}</p>
                  <div style={styles.commentMeta}>
                    <small>
                      {new Date(comment.created_at).toLocaleDateString()} at{' '}
                      {new Date(comment.created_at).toLocaleTimeString()}
                    </small>
                  </div>
                  <div style={styles.actions}>
                    <button
                      onClick={() => {
                        setEditingId(comment.id);
                        setEditContent(comment.content);
                      }}
                      style={styles.editButton}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      style={styles.deleteButton}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginTop: '24px',
    padding: '16px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
  },
  heading: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '16px',
    color: '#1f2937',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
    marginBottom: '16px',
  },
  textarea: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontFamily: 'inherit',
    fontSize: '14px',
    minHeight: '80px',
    resize: 'vertical' as const,
  },
  button: {
    padding: '10px 16px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  emptyText: {
    color: '#9ca3af',
    fontSize: '14px',
  },
  commentItem: {
    padding: '12px',
    backgroundColor: 'white',
    borderRadius: '6px',
    border: '1px solid #e5e7eb',
  },
  commentContent: {
    margin: '0 0 8px 0',
    fontSize: '14px',
    color: '#374151',
    lineHeight: '1.5',
  },
  commentMeta: {
    fontSize: '12px',
    color: '#9ca3af',
    marginBottom: '8px',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  editButton: {
    padding: '6px 12px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  deleteButton: {
    padding: '6px 12px',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  editContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  editTextarea: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontFamily: 'inherit',
    fontSize: '14px',
    minHeight: '80px',
    resize: 'vertical' as const,
  },
  editButtons: {
    display: 'flex',
    gap: '8px',
  },
  saveButton: {
    padding: '6px 12px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  cancelButton: {
    padding: '6px 12px',
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
};
