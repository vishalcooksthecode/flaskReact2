import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Task } from './types';
import { CommentsSection } from './CommentsSection';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ title: newTaskTitle, description: newTaskDesc }])
        .select()
        .single();

      if (error) throw error;
      setTasks([data, ...tasks]);
      setNewTaskTitle('');
      setNewTaskDesc('');
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditTask = async (id: string) => {
    if (!editTitle.trim()) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          title: editTitle,
          description: editDesc,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setTasks(tasks.map(t => (t.id === id ? data : t)));
      setEditingId(null);
      setEditTitle('');
      setEditDesc('');
    } catch (error) {
      console.error('Error updating task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Delete this task and all its comments?')) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('tasks').delete().eq('id', id);

      if (error) throw error;
      setTasks(tasks.filter(t => t.id !== id));
      if (selectedTaskId === id) {
        setSelectedTaskId(null);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.appContainer}>
      <header style={styles.header}>
        <h1 style={styles.title}>Task Manager</h1>
      </header>

      <main style={styles.main}>
        <div style={styles.formSection}>
          <h2 style={styles.sectionTitle}>Add New Task</h2>
          <form onSubmit={handleAddTask} style={styles.form}>
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Task title..."
              style={styles.input}
              disabled={loading}
            />
            <textarea
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              placeholder="Task description..."
              style={styles.textarea}
              disabled={loading}
            />
            <button type="submit" style={styles.submitButton} disabled={loading}>
              Add Task
            </button>
          </form>
        </div>

        <div style={styles.contentWrapper}>
          <div style={styles.tasksSection}>
            <h2 style={styles.sectionTitle}>Tasks</h2>
            <div style={styles.tasksList}>
              {tasks.length === 0 ? (
                <p style={styles.emptyText}>No tasks yet</p>
              ) : (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    style={{
                      ...styles.taskItem,
                      backgroundColor: selectedTaskId === task.id ? '#eff6ff' : 'white',
                      borderColor: selectedTaskId === task.id ? '#0ea5e9' : '#e5e7eb',
                    }}
                    onClick={() => setSelectedTaskId(task.id)}
                  >
                    {editingId === task.id ? (
                      <div style={styles.editContainer}>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          style={styles.editInput}
                          disabled={loading}
                        />
                        <textarea
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          style={styles.editTextarea}
                          disabled={loading}
                        />
                        <div style={styles.editButtons}>
                          <button
                            onClick={() => handleEditTask(task.id)}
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
                        <h3 style={styles.taskTitle}>{task.title}</h3>
                        <p style={styles.taskDesc}>{task.description}</p>
                        <div style={styles.taskMeta}>
                          <small>
                            {new Date(task.created_at).toLocaleDateString()}
                          </small>
                        </div>
                        <div style={styles.taskActions}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(task.id);
                              setEditTitle(task.title);
                              setEditDesc(task.description);
                            }}
                            style={styles.editTaskButton}
                            disabled={loading}
                          >
                            Edit
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTask(task.id);
                            }}
                            style={styles.deleteTaskButton}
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

          {selectedTaskId && (
            <div style={styles.commentsContainer}>
              <CommentsSection taskId={selectedTaskId} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const styles = {
  appContainer: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
  },
  header: {
    backgroundColor: 'white',
    borderBottom: '1px solid #e5e7eb',
    padding: '24px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
    color: '#1f2937',
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px',
  },
  formSection: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    marginBottom: '24px',
    border: '1px solid #e5e7eb',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '16px',
    color: '#1f2937',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  input: {
    padding: '12px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontFamily: 'inherit',
    fontSize: '14px',
  },
  textarea: {
    padding: '12px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontFamily: 'inherit',
    fontSize: '14px',
    minHeight: '100px',
    resize: 'vertical' as const,
  },
  submitButton: {
    padding: '12px 24px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
  },
  contentWrapper: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
  },
  tasksSection: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
  },
  tasksList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  emptyText: {
    color: '#9ca3af',
    fontSize: '14px',
  },
  taskItem: {
    padding: '16px',
    borderRadius: '6px',
    border: '2px solid #e5e7eb',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  taskTitle: {
    margin: '0 0 8px 0',
    fontSize: '16px',
    fontWeight: '600',
    color: '#1f2937',
  },
  taskDesc: {
    margin: '0 0 8px 0',
    fontSize: '14px',
    color: '#6b7280',
    lineHeight: '1.5',
  },
  taskMeta: {
    fontSize: '12px',
    color: '#9ca3af',
    marginBottom: '8px',
  },
  taskActions: {
    display: 'flex',
    gap: '8px',
  },
  editTaskButton: {
    padding: '6px 12px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  deleteTaskButton: {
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
  editInput: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontFamily: 'inherit',
    fontSize: '14px',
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
  commentsContainer: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    height: 'fit-content',
  },
};
